import { describe, it, expect } from "vitest";
import { validateMessage } from "../src/validate.js";

const row = (...emoji: object[]) => ({ components: [{ type: 1, components: emoji.map((e, i) => ({ type: 2, style: 2, custom_id: `b${i}`, emoji: e })) }] });
const warnPaths = (m: object) => validateMessage(m).warnings.map((w) => w.path);

describe("emoji", () => {
  it("warns about a custom emoji name with no id", () => {
    expect(warnPaths(row({ name: "HB_games" }))).toContain("components[0].components[0].emoji");
  });
  it("warns on select options too", () => {
    const m = { components: [{ type: 1, components: [{ type: 3, custom_id: "s", options: [{ label: "a", value: "a", emoji: { name: "HB_games" } }] }] }] };
    expect(warnPaths(m)).toContain("components[0].components[0].options[0].emoji");
  });
  it("accepts unicode emoji and custom emoji with an id", () => {
    expect(validateMessage(row({ name: "🎉" }, { name: "❤️" }, { name: "HB_games", id: "1571634443381252300" })).warnings).toEqual([]);
  });
});
