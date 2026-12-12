import { describe, expect, it } from "vitest";
import { isProd, resourceName, stackName, STAGE_NAMES } from "../lib/config";

describe("config", () => {
  it("names resources with the project and stage", () => {
    expect(resourceName("GameApi", "Test")).toBe("ChatterPlay-GameApi-Test");
    expect(resourceName("AdminRole", "Prod")).toBe("ChatterPlay-AdminRole-Prod");
  });

  it("rejects base names that would produce malformed physical names", () => {
    expect(() => resourceName("game-sessions", "Test")).toThrow(/PascalCase/);
    expect(() => resourceName("", "Test")).toThrow(/PascalCase/);
  });

  it("names stacks per stage", () => {
    expect(stackName("Stateful", "Test")).toBe("ChatterPlayStateful-Test");
    expect(stackName("App", "Prod")).toBe("ChatterPlayApp-Prod");
  });

  it("knows which stage is Prod", () => {
    expect(STAGE_NAMES).toEqual(["Test", "Prod"]);
    expect(isProd("Prod")).toBe(true);
    expect(isProd("Test")).toBe(false);
  });
});
