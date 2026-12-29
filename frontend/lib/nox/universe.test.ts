import { describe, expect, it } from "vitest";
import { crests, decodeUniverse, ink, original, palettes, universeKey } from "./universe";

describe("Mon Nox", () => {
  it("isolates device preferences, even with no usable account scope", () => {
    const keys = ["guest", "alice", "bob"].map(universeKey);
    expect(new Set(keys).size).toBe(3);
    expect(universeKey(null)).toBeNull();
    expect(universeKey("")).toBeNull();
  });
  it("accepts every palette and emblem plus custom hex", () => {
    for (const [, color] of palettes) crests.forEach((_, crest) => {
      expect(decodeUniverse(JSON.stringify({color, crest}))).toEqual({color, crest});
    });
    expect(decodeUniverse('{"color":"#Ab1234","crest":1}')).toEqual({color:"#ab1234",crest:1});
  });
  it("rejects malformed or out of range preferences", () => {
    for (const raw of [null, "null", "{", '{"color":"red","crest":0}', '{"color":"#abcdef","crest":4}', '{"color":"#abcdef","crest":"1"}'])
      expect(decodeUniverse(raw)).toEqual(original);
  });
  it("switches foreground on dark, midtone and light backgrounds", () => {
    expect(["#000000","#757575","#767676","#ffffff"].map(ink)).toEqual(["#fff","#fff","#000","#000"]);
  });
});

it("keeps the existing palette when optional preferences are invalid", () => {
  const look = { color: "#123456", crest: 2 };
  for (const voice of ["constructor", "__proto__", ["calm"], null, 0]) {
    expect(decodeUniverse(JSON.stringify({ ...look, voice, pin: "unknown" }))).toEqual(look);
  }
  for (const voice of ["calm", "friendly", "lively"]) {
    for (const pin of ["sun", "drop"]) {
      const chosen = { ...look, voice, pin };
      expect(decodeUniverse(JSON.stringify(chosen))).toEqual(chosen);
    }
  }
});
