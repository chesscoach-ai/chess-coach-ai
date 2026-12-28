import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import manifest from "./manifest";

it.each([192, 512])("provides an installable %i px PNG without requiring masking", (size) => {
  const icon = manifest().icons?.find(
    (entry) => entry.sizes === `${size}x${size}` &&
      entry.type === "image/png" && (entry.purpose ?? "any") === "any",
  );
  expect(icon).toBeDefined();
  const png = readFileSync(join(process.cwd(), "public", icon!.src));
  expect(png.toString("hex", 0, 8)).toBe("89504e470d0a1a0a");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
});
