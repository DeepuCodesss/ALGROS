import { demoTypes, type ButtonRadius, type ButtonStyle, type DemoType } from "./demoPresets";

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
