import { useEffect, useMemo, useRef, useState } from "react";
import { demoPresets, type ButtonRadius, type ButtonStyle, type DemoPreset, type GuestAction } from "../../demoPresets";
import type { DemoType } from "../../demoPresets";
import { canCompleteReview, cartSubtotal, demoLocationDetails, demoWifiDetails, nextRewardStamps, readableButtonForeground, type DemoGuestState } from "../../demoUtils";

export type GuestState = DemoGuestState;
type Props = {
  preset: DemoPreset;
  type: DemoType;
  displayName: string;
  logoUrl: string | null;
  photoUrl: string | null;
  style: ButtonStyle;
  radius: ButtonRadius;
  color: string;
  state: GuestState;
  setState: (next: GuestState | ((previous: GuestState) => GuestState)) => void;
  guestUrl: string;
  framed?: boolean;
  onExit?: () => void;
  onActivity?: () => void;
};

const actionNames: Record<string, string> = {
  menu: "Menu", guide: "Guest guide", review: "Review", discount: "Get 10% discount", rewards: "Rewards", events: "What’s on", instagram: "Instagram",
  wifi: "Wi-Fi", reception: "Reception", crew: "Crew", passes: "Day passes", cabana: "Cabana", trip: "Trip details", reserve: "Reservation", birthday: "Birthday enquiry",
  offers: "Offers", gallery: "Gallery", hours: "Hours & location", directions: "Directions", share: "Share", parking: "Parking & facilities", faq: "FAQs", assistant: "Brew Assistant", contact: "Contact details",
  dining: "Breakfast", house: "Around the house", itinerary: "Departure itinerary", "private-dining": "Private dining enquiry", "crew-contact": "Contact crew",
};

async function copyGuestText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* Use the local fallback below. */ }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  return copied;
}

function Mark({ preset, name }: { preset: DemoPreset; name: string }) {
  if (preset.mark === "monogram") return <span className="guest-mark-letters">VH</span>;
  if (preset.mark === "bowl") return <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M8 20h26c-.8 9-5.2 14-13 14S8.8 29 8 20Z"/><path d="M12 15c1-2 3-2 4 0m4-3c1-2 3-2 4 0m4 3c1-2 3-2 4 0M14 37h14"/></svg>;
  if (preset.mark === "cup") return <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M10 17h20v11a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8V17Zm20 3h4a4 4 0 0 1 0 8h-4M14 10c-2-2 2-3 0-6m8 6c-2-2 2-3 0-6m8 6c-2-2 2-3 0-6"/></svg>;
  if (preset.mark === "arch") return <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M8 36V21a13 13 0 0 1 26 0v15M15 36V22a6 6 0 0 1 12 0v14M5 36h32"/></svg>;
  if (preset.mark === "window") return <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M8 36V10h26v26M21 10v26M8 23h26M5 36h32"/><path d="m13 15 5 5m11-5-5 5"/></svg>;
  if (preset.mark === "sail") return <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M21 5v29M21 7 9 29h12V7Zm2 7 11 15H23V14ZM5 34c5-3 9 3 14 0s9 3 14 0 5 1 5 1"/></svg>;
  return <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M21 36V20m0 6c-8 0-12-5-12-12 8 0 12 5 12 12Zm0-5c0-8 5-12 12-12 0 8-4 12-12 12Zm0 8c-7 0-10-3-11-8 7 0 11 3 11 8Zm0-8c0-7 4-10 10-11 0 7-4 11-10 11Z"/></svg>;
}

