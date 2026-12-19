import { describe, it, expect } from "vitest";
import { validateMessage, validateModal } from "../src/validate.js";

// What JSON.parse does to a payload from discord.py / disnake, which write IDs
// as numbers: 1571634408115675288 becomes 1571634408115675400.
const parsed = (json: string) => JSON.parse(json) as object;
const warnPaths = (r: { warnings: { path: string }[] }) => r.warnings.map((w) => w.path);

const button = (emojiId: string) =>
  `{"components":[{"type":1,"id":0,"components":[{"type":2,"id":0,"style":2,"label":"Games","custom_id":"g","emoji":{"name":"HB_games","id":${emojiId}}}]}]}`;

describe("snowflakes sent as numbers", () => {
  it("warns about a rounded emoji ID on a button", () => {
    const r = validateMessage(parsed(button("1571634408115675288")));
    expect(warnPaths(r)).toContain("components[0].components[0].emoji.id");
    expect(r.warnings[0].message).toMatch(/strings/);
    expect(r.valid).toBe(true);
  });

  it("is silent when the ID is a string", () => {
    expect(validateMessage(parsed(button('"1571634408115675288"'))).warnings).toEqual([]);
  });

  it("is silent for the small integer component id", () => {
    expect(validateMessage(parsed(button('"1"'))).warnings).toEqual([]);
  });

  it("finds IDs inside Components V2 containers and select default_values", () => {
    const r = validateMessage(parsed(
      `{"flags":32768,"components":[{"type":17,"components":[{"type":10,"content":"hi"},` +
      `{"type":1,"components":[{"type":5,"custom_id":"u","default_values":[{"type":"user","id":501777482282958850}]}]}]}]}`,
    ));
    expect(warnPaths(r)).toContain("components[0].components[1].components[0].default_values[0].id");
  });

  it("checks keys ending in _id", () => {
    const r = validateMessage(parsed(`{"components":[{"type":1,"components":[{"type":2,"style":6,"sku_id":1088510058284990888}]}]}`));
    expect(warnPaths(r)).toContain("components[0].components[0].sku_id");
  });

  it("checks modals too", () => {
    const r = validateModal(parsed(
      `{"custom_id":"m","title":"Pick","components":[{"type":18,"label":"Who","component":` +
      `{"type":5,"custom_id":"u","default_values":[{"type":"user","id":501777482282958850}]}}]}`,
    ) as never);
    expect(warnPaths(r)).toContain("components[0].component.default_values[0].id");
  });
});
