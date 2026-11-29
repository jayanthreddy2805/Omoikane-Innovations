#!/usr/bin/env python3
"""Compare JVM startup settings against a disposable loopback PostgreSQL cluster.

Linux only. SIGSTOP/SIGCONT approximates 0.15 CPU; this is not a Render test.
Requires Java 21 and PostgreSQL tools. Never reads deployment credentials.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import signal
import statistics
import subprocess
import tempfile
import threading
import time
import urllib.request
import urllib.error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pg-bin', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--pg-port', type=int, default=55439)
    parser.add_argument('--api-port', type=int, default=18089)
    parser.add_argument('--comparison', choices=('tiered', 'heap64', 'extracted'), default='tiered')
    parser.add_argument('--repetitions', type=int, choices=range(1, 4), default=3)
    parser.add_argument('--unlimited', action='store_true', help='Single-CPU pilot without duty-cycle throttling')
    args = parser.parse_args()
    backend = Path(__file__).resolve().parents[1]
    jar = backend / 'target/api-0.0.1-SNAPSHOT.jar'
    args.output.mkdir(parents=True, exist_ok=True)
    pg_bin = args.pg_bin.resolve()
    # Do not inherit any deployment environment or Java launcher options.
    env = {k: v for k, v in os.environ.items() if k in (
        'PATH', 'LANG', 'LC_ALL', 'LD_LIBRARY_PATH', 'JAVA_HOME', 'USER', 'HOME')}
    java = str(Path(env['JAVA_HOME']) / 'bin/java') if env.get('JAVA_HOME') else 'java'
    cpu = min(os.sched_getaffinity(0))
    rows = []
    with tempfile.TemporaryDirectory(prefix='omoikane-startup-') as temp:
        temp = Path(temp)
        def pg(name, *extra):
            return subprocess.check_output([str(pg_bin / name), *map(str, extra)], env=env, stderr=subprocess.STDOUT, text=True)
        pg('initdb', '-D', temp / 'data', '--auth=trust', '--no-locale')
        pg('pg_ctl', '-D', temp / 'data', '-l', temp / 'pg.log', '-o',
           f"-h 127.0.0.1 -p {args.pg_port} -k ''", 'start')
        try:
            pg('createdb', '-h', '127.0.0.1', '-p', args.pg_port, 'startup_fixture')
            extracted = temp / 'extracted' / 'app.jar'
            if args.comparison == 'extracted':
                subprocess.check_output([java, '-Djarmode=tools', '-jar', str(jar), 'extract',
                    '--destination', str(extracted.parent), '--application-filename', 'app.jar'],
                    env=env, cwd=temp, stderr=subprocess.STDOUT)
            common = ['-XX:MaxRAM=512m', '-XX:ActiveProcessorCount=1']
            if args.comparison == 'heap64':
                common.append('-Xlog:gc')
            app = [
                '--spring.profiles.active=prod', '--spring.config.import=',
                f'--spring.datasource.url=jdbc:postgresql://127.0.0.1:{args.pg_port}/startup_fixture',
                f'--spring.datasource.username={env.get("USER", "agent")}', '--spring.datasource.password=',
                '--app.admin.secret-key=startup-fixture-only', '--app.cors.allowed-origins=http://127.0.0.1:3019',
                '--app.resend.api-key=', '--app.resend.from-email=', '--app.resend.admin-email=',
                '--app.retention.enabled=false', '--app.email.worker-enabled=false',
                '--app.rate-limit.requests-per-minute=1000', '--server.address=127.0.0.1',
                f'--server.port={args.api_port}']
            # Initialize the empty schema outside timed comparisons. Subsequent
            # starts still perform Flyway validation and Hibernate validation.
            baseline = [] if args.comparison == 'tiered' else ['-XX:TieredStopAtLevel=1']
            tuned = [*baseline, '-Xms64m'] if args.comparison == 'heap64' else ['-XX:TieredStopAtLevel=1']
            order = [('schema-setup', baseline)]
            for number in range(1, args.repetitions + 1):
                pair = [(f'baseline-{number}', baseline), (f'tuned-{number}', tuned)]
                order.extend(pair if number % 2 else reversed(pair))
            for label, flags in order:
                sampled = label != 'schema-setup'
                limited = sampled and not args.unlimited
                launch_jar = extracted if args.comparison == 'extracted' and label.startswith('tuned') else jar
                path = args.output / f'{label}.log'
                stop = threading.Event()
                with path.open('w') as log:
                    started = time.monotonic()
                    proc = subprocess.Popen(['taskset', '-c', str(cpu), java, *common, *flags, '-jar', str(launch_jar), *app],
                                            cwd=temp, env=env, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
                    def throttle():
                        try:
                            while not stop.is_set():
                                tick = time.monotonic()
                                os.killpg(proc.pid, signal.SIGCONT)
                                stop.wait(0.015)
                                os.killpg(proc.pid, signal.SIGSTOP)
                                stop.wait(max(0, 0.1 - (time.monotonic() - tick)))
                        except ProcessLookupError:
                            pass
                    thread = threading.Thread(target=throttle, daemon=True)
                    if limited:
                        thread.start()
                    try:
                        while True:
                            text = path.read_text()
                            if 'Started OmoikaneApiApplication in ' in text:
                                break
                            if proc.poll() is not None or time.monotonic() - started > 300:
                                raise RuntimeError(f'{label} failed; see {path}')
                            time.sleep(0.1)
                        # Include first usable database-backed health response,
                        # without stopping the throttle early or deferring work.
                        with urllib.request.urlopen(f'http://127.0.0.1:{args.api_port}/actuator/health', timeout=30) as response:
                            assert response.status == 200 and json.load(response)['status'] == 'UP'
                        ready = time.monotonic() - started
                        stat = Path(f'/proc/{proc.pid}/stat').read_text().split()
                        cpu_seconds = (int(stat[13]) + int(stat[14])) / os.sysconf('SC_CLK_TCK')
                        row = dict(label=label, jvm_flags=flags, launch_mode='extracted' if launch_jar == extracted else 'nested',
                                   spring_start_seconds=float(re.search(r'Started OmoikaneApiApplication in ([\d.]+)', text)[1]),
                                   first_health_seconds=round(ready, 3), cpu_seconds=round(cpu_seconds, 3),
                                   achieved_cpu_fraction=round(cpu_seconds / ready, 3))
                        status = Path(f'/proc/{proc.pid}/status').read_text()
                        row['max_resident_kib'] = int(re.search(r'VmHWM:\s+(\d+)', status)[1])
                        if args.comparison == 'heap64':
                            pauses = re.findall(r'Pause[^\n]*?([\d.]+)ms', text)
                            row['startup_gc_pauses'] = len(pauses)
                            row['startup_gc_pause_ms'] = round(sum(map(float, pauses)), 3)
                        if sampled:
                                payload = json.dumps({'name': 'Startup fixture ' + label,
                                    'email': label + '@example.invalid', 'message': 'Synthetic local startup check',
                                    'website': ''}).encode()
                                request = urllib.request.Request(f'http://127.0.0.1:{args.api_port}/api/contact',
                                    data=payload, headers={'Content-Type': 'application/json'})
                                first_write = time.monotonic()
                                with urllib.request.urlopen(request, timeout=30) as response:
                                    assert response.status == 201
                                row['first_local_contact_seconds'] = round(time.monotonic() - first_write, 3)
                                try:
                                    urllib.request.urlopen(request, timeout=30).close()
                                    raise AssertionError('Duplicate fixture was accepted')
                                except urllib.error.HTTPError as duplicate:
                                    assert duplicate.code == 409
                                    duplicate.close()
                        if sampled:
                            rows.append(row)
                        print(json.dumps(row), flush=True)
                    finally:
                        stop.set()
                        if limited:
                            thread.join(timeout=2)
                        if proc.poll() is None:
                            os.killpg(proc.pid, signal.SIGCONT)
                            proc.terminate()
                            try:
                                proc.wait(timeout=15)
                            except subprocess.TimeoutExpired:
                                proc.kill()
                                proc.wait()
        finally:
            pg('pg_ctl', '-D', temp / 'data', '-m', 'immediate', 'stop')
    medians = {group: round(statistics.median(r['first_health_seconds'] for r in rows if r['label'].startswith(group)), 3)
               for group in ('baseline', 'tuned')}
    report = dict(schema=1, scope='isolated local comparison; not Render cold-start validation',
                  java_version=subprocess.check_output([java, '-version'], stderr=subprocess.STDOUT, text=True).strip(),
                  postgres_version=pg('postgres', '--version').strip(),
                  jar_sha256=hashlib.sha256(jar.read_bytes()).hexdigest(),
                  comparison=args.comparison, shared_jvm_flags=common,
                  cpu_method=('single-CPU affinity; no duty-cycle throttling' if args.unlimited else
                              'one CPU affinity; 15ms runnable per 100ms with SIGSTOP/SIGCONT; PostgreSQL unthrottled'),
                  limitations=['Warm local filesystem and loopback PostgreSQL; no Render scheduler/image/network or Neon resume.',
                               'MaxRAM models JVM ergonomics, not an OS memory limit.',
                               'C1-only compilation can reduce peak throughput; load tests are still needed.'],
                  runs=rows, median_first_health_seconds=medians,
                  reduction_percent=round((1 - medians['tuned'] / medians['baseline']) * 100, 1))
    (args.output / 'startup-comparison.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({'median_seconds': medians, 'reduction_percent': report['reduction_percent']}), flush=True)


if __name__ == '__main__':
    main()
