import { describe, it, expect } from "vitest";
import { renderComponentsV2 } from "../src/render/components.js";

const section = (spoiler?: boolean) => [{ type: 9, components: [{ type: 10, content: "x" }], accessory: { type: 11, media: { url: "https://x.y/a.png" }, ...(spoiler === undefined ? {} : { spoiler }) } }];

describe("spoilered thumbnails", () => {
  it("blur like spoilered gallery tiles", () => {
    expect(renderComponentsV2(section(true) as never, { revealSpoilers: false } as never)).toMatch(/v2-thumbnail[^"]*spoiler/);
  });
  it("stay sharp without spoiler", () => {
    expect(renderComponentsV2(section() as never, { revealSpoilers: false } as never)).not.toMatch(/spoiler/);
  });
  it("stay sharp when spoilers are revealed", () => {
    expect(renderComponentsV2(section(true) as never, { revealSpoilers: true } as never)).not.toMatch(/v2-thumbnail[^"]*spoiler/);
  });
});
