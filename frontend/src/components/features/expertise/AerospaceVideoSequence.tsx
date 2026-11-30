"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import usePageVisible from "@/hooks/usePageVisible";
import type gsap from "gsap";
import styles from "./AerospaceVideoSequence.module.css";

type Clip = {
  id: string;
  src: string;
  alt: string;
  bgColor: string;
};

const CLIPS: Clip[] = [
  {
    id: "uav-flight",
    src: "/videos/expertise/01-uav-flight.mp4",
    alt: "Fixed-wing unmanned aircraft in a flight-test turn",
    bgColor: "#D9DEE0", // cool light gray
  },
  {
    id: "flight-control",
    src: "/videos/expertise/02-flight-control.mp4",
    alt: "Aerospace actuator and mechanical flight-control linkage being tested",
    bgColor: "#8796A3", // muted blue-gray
  },
  {
    id: "airframe-assembly",
    src: "/videos/expertise/03-airframe-assembly.mp4",
    alt: "Technicians assembling and inspecting an unmanned aircraft",
    bgColor: "#F1F0EB", // warm technical off-white
  },
  {
    id: "rf-communications",
    src: "/videos/expertise/04-rf-communications.mp4",
    alt: "Engineer testing antenna and radio communication equipment",
    bgColor: "#242A2E", // deep graphite
  },
  {
    id: "field-operations",
    src: "/videos/expertise/05-uav-field-operations.mp4",
    alt: "Unmanned aircraft accelerating along a test runway and taking off",
    bgColor: "#111518", // aerospace near-black
  },
];

function safePlay(video: HTMLVideoElement | null) {
  if (!video) return;
  video.currentTime = 0;
  video.muted = true;
  video.playbackRate = 1.5;
  const playback = video.play();
  if (playback && typeof playback.catch === "function") {
    playback.catch(() => {
      // Browser autoplay can still be denied by user/device policy.
    });
  }
}

type AerospaceVideoSequenceProps = {
  active?: boolean;
  reducedMotion?: boolean;
};

