import { describe, it, expect } from "vitest";
import { validateMessage } from "../src/validate.js";

const select = (type: number, extra: object) => ({ flags: 32768, components: [{ type: 1, components: [{ type, custom_id: "s", ...extra }] }] });
const errPaths = (m: object) => validateMessage(m).errors.map((e) => e.path);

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
