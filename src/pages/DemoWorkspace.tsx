import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import * as QRCode from "qrcode";
import { logo, whatsappUrl } from "../shared";
import GuestProfile from "../components/demo/GuestProfile";
import { demoPresets, demoTypes, type ButtonRadius, type ButtonStyle, type DemoType } from "../demoPresets";
import { buildAlgrosEnquiryDraft, createInitialGuestStates, isButtonRadius, isButtonStyle, isDemoType, nextDemoType, normalizeHexColor, ownerSearchForType, safeGuestUrl, type DemoGuestState } from "../demoUtils";
import "./demoWorkspace.css";

const styleOptions: { value: ButtonStyle; label: string }[] = [
  { value: "glass", label: "Glass" }, { value: "dark", label: "Dark glass" }, { value: "solid", label: "Solid" }, { value: "outline", label: "Outline" }, { value: "brand", label: "Brand colour" },
];
const radiusOptions: { value: ButtonRadius; label: string }[] = [
  { value: "square", label: "Square" }, { value: "slight", label: "Slightly rounded" }, { value: "rounded", label: "Rounded" }, { value: "pill", label: "Pill" },
];
type PerTypeEdit = Partial<{ style: ButtonStyle; radius: ButtonRadius }>;

function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text; area.setAttribute("readonly", ""); area.style.position = "fixed"; area.style.opacity = "0";
  document.body.appendChild(area); area.select();
  const result = document.execCommand("copy"); area.remove(); return result;
}

function Modal({ title, onClose, children, className = "" }: { title: string; onClose: () => void; children: React.ReactNode; className?: string }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onCloseRef.current(); return; }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); previousFocus?.focus(); };
  }, []);
  return <div className="demo-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section ref={dialogRef} className={`demo-modal ${className}`} role="dialog" aria-modal="true" aria-labelledby="demo-modal-title"><header><div><span>ALGROS · LIVE DEMO</span><h2 id="demo-modal-title">{title}</h2></div><button ref={closeRef} className="demo-modal-close" onClick={onClose} aria-label="Close dialog">×</button></header>{children}</section></div>;
}

function WhatsAppComposer({ preset, initialName, onClose }: { preset: (typeof demoPresets)[DemoType]; initialName: string; onClose: () => void }) {
  const suggestions = ["QR + NFC setup", "Google review flow", "Guest page design"];
  const [businessName, setBusinessName] = useState(initialName.trim());
  const [topics, setTopics] = useState<string[]>(["QR + NFC setup", preset.type === "restaurant" || preset.type === "cafe" ? "Guest menu / loyalty" : "Guest page design"]);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const options = [...suggestions, "Guest menu / loyalty"];
  const draft = buildAlgrosEnquiryDraft({ businessType: preset.label, businessName, topics, note });
  const toggleTopic = (topic: string) => {
    setTopics((current) => current.includes(topic) ? current.filter((value) => value !== topic) : [...current, topic]);
    setCopied(false);
  };
  return <Modal title="Start a WhatsApp conversation" onClose={onClose} className="demo-whatsapp-modal">
    <div className="demo-whatsapp-body">
      <div className="demo-whatsapp-intro"><span className="demo-whatsapp-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.4 11.7a8.3 8.3 0 0 1-12.3 7.2L3 20l1.2-4.9a8.3 8.3 0 1 1 16.2-3.4Z"/><path d="M9 8.1c.3-.5.6-.5.9-.1l.8 1.5c.1.3.1.5-.1.7l-.5.6c.5 1 1.4 1.8 2.5 2.3l.6-.7c.2-.2.4-.2.7-.1l1.4.7c.3.2.3.5.2.8-.2.6-.8 1.1-1.5 1.2-1.7.2-4.6-1.5-5.8-3.5-1-1.6-.6-2.8.8-3.4Z"/></svg></span><div><strong>Let’s make this fit your business.</strong><p>We’ll open a message to Algros with a useful starting point. You can review and edit it in WhatsApp before sending.</p></div></div>
      <label className="demo-whatsapp-field">Business name <input value={businessName} maxLength={60} placeholder={preset.name} onChange={(event) => { setBusinessName(event.target.value); setCopied(false); }}/></label>
      <fieldset className="demo-whatsapp-topics"><legend>WHAT WOULD YOU LIKE TO DISCUSS?</legend><div>{options.map((topic) => <button type="button" key={topic} aria-pressed={topics.includes(topic)} className={topics.includes(topic) ? "selected" : ""} onClick={() => toggleTopic(topic)}>{topics.includes(topic) ? "✓ " : "+ "}{topic}</button>)}</div></fieldset>
      <label className="demo-whatsapp-field">Anything else? <textarea value={note} maxLength={240} rows={3} placeholder="For example, what you’d like guests to do after scanning…" onChange={(event) => { setNote(event.target.value); setCopied(false); }}/></label>
      <div className="demo-whatsapp-preview"><span>MESSAGE PREVIEW</span><p>{draft}</p></div>
      <div className="demo-whatsapp-actions"><button type="button" className="demo-whatsapp-copy" onClick={async () => setCopied(await copyText(draft))}>{copied ? "✓ Copied" : "Copy message"}</button><a className="demo-whatsapp-open" href={whatsappUrl(draft)} target="_blank" rel="noreferrer" onClick={onClose}><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.4 11.7a8.3 8.3 0 0 1-12.3 7.2L3 20l1.2-4.9a8.3 8.3 0 1 1 16.2-3.4Z"/><path d="M9 8.1c.3-.5.6-.5.9-.1l.8 1.5c.1.3.1.5-.1.7l-.5.6c.5 1 1.4 1.8 2.5 2.3l.6-.7c.2-.2.4-.2.7-.1l1.4.7c.3.2.3.5.2.8-.2.6-.8 1.1-1.5 1.2-1.7.2-4.6-1.5-5.8-3.5-1-1.6-.6-2.8.8-3.4Z"/></svg></span> Continue in WhatsApp <b>↗</b></a></div>
      <p className="demo-whatsapp-note">WhatsApp won’t send anything until you review the draft and press Send.</p>
    </div>
  </Modal>;
}

