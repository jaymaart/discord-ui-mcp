import { describe, it, expect } from "vitest";
import { validateMessage } from "../src/validate.js";

const V2 = 32768;
const td = (content: string, id: number) => ({ type: 10, content, id });
const errPaths = (m: object) => validateMessage(m).errors.map((e) => e.path);

describe("component ids", () => {
  it("rejects two components with the same id", () => {
    expect(errPaths({ flags: V2, components: [td("a", 5), td("b", 5)] })).toContain("components");
  });
  it("treats id 0 as unset (discord.py / disnake send 0 everywhere)", () => {
    expect(validateMessage({ flags: V2, components: [td("a", 0), td("b", 0)] }).valid).toBe(true);
  });
  it("finds duplicates inside containers and section accessories", () => {
    const m = { flags: V2, components: [{ type: 17, id: 3, components: [{ type: 9, id: 4, components: [td("x", 7)], accessory: { type: 2, id: 3, style: 2, label: "b", custom_id: "b" } }] }] };
    expect(errPaths(m)).toContain("components");
  });
});
