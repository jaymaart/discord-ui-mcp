import { describe, it, expect } from "vitest";
import { validateMessage } from "../src/validate.js";
import { renderComponentsV2 } from "../src/render/components.js";

const V2 = 32768;
const errPaths = (m: object) => validateMessage(m).errors.map((e) => e.path);
const warnPaths = (m: object) => validateMessage(m).warnings.map((w) => w.path);
const td = (content: string, id?: number) => ({ type: 10, content, ...(id === undefined ? {} : { id }) });
const select = (type: number, extra: object) => ({ flags: V2, components: [{ type: 1, components: [{ type, custom_id: "s", ...extra }] }] });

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

describe("select default_values", () => {
  it("rejects a default of the wrong type for the select", () => {
    expect(errPaths(select(5, { default_values: [{ type: "role", id: "1" }] }))).toContain("components[0].components[0].default_values[0].type");
  });
  it("lets mentionable selects default to users and roles", () => {
    expect(validateMessage(select(7, { max_values: 2, default_values: [{ type: "role", id: "1" }, { type: "user", id: "2" }] })).valid).toBe(true);
  });
  it("rejects more defaults than max_values", () => {
    expect(errPaths(select(5, { default_values: [{ type: "user", id: "1" }, { type: "user", id: "2" }] }))).toContain("components[0].components[0].default_values");
  });
  it("rejects default_values on a string select", () => {
    expect(errPaths(select(3, { options: [{ label: "a", value: "a" }], default_values: [{ type: "user", id: "1" }] }))).toContain("components[0].components[0].default_values");
  });
});

describe("emoji", () => {
  it("warns about a custom emoji name with no id", () => {
    const m = { components: [{ type: 1, components: [{ type: 2, style: 2, custom_id: "a", emoji: { name: "HB_games" } }] }] };
    expect(warnPaths(m)).toContain("components[0].components[0].emoji");
  });
  it("accepts a unicode emoji and a custom emoji with an id", () => {
    const m = { components: [{ type: 1, components: [
      { type: 2, style: 2, custom_id: "a", emoji: { name: "🎉" } },
      { type: 2, style: 2, custom_id: "b", emoji: { name: "HB_games", id: "1571634443381252300" } },
      { type: 2, style: 2, custom_id: "c", emoji: { name: "❤️" } },
    ] }] };
    expect(validateMessage(m).warnings).toEqual([]);
  });
});

describe("media urls", () => {
  it("rejects a thumbnail url that isn't http(s) or attachment://", () => {
    const m = { flags: V2, components: [{ type: 9, components: [td("x")], accessory: { type: 11, media: { url: "not a url" } } }] };
    expect(errPaths(m)).toContain("components[0].accessory.media.url");
  });
  it("rejects a gallery item url that isn't http(s) or attachment://", () => {
    expect(errPaths({ flags: V2, components: [{ type: 12, items: [{ media: { url: "ftp://x/y.png" } }] }] })).toContain("components[0].items[0].media.url");
  });
  it("accepts https and attachment:// urls", () => {
    const m = { flags: V2, components: [{ type: 12, items: [{ media: { url: "https://x.y/a.png" } }, { media: { url: "attachment://a.png" } }] }] };
    expect(validateMessage(m).valid).toBe(true);
  });
});

describe("spoilered thumbnails", () => {
  const ctx = { revealSpoilers: false } as never;
  it("blur like spoilered gallery tiles", () => {
    const html = renderComponentsV2([{ type: 9, components: [{ type: 10, content: "x" }], accessory: { type: 11, media: { url: "https://x.y/a.png" }, spoiler: true } }] as never, ctx);
    expect(html).toMatch(/v2-thumbnail[^"]*spoiler/);
  });
  it("stay sharp without spoiler", () => {
    const html = renderComponentsV2([{ type: 9, components: [{ type: 10, content: "x" }], accessory: { type: 11, media: { url: "https://x.y/a.png" } } }] as never, ctx);
    expect(html).not.toMatch(/spoiler/);
  });
});
