// Runs the test suite once per time zone. The zone has to be set before the
// test process starts, so it can't be done from inside a test.
import { spawnSync } from "node:child_process";

const zones = [
  "UTC",
  "Africa/Lagos", // UTC+1, no daylight saving
  "America/New_York", // behind UTC, daylight saving
  "Asia/Kolkata", // half-hour offset
  "Pacific/Kiritimati", // UTC+14
];

const failed = [];
for (const zone of zones) {
  console.log(`\n=== TZ=${zone} ===`);
  const result = spawnSync("npx", ["vitest", "run", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: { ...process.env, TZ: zone },
    shell: process.platform === "win32",
  });
  if (result.status !== 0) failed.push(zone);
}

if (failed.length) {
  console.error(`\nFailed in: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`\nPassed in all ${zones.length} time zones.`);
