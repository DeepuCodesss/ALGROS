import { describe, expect, it } from "vitest";
import { toDataURL } from "qrcode";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { safeGuestUrl } from "./demoUtils";

describe("rendered guest QR", () => {
  it("decodes the rendered QR image to the exact URL used by Copy guest link", async () => {
    const guestUrl = safeGuestUrl("https://algros.onrender.com", "/demo", "hotel", "brand", "pill", "#184B40");
    const image = await toDataURL(guestUrl, {
      errorCorrectionLevel: "H",
      margin: 3,
      width: 240,
      color: { dark: "#101014", light: "#FFFFFF" },
    });
    const png = PNG.sync.read(Buffer.from(image.slice(image.indexOf(",") + 1), "base64"));
    const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);

    expect(decoded?.data).toBe(guestUrl);
    expect(new URL(decoded!.data).searchParams.get("type")).toBe("hotel");
    expect(new URL(decoded!.data).searchParams.get("color")).toBe("184B40");
  });
});
