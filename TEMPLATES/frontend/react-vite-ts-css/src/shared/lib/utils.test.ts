import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("junta classes e ignora as condicionais falsas", () => {
    const ativo = true;
    const desabilitado = false;
    expect(cn("button", ativo && "button--primary", desabilitado && "button--disabled")).toBe("button button--primary");
  });
});