function GoogleMark({ className = "" }: { className?: string }) {
  return <svg className={`guest-google-g ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.78-.07-1.53-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.86c2.26-2.08 3.58-5.14 3.58-8.64Z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.86-3c-1.08.72-2.46 1.15-4.09 1.15-3.14 0-5.8-2.12-6.75-4.97H1.27v3.09C3.25 21.11 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.25 14.26a7.2 7.2 0 0 1 0-4.52V6.65H1.27a12 12 0 0 0 0 10.7l3.98-3.09Z"/><path fill="#EA4335" d="M12 4.77c1.77 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.17 15.24 0 12 0 7.31 0 3.25 2.89 1.27 6.65l3.98 3.09C6.2 6.89 8.86 4.77 12 4.77Z"/></svg>;
}

function InstagramMark() {
  return <svg className="guest-social-mark guest-instagram-mark" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="guest-instagram-gradient" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD776"/><stop offset=".35" stopColor="#F56040"/><stop offset=".68" stopColor="#C13584"/><stop offset="1" stopColor="#5851DB"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="url(#guest-instagram-gradient)" strokeWidth="2"/><circle cx="12" cy="12" r="4.15" fill="none" stroke="url(#guest-instagram-gradient)" strokeWidth="2"/><circle cx="17.65" cy="6.55" r="1.15" fill="#C13584"/></svg>;
}

function Glyph({ name }: { name: string }) {
  if (name === "google") return <GoogleMark/>;
  if (name === "instagram") return <InstagramMark/>;
  const paths: Record<string, string> = { menu: "M4 7h16M4 12h16M4 17h16", star: "m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z", instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5-1h.01", message: "M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5Z", gift: "M3 10h18v11H3zM2 6h20v4H2zm10 0v15m0-15c-5 0-6-4-3-4s3 4 3 4Zm0 0c5 0 6-4 3-4s-3 4-3 4Z", calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16", book: "M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Zm0 14a2 2 0 0 1 2-2h12M9 8h6m-6 4h6", wifi: "M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0m-11 4a5 5 0 0 1 8 0m-4 4h.01", pin: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", share: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6", clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-16v6l4 2", help: "M9 9a3 3 0 1 1 5 2c-1.5 1-2 1.5-2 3m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z", home: "m3 11 9-8 9 8v10h-6v-6H9v6H3z", image: "M3 4h18v16H3zM8 10h.01M21 15l-5-5L5 20", tag: "m3 12 9-9h8v8l-9 9zM16 7h.01", ticket: "M3 8V5h18v3a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6Zm8-3v2m0 3v2m0 3v2m0 3v1" };
  return <svg className="guest-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name] || paths.menu}/></svg>;
}

function ReviewView({ title, provider, onBack }: { title: string; provider: DemoPreset["reviewProvider"]; onBack: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  if (sent) return <div className="guest-form-state guest-review-complete"><span aria-hidden="true">✓</span><h3>Thanks for trying it.</h3><p>Demo only. Nothing was posted.</p><button onClick={onBack}>Back to {title}</button></div>;
  return <div className="guest-panel-content guest-review-content">
    <div className={`guest-review-brand-card ${provider === "Google" ? "is-google" : "is-airbnb"}`}><div className="guest-review-brand-mark" aria-hidden="true">{provider === "Google" ? <GoogleMark/> : <span>A</span>}</div><div><strong>{provider} reviews</strong><span>YOUR EXPERIENCE MATTERS</span></div><b className="guest-review-stars">SAMPLE</b></div>
    <p className="guest-review-title">How was your visit to <strong>{title}</strong>?</p>
    <p className="guest-panel-lead">A thoughtful, honest review helps people decide where to go.</p>
    <span className="guest-label">CHOOSE YOUR RATING</span>
    <div className="guest-rating" role="radiogroup" aria-label="Choose a sample rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}>{n <= rating ? "★" : "☆"}</button>)}</div>
    <p className="guest-rating-hint" aria-live="polite">{rating ? `Your sample rating · ${rating} out of 5` : "Tap a star to choose a rating"}</p>
    <label className="guest-field-label">Your honest review<textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What would you want someone else to know?"/></label>
    <button className="guest-primary-submit guest-review-submit" onClick={() => setSent(true)} disabled={!canCompleteReview(rating, comment)}>Complete review demo <span>→</span></button>
    <p className="guest-disclaimer">This sample stays here. Nothing is sent to Google or posted publicly.</p>
  </div>;
}

function RewardsView({ state, setState, onBack, businessName }: { state: GuestState; setState: Props["setState"]; onBack: () => void; businessName: string }) {
  const stamps = state.stamps;
  const redeem = () => setState((old) => ({ ...old, stamps: nextRewardStamps(old.stamps) }));
  return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">{businessName.toUpperCase()} · SAMPLE CARD</span><h3 className="guest-panel-title">A coffee on us, next time.</h3><div className="guest-reward-card"><div className="guest-reward-head"><b>{businessName}</b><span>COFFEE CLUB</span></div><div className="guest-stamp-row">{Array.from({ length: 5 }, (_, index) => <span key={index} className={index < stamps ? "earned" : ""}>{index < stamps ? "●" : "○"}</span>)}</div><p>{stamps >= 5 ? "Your next coffee is on us." : `${stamps} of 5 stamps · ${5 - stamps} to go`}</p></div><button className="guest-primary-submit" onClick={redeem}>{stamps >= 5 ? "Redeem sample reward" : "Add a sample stamp"}</button><p className="guest-disclaimer">Sample activity only. No account or personal data is saved.</p></div>;
}

function MenuView({ preset, state, setState, onBack }: { preset: DemoPreset; state: GuestState; setState: Props["setState"]; onBack: () => void }) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [itemName, setItemName] = useState<string | null>(null);
  const orderRef = useRef<HTMLDivElement>(null);
  const [orderCopied, setOrderCopied] = useState(false);
  const categories = ["All", ...new Set(preset.menu.map((item) => item.category))];
  const items = useMemo(() => preset.menu.filter((item) => (category === "All" || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase())), [preset.menu, category, search]);
  const selected = preset.menu.find((item) => item.name === itemName);
  const count = Object.values(state.cart).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = cartSubtotal(preset.menu, state.cart);
  const increment = (name: string, by: number) => setState((old) => ({ ...old, cart: { ...old.cart, [name]: Math.max(0, (old.cart[name] || 0) + by) } }));
  if (selected) return <div className="guest-panel-content"><button className="guest-back-link guest-menu-back" onClick={() => setItemName(null)}>← Menu</button><div className="guest-menu-detail"><span>{selected.category}</span><h3>{selected.name}</h3><p>{selected.description}</p><strong>₹{selected.price}</strong></div><button className="guest-primary-submit" aria-live="polite" onClick={() => increment(selected.name, 1)}>{state.cart[selected.name] ? `Added · ${state.cart[selected.name]} in order · ₹${selected.price * state.cart[selected.name]}` : "Add to sample order　＋"}</button>{count > 0 && <button className="guest-secondary-action" onClick={() => setItemName(null)}>View order · ₹{subtotal}</button>}</div>;
  const orderMessage = `Hi ${preset.name}, I’d like to ask about this sample order:\n${preset.menu.filter((item) => state.cart[item.name]).map((item) => `• ${item.name} × ${state.cart[item.name]} — ₹${item.price * state.cart[item.name]}`).join("\n")}\nSubtotal: ₹${subtotal}\n\nPlease confirm availability and the current total.`;
  return <div className="guest-panel-content guest-menu-content"><div className="guest-menu-heading"><p className="guest-panel-lead">{preset.type === "bar" ? "A few favourites to get the evening started." : "A few favourites from the menu."}</p><button className="guest-back-link" onClick={onBack}>Home</button></div><label className="guest-search">⌕ <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search the menu"/></label><div className="guest-menu-cats">{categories.map((name) => <button className={category === name ? "active" : ""} key={name} onClick={() => setCategory(name)}>{name}</button>)}</div>{count > 0 && <button className="guest-order-jump" onClick={() => orderRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}>View order · {count} item{count === 1 ? "" : "s"} · ₹{subtotal}</button>}<div className="guest-menu-list">{items.map((item) => <article key={item.name}><button className="guest-menu-item-info" onClick={() => setItemName(item.name)}><span>{item.category}</span><b>{item.name}</b><small>{item.description}</small></button><strong>₹{item.price}</strong><div className="guest-qty"><button aria-label={`Remove one ${item.name}`} onClick={() => increment(item.name, -1)}>−</button><span>{state.cart[item.name] || 0}</span><button aria-label={`Add one ${item.name}`} onClick={() => increment(item.name, 1)}>＋</button></div></article>)}</div>{count > 0 && <div ref={orderRef} className="guest-order-preview" role="status" aria-live="polite"><b>{count} item{count === 1 ? "" : "s"} · ₹{subtotal}</b><p>WhatsApp draft · check prices and availability with the business</p><pre>{preset.menu.filter((item) => state.cart[item.name]).map((item) => `${item.name} × ${state.cart[item.name]} — ₹${item.price * state.cart[item.name]}`).join("\n")}</pre><button className="guest-copy-order" onClick={async () => setOrderCopied(await copyGuestText(orderMessage))}>{orderCopied ? "✓ Draft copied" : "Copy WhatsApp draft"}</button><small>This is a sample order. Copy it to share with a real business; nothing is sent here.</small></div>}</div>;
}

function GuideView({ preset, onBack, onAction }: { preset: DemoPreset; onBack: () => void; onAction: (id: string) => void }) {
  const rows = preset.type === "hotel" ? [["Breakfast", "7:00–10:30 AM · Courtyard dining room"], ["Wi-Fi", "NeemHouse_Guest · password available in Wi-Fi details"], ["Checkout", "By 11:00 AM · ask reception about late checkout"], ["Room service", "Dial reception from your room phone"]] : [["Arrival", "Check-in from 3:00 PM · message your host when you’re nearby"], ["Door code", "Shared securely by your host before arrival"], ["Wi-Fi", "CasaGulmohar_Guest · sample password in Wi-Fi"], ["Departure", "Leave keys on the entry table by 11:00 AM"]];
  return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← {preset.name}</button><p className="guest-panel-lead">{preset.type === "hotel" ? "The useful details, close at hand." : "A few notes to help you settle in."}</p><div className="guest-guide-list">{rows.map(([heading, detail]) => <article key={heading}><span>{heading}</span><p>{detail}</p></article>)}</div><button className="guest-secondary-action" onClick={() => onAction("wifi")}>See Wi-Fi details　→</button></div>;
}

function AssistantView({ preset, onBack }: { preset: DemoPreset; onBack: () => void }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Ask about the menu, sample offers or a reservation.");
  const ask = (value: string) => {
    const normalized = value.toLowerCase();
    if (normalized.includes("best") || normalized.includes("coffee")) setAnswer(preset.type === "cafe" ? "The Velvet Cappuccino is a house favourite: double espresso, silky milk and cocoa dust · ₹180." : "Open the menu to explore the house favourites and sample prices.");
    else if (normalized.includes("under") || normalized.includes("200")) { const picks = preset.menu.filter((item) => item.price < 200).slice(0, 4); setAnswer(picks.length ? `Sample picks under ₹200: ${picks.map((item) => `${item.name} · ₹${item.price}`).join(", ")}.` : "This sample menu has no items below ₹200."); }
    else if (normalized.includes("offer")) setAnswer("Offers here are sample ideas only. Nothing is redeemable.");
    else if (normalized.includes("reserve") || normalized.includes("table")) setAnswer("Open Reserve a table in More to preview an enquiry. Nothing will be sent.");
    else setAnswer("I can help with menu ideas, sample offers and reservations.");
    setQuestion("");
  };
  return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">LOCAL SAMPLE ASSISTANT</span><h3 className="guest-panel-title">A quick hand, if you need one.</h3><div className="guest-assistant-answer">{answer}</div><div className="guest-assistant-suggestions">{["Best coffee?", "Under ₹200", "Today’s offers", "Can I reserve?"].map((text) => <button key={text} onClick={() => ask(text)}>{text}</button>)}</div><form className="guest-assistant-form" onSubmit={(event) => { event.preventDefault(); if (question.trim()) ask(question.trim()); }}><input value={question} onChange={(event) => setQuestion(event.target.value)} aria-label="Ask Brew Assistant" placeholder="Ask a café question"/><button aria-label="Ask">↑</button></form><p className="guest-disclaimer">Local demo answers only. No AI service is connected.</p></div>;
}

function RequestFlow({ id, title, onBack }: { id: string; title: string; onBack: () => void }) {
  const [selection, setSelection] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("2 guests");
  const [prepared, setPrepared] = useState(false);
  const service = id === "reception" || id === "crew-contact";
  const options = id === "events"
    ? ["Thursday - Live acoustic set", "Saturday - Guest bartender"]
    : id === "private-dining"
      ? ["Sample date · 30 Dec 2026", "Sample date · 31 Dec 2026", "Sample date · 1 Jan 2027"]
      : id === "cabana"
      ? ["Beachfront cabana", "Palm deck cabana", "Sunset cabana"]
      : service && id === "reception"
        ? ["Extra towels", "Housekeeping", "Late checkout", "Something else"]
        : id === "crew-contact"
          ? ["Trip timing", "What to bring", "Accessibility request"]
        : service
          ? ["Trip timing", "What to bring", "Accessibility request"]
          : ["Today", "Tomorrow", "This weekend"];
  const ready = service ? Boolean(selection) : Boolean(selection && time);
  const summary = service ? title + ": " + selection : title + ": " + selection + ", " + time + ", " + guests;
  return <div className="guest-panel-content">
    <button className="guest-back-link" onClick={onBack}>Back</button>
    <span className="guest-label">{title.toUpperCase()} - SAMPLE</span>
    <h3 className="guest-panel-title">{id === "events" ? "A little plan for the evening." : id === "private-dining" ? "A table made for your group." : id === "cabana" ? "Find your place by the water." : service ? "Tell the team what you need." : "Let's make a plan."}</h3>
    {id === "events" && <div className="guest-guide-list"><article><span>Thursday - 7:30 PM</span><p>Live acoustic set in the courtyard.</p></article><article><span>Saturday - 8:00 PM</span><p>Guest bartender - limited seats.</p></article></div>}
    <span className="guest-label">{service ? "CHOOSE A REQUEST" : id === "events" ? "CHOOSE AN EVENT" : id === "cabana" ? "CHOOSE A CABANA" : "CHOOSE A DAY"}</span>
    <div className="guest-choice-list">{options.map((item) => <button type="button" aria-pressed={selection === item} className={selection === item ? "selected" : ""} key={item} onClick={() => { setSelection(item); setPrepared(false); }}>{item}</button>)}</div>
    {!service && <><span className="guest-label">TIME</span><div className="guest-choice-list guest-choice-inline">{["6:00 PM", "7:30 PM", "8:30 PM"].map((item) => <button type="button" aria-pressed={time === item} className={time === item ? "selected" : ""} key={item} onClick={() => { setTime(item); setPrepared(false); }}>{item}</button>)}</div><span className="guest-label">{id === "private-dining" ? "GROUP SIZE" : "PARTY SIZE"}</span><div className="guest-choice-list guest-choice-inline">{["2 guests", "4 guests", "6 guests"].map((item) => <button type="button" aria-pressed={guests === item} className={guests === item ? "selected" : ""} key={item} onClick={() => { setGuests(item); setPrepared(false); }}>{item}</button>)}</div></>}
    <button className="guest-primary-submit" disabled={!ready || prepared} onClick={() => setPrepared(true)}>{prepared ? "Sample request ready" : service ? "Preview message" : "Preview request"}</button>
    {prepared && <div className="guest-order-preview" role="status"><b>Sample preview</b><p>{summary}</p><small>Demo only. Nothing is sent or booked.</small></div>}
    <p className="guest-disclaimer">Demo only. No message, booking or payment is sent.</p>
  </div>;
}

function LocalActionView({ id, preset, onBack, guestUrl }: { id: string; preset: DemoPreset; onBack: () => void; guestUrl: string }) {
  const [copied, setCopied] = useState(false);
  const [choice, setChoice] = useState("");
  const [prepared, setPrepared] = useState(false);
  const copy = async (text: string) => { setCopied(await copyGuestText(text)); };
  const title = actionNames[id] || "Guest details";
  if (id === "instagram") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><div className="guest-profile-sample"><img src={preset.image} alt={`${preset.name} sample`} /><span>INSTAGRAM · SAMPLE PROFILE</span><h3>{preset.type === "cafe" && preset.name === "Brew & Bloom" ? "@brewandbloom.mathura" : "@" + preset.name.toLowerCase().replace(/&/g, "and").replace(/\s+/g, "") + ".demo"}</h3><p>Good days, good people, and a little look behind the scenes.</p><button className="guest-primary-submit" onClick={() => setChoice("This sample profile is preview-only.")}>Follow preview</button></div>{choice && <p className="guest-disclaimer">{choice}</p>}</div>;
  if (id === "wifi") { const [network, password] = demoWifiDetails(preset.type); return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">GUEST WI-FI · SAMPLE</span><h3 className="guest-panel-title">Get comfortable.</h3><p className="guest-detail-row"><span>Network</span><b>{network}</b></p><p className="guest-detail-row"><span>Sample password</span><b>{password}</b></p><button className="guest-primary-submit" onClick={() => copy(password)}>{copied ? "Copied sample password" : "Copy sample password"}</button><p className="guest-disclaimer">Invented sample network and password. Nothing connects to Wi-Fi.</p></div>; }
  if (id === "review") return <ReviewView title={preset.name} provider={preset.reviewProvider} onBack={onBack}/>;
  if (id === "discount") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">{preset.name.toUpperCase()} · SAMPLE OFFER</span><section className="guest-discount-card"><span className="guest-discount-eyebrow">A LITTLE THANK YOU</span><strong>10<span>%</span></strong><b>off your next visit</b><p>Use this sample offer code at checkout.</p><div className="guest-discount-code">ALGROS10</div><button className="guest-primary-submit" onClick={() => copy("ALGROS10")}>{copied ? "✓ Sample code copied" : "Copy sample code"}</button></section><p className="guest-disclaimer">Demo offer only. This sample code is not valid for a real purchase.</p></div>;
  if (id === "share") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">SHARE THIS PROFILE</span><h3 className="guest-panel-title">Pass it along.</h3><button className="guest-primary-submit" onClick={() => copy(guestUrl)}>{copied ? "Guest link copied" : "Copy guest link"}</button><p className="guest-disclaimer">This link shares the sample profile and its style only.</p></div>;
  if (id === "offers") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">{preset.name.toUpperCase()} · SAMPLE OFFERS</span><h3 className="guest-panel-title">A little extra, now and then.</h3><div className="guest-guide-list"><article><span>Cold coffee, two ways</span><p>Buy one cold coffee, share the second. Sample offer.</p></article><article><span>Study break</span><p>Show your student ID for a sample 15% discount.</p></article><article><span>Something sweet</span><p>Sample brownie treat with a larger table order.</p></article></div><p className="guest-disclaimer">Example offers only. No expiry dates or redemption are active.</p></div>;
  if (id === "contact") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>Back</button><span className="guest-label">{preset.name.toUpperCase()} · LOCAL SAMPLE CONTACT</span><h3 className="guest-panel-title">Say hello to the team.</h3><div className="guest-guide-list"><article><span>Instagram</span><p>@{preset.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.demo · sample profile</p></article><article><span>Email</span><p>hello@{preset.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.example</p></article><article><span>Phone</span><p>+91 00000 00000 · sample number</p></article></div><p className="guest-panel-lead">Choose a topic to prepare a message preview. This does not send anything.</p><div className="guest-choice-list">{["Menu question", "Table enquiry", "Something else"].map((item) => <button type="button" aria-pressed={choice === item} className={choice === item ? "selected" : ""} key={item} onClick={() => { setChoice(item); setPrepared(false); }}>{item}</button>)}</div><button className="guest-primary-submit" disabled={!choice || prepared} onClick={() => setPrepared(true)}>{prepared ? "Message preview ready" : "Preview a message"}</button>{prepared && <div className="guest-order-preview" role="status"><b>Sample message</b><p>Hello, I have a question about: {choice}.</p><small>Demo only. Nothing is sent.</small></div>}</div>;
  if (["events", "reserve", "birthday", "cabana", "reception", "crew-contact", "private-dining"].includes(id)) return <RequestFlow id={id} title={title} onBack={onBack}/>;
  if (id === "crew") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">BLUEWAKE · SAMPLE CREW</span><h3 className="guest-panel-title">Meet your crew.</h3><div className="guest-guide-list"><article><span>Captain · Anya Rao</span><p>Route planning and safety briefing.</p></article><article><span>First mate · Kabir Mehta</span><p>Boarding, sails and the swim stop.</p></article><article><span>Host · Mira Fernandes</span><p>Food, drinks and guest comfort onboard.</p></article></div><button className="guest-primary-submit" onClick={() => setPrepared(true)}>Contact crew</button>{prepared && <div className="guest-order-preview" role="status"><b>Sample contact request</b><p>Ask the Bluewake crew about your trip. Nothing is sent.</p></div>}</div>;
  if (id === "assistant") return <AssistantView preset={preset} onBack={onBack}/>;
  if (id === "passes") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>Back</button><span className="guest-label">DAY PASSES - SAMPLE</span><h3 className="guest-panel-title">Pick your patch of sand.</h3><div className="guest-choice-list">{["Morning pass - ₹900", "All day pass - ₹1,500", "Sunset pass - ₹1,100"].map((item) => <button type="button" aria-pressed={choice === item} className={choice === item ? "selected" : ""} key={item} onClick={() => { setChoice(item); setPrepared(false); }}>{item}</button>)}</div><button className="guest-primary-submit" disabled={!choice || prepared} onClick={() => setPrepared(true)}>{prepared ? "Pass ready for preview" : "Preview pass"}</button>{prepared && <div className="guest-order-preview" role="status"><b>Sample pass</b><p>{choice}</p><small>Demo only. No purchase is made.</small></div>}<p className="guest-disclaimer">Sample prices. No purchase is made.</p></div>;
  if (id === "trip" || id === "itinerary") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">{preset.name.toUpperCase()} · SAMPLE ITINERARY</span><h3 className="guest-panel-title">A day out on the water.</h3><div className="guest-guide-list"><article><span>9:00 AM · Meet at the marina</span><p>Find the crew by the blue gate. Boarding and safety briefing.</p></article><article><span>10:00 AM · Set sail</span><p>Coastal route, swimming stop if conditions allow, lunch onboard.</p></article><article><span>4:00 PM · Return</span><p>Estimated arrival back at the marina.</p></article></div><p className="guest-disclaimer">Sample itinerary. Weather and route can change.</p></div>;
  if (id === "gallery") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>Back</button><span className="guest-label">PHOTO · SAMPLE</span><div className="guest-gallery"><figure><img src={preset.image} alt={`${preset.name} sample venue photo`} /><figcaption>View photo · {preset.name} sample</figcaption></figure></div><p className="guest-disclaimer">One local preview image. No gallery is implied.</p></div>;
  if (id === "house") return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">CASA GULMOHAR · SAMPLE STAY NOTES</span><h3 className="guest-panel-title">Around the house.</h3><div className="guest-guide-list"><article><span>Kitchen</span><p>Filtered water, kettle and basic cookware are available.</p></article><article><span>Air conditioning</span><p>Use the remote on the wall shelf; switch off when leaving.</p></article><article><span>Pool</span><p>Open 8:00 AM–8:00 PM. Children need an adult nearby.</p></article><article><span>Quiet hours</span><p>Please keep outdoor noise low after 10:00 PM.</p></article><article><span>Wi-Fi</span><p>See the separate Wi-Fi page for the sample network.</p></article></div><p className="guest-disclaimer">Invented stay details for this demo.</p></div>;
  if (["directions", "hours", "parking", "faq", "dining"].includes(id)) {
    const { city, rows: hoursRows } = demoLocationDetails(preset.type);
    const rows: [string, string][] = id === "hours" ? hoursRows : id === "directions" ? [["Location", city], ["Getting here", preset.type === "charter" ? "Meet the crew at the Goa marina before departure · sample." : preset.type === "rental" ? "Arrival instructions come from your host after booking · sample." : "Exact address and directions are shared with your booking · sample."]] : id === "dining" ? [["Breakfast", "7:00–10:30 AM · courtyard dining room · sample"], ["Room service", "Daily until 10:00 PM · sample"]] : id === "parking" ? [["Parking", "Nearby parking · sample detail"], ["Access", "Ask the team about step-free access · sample"]] : [["Do I need an app?", "No. This guest page opens in a browser."], ["Can I ask for help?", "Use Contact details to preview a local request."]];
    return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">{title.toUpperCase()} · SAMPLE</span><h3 className="guest-panel-title">{id === "hours" && preset.type === "charter" ? "Departure details." : "A few handy details."}</h3><div className="guest-guide-list">{rows.map(([heading, detail]) => <article key={heading}><span>{heading}</span><p>{detail}</p></article>)}</div><p className="guest-disclaimer">Sample venue information. Confirm real hours and directions with the business.</p></div>;
  }  return <div className="guest-panel-content"><button className="guest-back-link" onClick={onBack}>← Back</button><span className="guest-label">{title.toUpperCase()}</span><h3 className="guest-panel-title">A little more about {preset.name}.</h3><p className="guest-panel-lead">This sample stays inside the demo. No external service is contacted.</p></div>;
}

export default function GuestProfile(props: Props) {
  const { preset, type, displayName, logoUrl, photoUrl, style, radius, color, state, setState, guestUrl, framed = true, onExit, onActivity } = props;
  const [screen, setScreen] = useState("home");
  const [moreOpen, setMoreOpen] = useState(false);
  const [failImage, setFailImage] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const lastTypeRef = useRef(type);
  const customName = displayName.trim();
  const shownName = customName || preset.name;
  const guestPreset = customName ? { ...preset, name: shownName } : preset;
  const photo = photoUrl || guestPreset.image;
  const initials = shownName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || guestPreset.name.slice(0, 2);
  useEffect(() => {
    if (lastTypeRef.current !== type) {
      lastTypeRef.current = type;
      setScreen("home");
      setMoreOpen(false);
    }
    viewportRef.current?.scrollTo({ top: 0 });
  }, [type, screen]);
  useEffect(() => { setFailImage(false); }, [photo]);
  const open = (id: string) => { setScreen(id); setMoreOpen(false); onActivity?.(); };
  const returnHome = () => { setScreen("home"); setMoreOpen(false); };
  const actionClass = `guest-action guest-style-${style} guest-radius-${radius}`;
  const actionButton = (action: GuestAction, secondary = false) => <button key={`${action.id}-${secondary ? "more" : "main"}`} className={actionClass} style={{ "--guest-accent": color, "--guest-foreground": readableButtonForeground(color) } as React.CSSProperties} onClick={() => open(action.id)}><Glyph name={action.icon}/><span>{action.label.split(preset.name).join(shownName)}</span><b>↗</b></button>;

  return <div className={framed ? "phone-frame" : "guest-fullscreen"}>
    {framed && <><span className="phone-side phone-side-left"/><span className="phone-side phone-side-right"/></>}
    <div className="phone-screen" ref={viewportRef}>
      {!framed && onExit && <div className="guest-exit"><span>GUEST PREVIEW</span><button onClick={onExit}>← Back to editor</button></div>}
      <div className={`guest-content ${screen === "home" ? "guest-home" : "guest-subview"}`} key={`${type}-${screen}`} style={screen === "home" ? { "--guest-cover-photo": `url("${failImage ? guestPreset.image : photo}")`, "--guest-photo-position": guestPreset.focalPoint } as React.CSSProperties : undefined}>
        {screen === "home" ? <>
          <div className="guest-cover" style={{ backgroundImage: photo && !failImage ? `url(${photo})` : undefined, backgroundColor: failImage ? guestPreset.accent : "#242426", backgroundPosition: guestPreset.focalPoint }}>
            <img src={photo} alt="" className="guest-cover-loader" onError={() => setFailImage(true)} />
            <div className="guest-cover-shade"/>
            <div className="guest-brand-top"><span className="guest-preset-mark" style={{ "--preset-accent": guestPreset.accent } as React.CSSProperties}>{logoUrl ? <img src={logoUrl} alt=""/> : customName ? <span className="guest-custom-monogram">{initials}</span> : <Mark preset={guestPreset} name={shownName}/>}</span><span>{guestPreset.category}</span></div>
            <div className="guest-identity"><h1>{shownName}</h1><p>{guestPreset.guestCopy}</p></div>
          </div>
          <div className="guest-action-stack">{guestPreset.actions.map((action) => actionButton(action))}</div>
          <button className="guest-more-toggle" aria-expanded={moreOpen} onClick={() => { setMoreOpen((v) => !v); onActivity?.(); }}>{moreOpen ? "Less" : "More"}<span>{moreOpen ? "−" : "+"}</span></button>
          {moreOpen && <div className="guest-more-list">{guestPreset.more.map((action) => actionButton(action, true))}</div>}
          <div className="guest-powered">Powered by <b>ALGROS</b></div>
        </> : <>
          <header className="guest-subhead"><button onClick={returnHome} aria-label="Back to guest profile">←</button><div><span title={guestPreset.category}>{guestPreset.name}</span><b>{actionNames[screen] || screen}</b></div><span className="guest-sub-mark" style={{ color: guestPreset.accent }}>{initials}</span></header>
          {screen === "menu" ? <MenuView preset={guestPreset} state={state} setState={setState} onBack={returnHome}/> : null}
          {screen === "guide" ? <GuideView preset={guestPreset} onBack={returnHome} onAction={open}/> : null}
          {screen === "review" ? <ReviewView title={guestPreset.name} provider={guestPreset.reviewProvider} onBack={returnHome}/> : null}
          {screen === "rewards" ? <RewardsView state={state} setState={setState} onBack={returnHome} businessName={guestPreset.name}/> : null}
          {screen !== "menu" && screen !== "guide" && screen !== "review" && screen !== "rewards" ? <LocalActionView id={screen} preset={guestPreset} onBack={returnHome} guestUrl={guestUrl}/> : null}
        </>}
      </div>
    </div>
  </div>;
}