function UploadZone({ kind, label, value, error, onFile, onRemove }: { kind: "logo" | "photo"; label: string; value: string | null; error: string; onFile: (file: File) => void; onRemove: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const name = label.replace(/^Add /, "");
  const take = (file?: File) => { if (file) onFile(file); };
  return <div className="demo-upload-wrap">
    <input ref={inputRef} className="demo-file-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { take(event.target.files?.[0]); event.target.value = ""; }} aria-label={value ? `Replace ${name}` : label} aria-invalid={Boolean(error)} aria-describedby={error ? `demo-upload-error-${kind}` : undefined} tabIndex={-1}/>
    <button className={"demo-upload " + (dragging ? "is-dragging " : "") + (value ? "has-image" : "")} type="button" aria-label={value ? `Replace ${name}` : label} aria-invalid={Boolean(error)} aria-describedby={error ? `demo-upload-error-${kind}` : undefined} onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); take(event.dataTransfer.files[0]); }}>
      {value ? <img src={value} alt=""/> : <span className="demo-upload-plus">+</span>}
      <span>{value ? `Replace ${name}` : label}</span>
    </button>
    {value && <button type="button" className="demo-remove-upload" aria-label={`Remove ${name}`} onClick={onRemove}>Remove {name}</button>}
  </div>;
}

function PresetTabs({ type, onSelect }: { type: DemoType; onSelect: (type: DemoType) => void }) {
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => { rowRef.current?.querySelector<HTMLElement>("[aria-selected='true']")?.scrollIntoView({ block: "nearest", inline: "center" }); }, [type]);
  return <div className="demo-tabs" role="tablist" aria-label="Choose a business type" ref={rowRef}>{demoTypes.map((value, index) => <button key={value} role="tab" id={`demo-tab-${value}`} aria-controls="demo-preset-panel" aria-selected={type === value} tabIndex={type === value ? 0 : -1} onClick={() => onSelect(value)} onKeyDown={(event) => { if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return; event.preventDefault(); const next = event.key === "Home" ? demoTypes[0] : event.key === "End" ? demoTypes[demoTypes.length - 1] : nextDemoType(demoTypes[index], event.key === "ArrowRight" ? 1 : -1); onSelect(next); document.getElementById(`demo-tab-${next}`)?.focus(); }}>{demoPresets[value].label}</button>)}</div>;
}

