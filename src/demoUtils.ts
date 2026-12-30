import { demoTypes, type ButtonRadius, type ButtonStyle, type DemoType, type MenuItem } from "./demoPresets";

const buttonStyles: ButtonStyle[] = ["glass", "dark", "solid", "outline", "brand"];
const buttonRadii: ButtonRadius[] = ["square", "slight", "rounded", "pill"];

export function isDemoType(value: string | null | undefined): value is DemoType {
  return value !== null && value !== undefined && demoTypes.includes(value as DemoType);
}

export function isButtonStyle(value: string | null | undefined): value is ButtonStyle {
  return value !== null && value !== undefined && buttonStyles.includes(value as ButtonStyle);
}

export function isButtonRadius(value: string | null | undefined): value is ButtonRadius {
  return value !== null && value !== undefined && buttonRadii.includes(value as ButtonRadius);
}

export function normalizeHexColor(value: string | null | undefined): string | null {
  if (!value) return null;
  const normalized = value.startsWith("#") ? value.slice(1) : value;
  return /^[0-9a-fA-F]{6}$/.test(normalized) ? `#${normalized.toUpperCase()}` : null;
}

export type DemoGuestState = { cart: Record<string, number>; stamps: number };

export function createInitialGuestStates(): Record<DemoType, DemoGuestState> {
  return Object.fromEntries(demoTypes.map((type) => [type, { cart: {}, stamps: type === "cafe" ? 3 : 0 }])) as Record<DemoType, DemoGuestState>;
}

export function ownerSearchForType(current: URLSearchParams, type: DemoType): URLSearchParams {
  const next = new URLSearchParams(current);
  next.set("type", type);
  ["view", "presenter", "style", "radius", "color"].forEach((key) => next.delete(key));
  return next;
}

export function nextDemoType(current: DemoType, direction: -1 | 1): DemoType {
  const index = demoTypes.indexOf(current);
  return demoTypes[(index + direction + demoTypes.length) % demoTypes.length];
}

export function safeGuestUrl(origin: string, pathname: string, type: DemoType, style: ButtonStyle, radius: ButtonRadius, color: string): string {
  const params = new URLSearchParams({ type, view: "guest", style, radius });
  const normalizedColor = normalizeHexColor(color);
  if (style === "brand" && normalizedColor) params.set("color", normalizedColor.slice(1));
  return `${origin}${pathname}?${params.toString()}`;
}

export function demoWifiDetails(type: DemoType): [network: string, password: string] {
  const samples: Record<DemoType, [string, string]> = {
    restaurant: ["MittiKitchen_Guest", "MittiTable26"],
    cafe: ["BrewBloom_Guest", "BrewAndBloom26"],
    bar: ["VelvetHour_Guest", "VelvetHour26"],
    hotel: ["NeemHouse_Guest", "NeemStay26"],
    rental: ["CasaGulmohar_Guest", "GulmoharStay26"],
    charter: ["Bluewake_Guest", "BluewakeSails26"],
    beach: ["PalmTide_Guest", "PalmAndTide26"],
  };
  return samples[type];
}

export function demoLocationDetails(type: DemoType): { city: string; rows: [string, string][] } {
  const city = type === "hotel" ? "Jaipur, Rajasthan" : ["rental", "charter", "beach"].includes(type) ? "Goa · sample venue area" : "Mathura, Uttar Pradesh";
  const rows: Record<DemoType, [string, string][]> = {
    restaurant: [["Location", city], ["Daily", "11:30 AM–10:30 PM · sample hours"]],
    cafe: [["Location", city], ["Daily", "8:00 AM–8:00 PM · sample hours"]],
    bar: [["Location", city], ["Daily", "5:00 PM–1:00 AM · sample hours"]],
    hotel: [["Location", city], ["Check-in", "2:00 PM · sample time"], ["Check-out", "11:00 AM · sample time"]],
    rental: [["Location", city], ["Check-in", "3:00 PM · sample time"], ["Check-out", "11:00 AM · sample time"]],
    charter: [["Departure", "9:00 AM · sample sailing"], ["Return", "4:00 PM · weather permitting"], ["Meet at", "Goa marina · sample location"]],
    beach: [["Location", city], ["Daily", "10:00 AM–10:00 PM · sample hours"]],
  };
  return { city, rows: rows[type] };
}

export function uniqueGuestActions(actions: { id: string; label: string }[]): boolean {
  const ids = actions.map((action) => action.id);
  const labels = actions.map((action) => action.label.trim().toLocaleLowerCase());
  return new Set(ids).size === ids.length && new Set(labels).size === labels.length;
}

export function cartSubtotal(items: MenuItem[], cart: Record<string, number>): number {
  return items.reduce((sum, item) => sum + item.price * (cart[item.name] || 0), 0);
}

export function nextRewardStamps(stamps: number): number {
  return stamps >= 5 ? 0 : stamps + 1;
}

export function canCompleteReview(rating: number, comment: string): boolean {
  return rating >= 1 && rating <= 5 && Boolean(comment.trim());
}

export function readableButtonForeground(hex: string): "#171719" | "#FFFFFF" {
  const channels = hex.replace("#", "").match(/.{2}/g)?.map((part) => parseInt(part, 16) / 255) || [0, 0, 0];
  const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  const blackContrast = (luminance + 0.05) / 0.05;
  const whiteContrast = 1.05 / (luminance + 0.05);
  return blackContrast >= whiteContrast ? "#171719" : "#FFFFFF";
}

export type AlgrosEnquiryDetails = {
  businessType: string;
  businessName?: string;
  topics: string[];
  note?: string;
};

export function buildAlgrosEnquiryDraft({ businessType, businessName, topics, note }: AlgrosEnquiryDetails): string {
  const namedBusiness = businessName?.trim();
  const topicLine = topics.length ? `I’d like to discuss: ${topics.join(", ")}.` : "I’d like to discuss a QR and NFC setup.";
  const noteLine = note?.trim() ? `\n\nA little more about what I need: ${note.trim()}` : "";
  return `Hi Algros, I tried the ${businessType} demo${namedBusiness ? ` for ${namedBusiness}` : ""}. ${topicLine}${noteLine}`;
}
