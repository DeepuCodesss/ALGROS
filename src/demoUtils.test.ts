import { describe, expect, it } from "vitest";
import { createInitialGuestStates, isButtonRadius, isButtonStyle, isDemoType, nextDemoType, normalizeHexColor, ownerSearchForType, safeGuestUrl } from "./demoUtils";

describe("demo preset navigation", () => {
  it("cycles between the seven presets and rejects unknown types", () => {
    expect(nextDemoType("restaurant", 1)).toBe("cafe");
    expect(nextDemoType("beach", 1)).toBe("restaurant");
    expect(nextDemoType("restaurant", -1)).toBe("beach");
    expect(isDemoType("hotel")).toBe(true);
    expect(isDemoType("unknown")).toBe(false);
  });

  it("switches back to an owner link without carrying guest styling parameters", () => {
    const result = ownerSearchForType(new URLSearchParams("type=cafe&view=guest&style=brand&radius=pill&color=184B40"), "hotel");
    expect(result.get("type")).toBe("hotel");
    expect(result.has("view")).toBe(false);
    expect(result.has("style")).toBe(false);
    expect(result.has("radius")).toBe(false);
    expect(result.has("color")).toBe(false);
  });
});

describe("reset and isolated sample state", () => {
  it("starts with independent carts and the café's three sample stamps", () => {
    const states = createInitialGuestStates();
    states.cafe.cart["Velvet Cappuccino"] = 2;
    states.cafe.stamps += 1;
    expect(states.hotel.cart).toEqual({});
    expect(states.hotel.stamps).toBe(0);

    const reset = createInitialGuestStates();
    expect(reset.cafe).toEqual({ cart: {}, stamps: 3 });
    expect(reset.hotel).toEqual({ cart: {}, stamps: 0 });
  });
});

describe("guest links", () => {
  it("generates a guest URL with only the selected type and allowed presentation values", () => {
    const url = new URL(safeGuestUrl("https://algros.example", "/demo", "hotel", "brand", "pill", "#184b40"));
    expect(url.origin).toBe("https://algros.example");
    expect(url.pathname).toBe("/demo");
    expect(url.searchParams.get("type")).toBe("hotel");
    expect(url.searchParams.get("view")).toBe("guest");
    expect(url.searchParams.get("style")).toBe("brand");
    expect(url.searchParams.get("radius")).toBe("pill");
    expect(url.searchParams.get("color")).toBe("184B40");
    expect(url.searchParams.has("name")).toBe(false);
    expect(url.searchParams.has("photo")).toBe(false);
  });

  it("omits invalid colours and ignores unrecognized style or radius values", () => {
    expect(normalizeHexColor("12345")).toBeNull();
    expect(normalizeHexColor("zzzzzz")).toBeNull();
    expect(isButtonStyle("brand")).toBe(true);
    expect(isButtonStyle("rainbow")).toBe(false);
    expect(isButtonRadius("slight")).toBe(true);
    expect(isButtonRadius("huge")).toBe(false);
    const url = new URL(safeGuestUrl("https://algros.example", "/demo", "hotel", "brand", "pill", "bad"));
    expect(url.searchParams.has("color")).toBe(false);
  });
});
