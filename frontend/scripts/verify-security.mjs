import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { sanitizeSafeHref, sanitizeContactUriTarget } from "../src/lib/safeUrl.ts";

const SECRET_PATTERNS = [
  /(?<![a-z0-9_])sk_(?:live|test)_[A-Za-z0-9]{10,}/,
  /(?<![a-z0-9_])re_[A-Za-z0-9_]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /AIza[0-9A-Za-z_-]{35}/,
  /gh[pousr]_[A-Za-z0-9]{20,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  /omoikane-admin-2026/,
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
    } else if (/\.(?:js|jsx|ts|tsx|mjs)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

// 1. Scan frontend/src for accidental secret exposure or unsafe patterns.
const srcRoot = path.resolve(new URL("../src", import.meta.url).pathname);
const sourceFiles = await walk(srcRoot);
for (const file of sourceFiles) {
  const text = await readFile(file, "utf8");
  for (const pattern of SECRET_PATTERNS) {
    assert.equal(pattern.test(text), false, `Potential secret pattern matched in ${file}`);
  }
  assert.doesNotMatch(text, /\bdangerouslySetInnerHTML\s*[:=]/, `Unexpected dangerouslySetInnerHTML in ${file}`);
  assert.doesNotMatch(text, /\beval\s*\(/, `Unexpected eval() in ${file}`);
  assert.doesNotMatch(text, /NEXT_PUBLIC_.*(?:SECRET|TOKEN|PASSWORD|PRIVATE|ADMIN_KEY)/, `Private-named NEXT_PUBLIC env in ${file}`);
}

// 2. Verify URL sanitizer blocks active XSS schemes while preserving valid targets.
for (const malicious of [
  "javascript:alert(1)",
  "  JaVaScRiPt:alert(document.cookie)  ",
  "data:text/html,<script>alert(1)</script>",
  "vbscript:msgbox(1)",
  "//evil.example/phish",
  "/contact\\evil",
  "/bad\nline",
]) {
  assert.equal(sanitizeSafeHref(malicious), null, `Unsafe URL was not blocked: ${malicious}`);
}

for (const valid of [
  "/contact",
  "/careers/software#apply",
  "https://www.omoikaneinnovations.com/about",
  "mailto:info@omoikaneinnovations.com",
  "tel:+91-8861035848",
]) {
  assert.equal(sanitizeSafeHref(valid), valid, `Valid URL was unexpectedly rejected: ${valid}`);
}

assert.equal(sanitizeContactUriTarget("user@example.com\r\nBcc:x"), "user@example.comBcc:x");
assert.equal(sanitizeContactUriTarget("+91 9876543210\0"), "+91 9876543210");

// 3. Ensure server-side chat logs & responses do not expose raw user queries or docs.
const [chatRoute, analyticsRoute, queryAnalytics, adminPage] = await Promise.all([
  readFile(path.join(srcRoot, "app/api/chat/route.js"), "utf8"),
  readFile(path.join(srcRoot, "app/api/chat/analytics/route.js"), "utf8"),
  readFile(path.join(srcRoot, "services/queryAnalyticsService.js"), "utf8"),
  readFile(path.join(srcRoot, "app/admin/page.jsx"), "utf8"),
]);
assert.doesNotMatch(chatRoute, /\bretrievedDocs\s*:/, "/api/chat must not expose retrievedDocs filenames");
assert.match(chatRoute, /consumeRateLimit/, "/api/chat must enforce rate limits");
assert.match(chatRoute, /validateResumeMagicBytes/, "/api/chat must validate uploaded file magic bytes");
assert.match(analyticsRoute, /isAuthorizedAdminKey/, "/api/chat/analytics must require admin authorization");
assert.doesNotMatch(queryAnalytics, /process\.env\.NODE_ENV !== 'production' \|\| isUnanswered/, "queryAnalytics must not log raw unanswered queries in production");
assert.match(adminPage, /ADMIN_IDLE_TIMEOUT_MS/, "Admin portal must lock idle sessions");

console.log("PASS frontend security guards and payload sanitization");