function DemoEditor({ preset, style, radius, color, name, logoUrl, photoUrl, fileError, fileErrorKind, onStyle, onRadius, onColor, onName, onLogoFile, onPhotoFile, onRemoveLogo, onRemovePhoto, onGetYours, onDone }: {
  preset: (typeof demoPresets)[DemoType]; style: ButtonStyle; radius: ButtonRadius; color: string; name: string; logoUrl: string | null; photoUrl: string | null;
  fileError: string; fileErrorKind: "logo" | "photo" | null;
  onStyle: (value: ButtonStyle) => void; onRadius: (value: ButtonRadius) => void; onColor: (value: string) => void; onName: (value: string) => void;
  onLogoFile: (file: File) => void; onPhotoFile: (file: File) => void; onRemoveLogo: () => void; onRemovePhoto: () => void; onGetYours: () => void; onDone: () => void;
}) {
  const [hexInput, setHexInput] = useState(color.slice(1));
  const [hexError, setHexError] = useState("");
  useEffect(() => { setHexInput(color.slice(1)); setHexError(""); }, [color]);
  const changeHex = (value: string) => { const normalized = normalizeHexColor(value); setHexInput(value.replace(/^#/, "").slice(0, 6)); if (normalized) { setHexError(""); onColor(normalized); } else setHexError("Use six hex characters, such as 184B40."); };
  return <section className="demo-editor" aria-label="Customize guest profile">
    <div className="demo-editor-copy"><h1>{preset.description}</h1><span className="demo-try-label">TRY IT</span><p>{preset.hint}</p></div>
    <fieldset className="demo-control-group"><legend>BUTTONS</legend><div className="demo-style-options">{styleOptions.map((option) => <button key={option.value} type="button" className={style === option.value ? "selected" : ""} aria-pressed={style === option.value} onClick={() => onStyle(option.value)}>{option.label}</button>)}</div>{style === "brand" && <div className="demo-brand-control"><label htmlFor="demo-brand-colour">Brand colour</label><input id="demo-brand-colour" type="color" value={color} onChange={(event) => onColor(event.target.value.toUpperCase())} aria-label="Choose button brand colour"/><label className="sr-only" htmlFor="demo-brand-hex">Hex colour</label><span>#</span><input id="demo-brand-hex" className={hexError ? "invalid" : ""} value={hexInput} maxLength={6} onChange={(event) => changeHex(event.target.value)} aria-describedby={hexError ? "demo-hex-error" : undefined}/>{hexError && <small id="demo-hex-error" className="demo-inline-error">{hexError}</small>}</div>}</fieldset>
    <fieldset className="demo-control-group"><legend>CORNERS</legend><div className="demo-radius-options">{radiusOptions.map((option) => <button key={option.value} type="button" aria-pressed={radius === option.value} className={`demo-radius-chip demo-radius-${option.value} ${radius === option.value ? "selected" : ""}`} onClick={() => onRadius(option.value)}><span/> {option.label}</button>)}</div></fieldset>
    <fieldset className="demo-control-group demo-make-yours"><legend>MAKE IT YOURS</legend><div className="demo-upload-row"><UploadZone kind="logo" label="Add logo" value={logoUrl} error={fileErrorKind === "logo" ? fileError : ""} onFile={onLogoFile} onRemove={onRemoveLogo}/><UploadZone kind="photo" label="Add background photo" value={photoUrl} error={fileErrorKind === "photo" ? fileError : ""} onFile={onPhotoFile} onRemove={onRemovePhoto}/></div>{fileError && <p id={`demo-upload-error-${fileErrorKind}`} className="demo-inline-error demo-upload-error-row" role="alert">{fileError}</p>}<label className="demo-name-label" htmlFor="demo-business-name">Business name</label><input id="demo-business-name" className="demo-name-input" maxLength={60} value={name} onChange={(event) => onName(event.target.value)} placeholder={preset.name}/><div className="demo-editor-foot"><span>Your photos stay on this device.</span><span>{name.length}/60</span></div></fieldset>
    <button className="demo-enquiry" type="button" onClick={onGetYours}>Get this for my business <span>→</span></button>
    <p className="demo-mobile-note">Your edits are a local preview. They are not uploaded or saved.</p>
    <button className="demo-done" onClick={onDone}>Done</button>
  </section>;
}

export default function DemoWorkspace() {
  const [search, setSearch] = useSearchParams();
  const requestedType = search.get("type");
  const type: DemoType = isDemoType(requestedType) ? requestedType : "restaurant";
  const preset = demoPresets[type];
  const guestMode = search.get("view") === "guest";
  const presenter = guestMode && search.get("presenter") === "1";
  const [displayName, setDisplayName] = useState("");
  const [customLogo, setCustomLogo] = useState<string | null>(null);
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const urls = useRef<{ logo: string | null; photo: string | null }>({ logo: null, photo: null });
  const [edits, setEdits] = useState<Partial<Record<DemoType, PerTypeEdit>>>({});
  const [colors, setColors] = useState<Record<DemoType, string>>(() => Object.fromEntries(demoTypes.map((value) => [value, demoPresets[value].accent])) as Record<DemoType, string>);
  const [guestStates, setGuestStates] = useState<Record<DemoType, DemoGuestState>>(createInitialGuestStates);
  const [activity, setActivity] = useState(0);
  const [customiseOpen, setCustomiseOpen] = useState(false);
  const customiseButtonRef = useRef<HTMLButtonElement>(null);
  const editorSheetRef = useRef<HTMLDivElement>(null);
  const wasCustomising = useRef(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [toast, setToast] = useState("");
  const [fileError, setFileError] = useState("");
  const [fileErrorKind, setFileErrorKind] = useState<"logo" | "photo" | null>(null);
  const [resetVersion, setResetVersion] = useState(0);
  useEffect(() => {
    if (!customiseOpen) {
      if (wasCustomising.current) { wasCustomising.current = false; customiseButtonRef.current?.focus(); }
      return;
    }
    wasCustomising.current = true;
    const sheet = editorSheetRef.current;
    const focusable = () => [...(sheet?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href],textarea:not([disabled])') || [])];
    focusable()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setCustomiseOpen(false); return; }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [customiseOpen]);
  const desktopStyle = edits[type]?.style || preset.defaultStyle;
  const desktopRadius = edits[type]?.radius || preset.defaultRadius;
  const color = colors[type] || preset.accent;
  const urlStyle = isButtonStyle(search.get("style")) ? search.get("style") as ButtonStyle : preset.defaultStyle;
  const urlRadius = isButtonRadius(search.get("radius")) ? search.get("radius") as ButtonRadius : preset.defaultRadius;
  const urlColor = normalizeHexColor(search.get("color")) || preset.accent;
  const currentStyle = guestMode ? urlStyle : desktopStyle;
  const currentRadius = guestMode ? urlRadius : desktopRadius;
  const currentColor = guestMode ? urlColor : color;
  const guestUrl = useMemo(() => safeGuestUrl(window.location.origin, window.location.pathname, type, desktopStyle, desktopRadius, color), [type, desktopStyle, desktopRadius, color]);
  const ownerUrl = useMemo(() => `${window.location.origin}${window.location.pathname}?type=${type}`, [type]);

  const updateQuery = useCallback((updates: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(search);
    Object.entries(updates).forEach(([key, value]) => value === null ? next.delete(key) : next.set(key, value));
    setSearch(next, { replace });
  }, [search, setSearch]);
  const selectType = (nextType: DemoType) => { setSearch(ownerSearchForType(search, nextType)); setCustomiseOpen(false); setFileError(""); setFileErrorKind(null); };
  const setStyle = (value: ButtonStyle) => setEdits((old) => ({ ...old, [type]: { ...old[type], style: value } }));
  const setRadius = (value: ButtonRadius) => setEdits((old) => ({ ...old, [type]: { ...old[type], radius: value } }));
  const showToast = (text: string) => { setToast(text); window.setTimeout(() => setToast(""), 2200); };
  const saveFile = async (file: File, kind: "logo" | "photo") => {
    setFileError("");
    setFileErrorKind(kind);
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) { setFileError("Choose a PNG, JPEG or WebP image."); return; }
    if (file.size > 5 * 1024 * 1024) { setFileError("That image is over 5 MB. Choose a smaller file."); return; }
    const nextUrl = URL.createObjectURL(file);
    const decoded = await new Promise<boolean>((resolve) => { const image = new Image(); image.onload = () => resolve(true); image.onerror = () => resolve(false); image.src = nextUrl; });
    if (!decoded) { URL.revokeObjectURL(nextUrl); setFileError("This image could not be opened. Try another file."); return; }
    if (urls.current[kind]) URL.revokeObjectURL(urls.current[kind]!);
    urls.current[kind] = nextUrl;
    if (kind === "logo") setCustomLogo(nextUrl); else setCustomPhoto(nextUrl);
    setFileErrorKind(null);
  };
  const removeFile = (kind: "logo" | "photo") => {
    if (fileErrorKind === kind) { setFileError(""); setFileErrorKind(null); }
    if (urls.current[kind]) URL.revokeObjectURL(urls.current[kind]!);
    urls.current[kind] = null;
    if (kind === "logo") setCustomLogo(null); else setCustomPhoto(null);
  };
  useEffect(() => () => { if (urls.current.logo) URL.revokeObjectURL(urls.current.logo); if (urls.current.photo) URL.revokeObjectURL(urls.current.photo); }, []);
  useEffect(() => {
    if (guestMode) return;
    const rest = demoTypes.filter((value) => value !== type).map((value) => demoPresets[value].image);
    let idle: number | undefined;
    let fallback: number | undefined;
    const preload = () => rest.forEach((src) => { const img = new Image(); img.src = src; });
    const idleWindow = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (handle: number) => void };
    if (typeof idleWindow.requestIdleCallback === "function") idle = idleWindow.requestIdleCallback(preload, { timeout: 1500 });
    else fallback = window.setTimeout(preload, 800);
    return () => { if (idle !== undefined) idleWindow.cancelIdleCallback?.(idle); if (fallback !== undefined) clearTimeout(fallback); };
  }, [guestMode, type]);
  useEffect(() => { if (!qrOpen) return; let alive = true; QRCode.toDataURL(guestUrl, { errorCorrectionLevel: "H", margin: 3, width: 240, color: { dark: "#101014", light: "#FFFFFF" } }).then((data) => { if (alive) setQrImage(data); }).catch(() => { if (alive) setQrImage(""); }); return () => { alive = false; }; }, [qrOpen, guestUrl]);
  const changeGuestState = (next: DemoGuestState | ((previous: DemoGuestState) => DemoGuestState)) => setGuestStates((old) => ({ ...old, [type]: typeof next === "function" ? next(old[type]) : next }));
  const openGuest = () => updateQuery({ type, view: "guest", presenter: "1", style: desktopStyle, radius: desktopRadius, color: color.slice(1) });
  const exitGuest = () => { if (presenter) window.history.back(); };
  const reset = () => {
    removeFile("logo"); removeFile("photo");
    setDisplayName(""); setEdits({});
    setColors(Object.fromEntries(demoTypes.map((value) => [value, demoPresets[value].accent])) as Record<DemoType, string>);
    setGuestStates(createInitialGuestStates());
    setActivity(0); setCustomiseOpen(false); setFileError(""); setFileErrorKind(null);
    setResetVersion((version) => version + 1);
    showToast("Demo reset to the selected example");
  };
  const copyLink = async (value: string, label: string) => showToast(await copyText(value) ? label : "Copy is unavailable in this browser");
  const getYours = () => setActivity((old) => old + 1);
  const openWhatsApp = () => { getYours(); setWhatsAppOpen(true); };

  if (guestMode) return <main className="demo-root demo-guest-only"><GuestProfile preset={preset} type={type} displayName={presenter ? displayName : ""} logoUrl={presenter ? customLogo : null} photoUrl={presenter ? customPhoto : null} style={currentStyle} radius={currentRadius} color={currentColor} state={guestStates[type]} setState={changeGuestState} guestUrl={safeGuestUrl(window.location.origin, window.location.pathname, type, currentStyle, currentRadius, currentColor)} framed={false} onExit={presenter ? exitGuest : undefined} onActivity={() => setActivity((old) => old + 1)}/></main>;

  const editorProps = { preset, style: desktopStyle, radius: desktopRadius, color, name: displayName, logoUrl: customLogo, photoUrl: customPhoto, fileError, fileErrorKind, onStyle: setStyle, onRadius: setRadius, onColor: (value: string) => setColors((old) => ({ ...old, [type]: value })), onName: setDisplayName, onLogoFile: (file: File) => { void saveFile(file, "logo"); }, onPhotoFile: (file: File) => { void saveFile(file, "photo"); }, onRemoveLogo: () => removeFile("logo"), onRemovePhoto: () => removeFile("photo"), onGetYours: openWhatsApp, onDone: () => setCustomiseOpen(false) };
  const editor = <DemoEditor {...editorProps}/>;
  return <main className="demo-root">
    <header className="demo-header"><div className="demo-header-inner"><a className="demo-algros" href="/" aria-label="Algros home"><img src={logo} alt="Algros symbol"/><span>ALGROS</span></a><span className="demo-live-label"><i/> Live demo</span><button className="demo-get-yours" type="button" onClick={openWhatsApp}>WhatsApp Algros <b>↗</b></button></div></header>
    <section className="demo-workspace" id="demo-preset-panel" role="tabpanel" aria-labelledby={`demo-tab-${type}`}>
      <div className="demo-workspace-top"><PresetTabs type={type} onSelect={selectType}/><div className="demo-owner-actions"><button onClick={() => setQrOpen(true)}>Show QR</button><button onClick={openGuest}>Guest view <span>↗</span></button><button className="demo-reset" onClick={reset}>Reset demo</button><button onClick={() => void copyLink(ownerUrl, "Owner link copied")}>Copy owner link</button></div></div>
      <div className="demo-layout"><div className={`demo-editor-wrap ${customiseOpen ? "mobile-open" : ""}`} onMouseDown={(event) => { if (event.target === event.currentTarget) setCustomiseOpen(false); }}><div ref={editorSheetRef} className="demo-mobile-sheet" role={customiseOpen ? "dialog" : undefined} aria-modal={customiseOpen || undefined} aria-label="Customize guest page">{editor}</div></div><section className="demo-preview" aria-label={`${preset.label} guest page preview`}><div className="demo-preview-top"><span>LIVE GUEST PAGE</span><span className="demo-preview-dot"/> <span>Updates as you edit</span></div><GuestProfile key={resetVersion} preset={preset} type={type} displayName={displayName} logoUrl={customLogo} photoUrl={customPhoto} style={desktopStyle} radius={desktopRadius} color={color} state={guestStates[type]} setState={changeGuestState} guestUrl={guestUrl} framed onActivity={() => setActivity((old) => old + 1)}/><div className="demo-preview-hint">Try any button <span>·</span> {preset.hint}</div><div className="demo-preview-actions"><button onClick={openGuest}>Guest view <span>↗</span></button><button onClick={() => setQrOpen(true)}>Show QR <span>⌗</span></button></div></section></div>
    </section>
    {toast && <div className="demo-toast" role="status">{toast}</div>}
    {qrOpen && <Modal title="Try this sample on your phone" onClose={() => setQrOpen(false)} className="demo-qr-modal"><div className="demo-qr-layout"><div className="demo-qr-code">{qrImage ? <img src={qrImage} alt="QR code for the guest sample"/> : <span>Preparing QR…</span>}</div><div className="demo-qr-details"><span className="demo-qr-type">{preset.label} · {preset.name}</span><p>The QR shares this example and its styling. Your name and photos stay on this device.</p><button className="demo-qr-copy" onClick={() => void copyLink(guestUrl, "Guest link copied")}>Copy guest link</button><a className="demo-qr-open" href={guestUrl} target="_blank" rel="noreferrer">Open sample ↗</a></div></div><p className="demo-qr-foot">Sample guest page only. It does not program or write to NFC tags.</p></Modal>}
    {whatsAppOpen && <WhatsAppComposer preset={preset} initialName={displayName} onClose={() => setWhatsAppOpen(false)}/>}
    <button ref={customiseButtonRef} className="demo-mobile-customise" onClick={() => setCustomiseOpen(true)}>Customise this page <span>⌃</span></button>
  </main>;
}
