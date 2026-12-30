import { describe, expect, it } from "vitest";
import { buildAlgrosEnquiryDraft, canCompleteReview, cartSubtotal, createInitialGuestStates, demoLocationDetails, demoWifiDetails, isButtonRadius, isButtonStyle, isDemoType, nextDemoType, nextRewardStamps, normalizeHexColor, ownerSearchForType, readableButtonForeground, safeGuestUrl, uniqueGuestActions } from "./demoUtils";
import { demoPresets, demoTypes } from "./demoPresets";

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

describe("seven business action maps and sample data", () => {
  it("keeps every preset's combined action IDs and labels unique", () => {
    for (const type of demoTypes) {
      const preset = demoPresets[type];
      expect(uniqueGuestActions([...preset.actions, ...preset.more]), type).toBe(true);
      expect(preset.actions.some((action) => action.id === "discount" && action.label === "Get 10% discount"), type).toBe(true);
      expect([...preset.actions, ...preset.more].some((action) => action.id === "feedback"), type).toBe(false);
    }
    expect(demoPresets.restaurant.more.find((action) => action.label === "Private dining")?.id).toBe("private-dining");
    expect(demoPresets.charter.more.find((action) => action.label === "Meet the crew")?.id).toBe("crew");
    expect(demoPresets.rental.more.find((action) => action.label === "Around the house")?.id).toBe("house");
    expect(demoPresets.cafe.more.some((action) => action.id === "instagram")).toBe(true);
    expect(demoPresets.beach.more.filter((action) => action.id === "hours")).toHaveLength(1);
  });

  it("shows each category its own sample location, hours and matching Wi-Fi password", () => {
    expect(demoLocationDetails("hotel")).toMatchObject({ city: "Jaipur, Rajasthan", rows: expect.arrayContaining([["Check-in", expect.stringContaining("2:00 PM")]]) });
    for (const type of ["rental", "charter", "beach"] as const) expect(demoLocationDetails(type).city).toContain("Goa");
    expect(demoLocationDetails("charter").rows).toEqual(expect.arrayContaining([["Departure", expect.stringContaining("9:00 AM")]]));
    expect(demoLocationDetails("rental").rows.map(([label]) => label)).not.toContain("Getting here");
    expect(demoWifiDetails("cafe")).toEqual(["BrewBloom_Guest", "BrewAndBloom26"]);
    expect(new Set(demoTypes.map((type) => demoWifiDetails(type)[0])).size).toBe(demoTypes.length);
  });
});

describe("sample interaction arithmetic", () => {
  it("builds an editable Algros enquiry from selected topics without including private fields", () => {
    expect(buildAlgrosEnquiryDraft({ businessType: "Restaurant", businessName: "Mitti Kitchen", topics: ["QR + NFC setup", "Google review flow"], note: "Please call after 4" })).toBe("Hi Algros, I tried the Restaurant demo for Mitti Kitchen. I’d like to discuss: QR + NFC setup, Google review flow.\n\nA little more about what I need: Please call after 4");
    expect(buildAlgrosEnquiryDraft({ businessType: "Hotel", topics: [] })).toContain("I’d like to discuss a QR and NFC setup.");
  });

  it("updates the restaurant basket totals and keeps the cafe basket independent", () => {
    const restaurant = demoPresets.restaurant.menu;
    const cart = { "Crisp Papad & Chutneys": 2, "Tandoori Paneer Tikka": 1 };
    expect(cartSubtotal(restaurant, cart)).toBe(460);
    expect(cartSubtotal(restaurant, { ...cart, "Tandoori Paneer Tikka": 0 })).toBe(180);
    expect(cartSubtotal(demoPresets.cafe.menu, {})).toBe(0);
  });

  it("advances the sample reward from three to five, redeems to zero, and accepts one or five star reviews", () => {
    expect(nextRewardStamps(nextRewardStamps(3))).toBe(5);
    expect(nextRewardStamps(5)).toBe(0);
    expect(nextRewardStamps(0)).toBe(1);
    expect(canCompleteReview(1, "A sample review")).toBe(true);
    expect(canCompleteReview(5, "A sample review")).toBe(true);
    expect(canCompleteReview(0, "A sample review")).toBe(false);
  });

  it("chooses the higher contrast foreground for brand colours", () => {
    expect(readableButtonForeground("#888888")).toBe("#171719");
    expect(readableButtonForeground("#184B40")).toBe("#FFFFFF");
    expect(readableButtonForeground("#F5F2EB")).toBe("#171719");
  });
});
