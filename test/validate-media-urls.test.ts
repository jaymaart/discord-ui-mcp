import { describe, it, expect } from "vitest";
import { validateMessage } from "../src/validate.js";

const V2 = 32768;
const errPaths = (m: object) => validateMessage(m).errors.map((e) => e.path);

describe("media urls", () => {
  it("rejects a thumbnail url that isn't http(s) or attachment://", () => {
    const m = { flags: V2, components: [{ type: 9, components: [{ type: 10, content: "x" }], accessory: { type: 11, media: { url: "not a url" } } }] };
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