export default function AerospaceVideoSequence({
  active = false,
  reducedMotion = false,
}: AerospaceVideoSequenceProps) {
  const pageVisible = usePageVisible();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const playedRef = useRef(false);
  const activeClipRef = useRef(0);
  const pausedTimeRef = useRef(0);
  const [inView, setInView] = useState(false);
  const [postersReady, setPostersReady] = useState(false);
  const [timelineReady, setTimelineReady] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      // Video posters load despite preload="none"; request them near the sequence.
      if (entry.isIntersecting) setPostersReady(true);
    }, {
      rootMargin: "0px 0px", threshold: 0,
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const activateClip = useCallback((index: number, restart = true) => {
    const video = videoRefs.current[index];
    if (!video) return;
    activeClipRef.current = index;
    videoRefs.current.forEach(other => {
      if (!other || other === video) return;
      other.pause();
      if (other.hasAttribute('src')) { other.removeAttribute('src'); other.load(); }
    });
    if (!video.hasAttribute('src')) {
      video.src = video.canPlayType('video/webm') ? CLIPS[index].src.replace('.mp4', '.webm') : CLIPS[index].src;
      video.load();
    }
    if (!restart && pausedTimeRef.current > 0) video.currentTime = pausedTimeRef.current;
    if (restart) safePlay(video); else video.play().catch(() => {});
  }, []);

  // 1. Setup the timeline once near the viewport (or apply static reducedMotion state without loading GSAP)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const tiles = tileRefs.current;
    const videos = videoRefs.current;

    if (reducedMotion) {
      tiles.forEach((tile, index) => {
        if (!tile) return;
        tile.style.opacity = index === 4 ? "1" : "0";
        tile.style.visibility = index === 4 ? "visible" : "hidden";
        tile.style.transform = "translate(-50%, -50%)";
      });
      stage.style.backgroundColor = CLIPS[4].bgColor;
      return () => {
        videos.forEach((video) => video?.pause());
        playedRef.current = false;
      };
    }

    if (!postersReady) return;

    let cancelled = false;
    let revertContext: (() => void) | undefined;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;

    const initSequence = () => {
      if (cancelled) return;
      import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const context = gsap.context(() => {
        // Base state: center is xPercent: -50, yPercent: -50
        // Initial off-stage positions relative to the center:
        gsap.set(tiles[0], { xPercent: -50, yPercent: 200, autoAlpha: 1 }); // bottom
        gsap.set(tiles[1], { xPercent: -50, yPercent: 200, autoAlpha: 1 }); // bottom
        gsap.set(tiles[2], { xPercent: -300, yPercent: -50, autoAlpha: 1 }); // left
        gsap.set(tiles[3], { xPercent: 200, yPercent: -50, autoAlpha: 1 }); // right
        gsap.set(tiles[4], { xPercent: -50, yPercent: -300, autoAlpha: 1 }); // top

        const tl = gsap.timeline({
          paused: true,
          repeat: -1,
        });

        // 0s — Video 01 enters from bottom
        tl.call(() => activateClip(0), [], 0);
        tl.to(tiles[0], { yPercent: -50, duration: 1, ease: "power3.out" }, 0);

        // 4.7s — Video 01 moves upward out.
        tl.to(tiles[0], { yPercent: -300, duration: 0.8, ease: "power2.in" }, 4.7);
        // THEN Video 02 enters from bottom.
        tl.call(() => activateClip(1), [], 5.5);
        tl.to(tiles[1], { yPercent: -50, duration: 1, ease: "power3.out" }, 5.5);

        // 10.2s — Video 02 moves left out.
        tl.to(tiles[1], { xPercent: -300, duration: 0.8, ease: "power2.in" }, 10.2);
        // THEN Video 03 enters from left.
        tl.call(() => activateClip(2), [], 11.0);
        tl.to(tiles[2], { xPercent: -50, duration: 1, ease: "power3.out" }, 11.0);

        // 15.7s — Video 03 moves right out.
        tl.to(tiles[2], { xPercent: 200, duration: 0.8, ease: "power2.in" }, 15.7);
        // THEN Video 04 enters from right.
        tl.call(() => activateClip(3), [], 16.5);
        tl.to(tiles[3], { xPercent: -50, duration: 1, ease: "power3.out" }, 16.5);

        // 21.2s — Video 04 moves downward out.
        tl.to(tiles[3], { yPercent: 200, duration: 0.8, ease: "power2.in" }, 21.2);
        // THEN Video 05 enters from top.
        tl.call(() => activateClip(4), [], 22.0);
        tl.to(tiles[4], { yPercent: -50, duration: 1, ease: "power3.out" }, 22.0);

        // 26.7s — Video 05 moves upward out, making way for Video 01 to loop from bottom
        tl.to(tiles[4], { yPercent: -300, duration: 0.8, ease: "power2.in" }, 26.7);

        timelineRef.current = tl;
      }, stage);

      revertContext = () => context.revert();
      setTimelineReady((version) => version + 1);
    });
    };

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(initSequence, { timeout: 250 });
    } else {
      timeoutHandle = window.setTimeout(initSequence, 120);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
      timelineRef.current?.kill();
      timelineRef.current = null;
      revertContext?.();
      videos.forEach((video) => video?.pause());
      playedRef.current = false; // Reset for StrictMode
    };
  }, [reducedMotion, postersReady, activateClip]);

  // 2. Trigger playback when active becomes true
  useEffect(() => {
    if (!active || !inView || reducedMotion || !pageVisible) {
      timelineRef.current?.pause();
      const currentVideo = videoRefs.current[activeClipRef.current];
      pausedTimeRef.current = currentVideo?.currentTime || 0;
      currentVideo?.pause();
      return;
    }
    if (active && playedRef.current) {
      timelineRef.current?.resume();
      activateClip(activeClipRef.current, false);
      return;
    }
    if (active && !playedRef.current) {
      if (reducedMotion) {
        playedRef.current = true;
        safePlay(videoRefs.current[4]);
      } else if (timelineRef.current) {
        playedRef.current = true;
        timelineRef.current.play(0);
      }
    }
  }, [active, reducedMotion, inView, activateClip, pageVisible, timelineReady]);

  return (
    <div className={styles.frame}>
      <div className={styles.stage} data-type-role="tag" ref={stageRef} role="group" aria-label="Five-video aerospace sequence">
        {CLIPS.map((clip, index) => (
          <div
            className={styles.tile}
            key={clip.id}
            ref={(node) => { tileRefs.current[index] = node; }}
            data-clip={clip.id}
          >
            <video
              ref={(node) => { videoRefs.current[index] = node; }}
              className={styles.video}
              poster={postersReady ? `/images/video-posters/${clip.id}.jpg` : undefined}
              aria-hidden="true"
              tabIndex={-1}
              muted
              playsInline
              preload="none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
