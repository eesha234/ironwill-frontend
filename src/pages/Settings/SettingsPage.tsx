/**
 * SettingsPage — IronWill Admin Settings
 * ────────────────────────────────────────────────────────────────────
 * Seven sections, all wired to GymSettingsContext which persists to
 * localStorage and propagates live to Homepage, Footer, ContactSection,
 * TimingsSection, Dashboard Header, Payments, and Receipts.
 *
 * Backend-ready: the GymSettings shape mirrors a MongoDB document.
 * When the API is live, swap context persistence for API calls.
 */

import { useState, useRef, type ChangeEvent } from "react";
import {
  Building2, Clock, Share2, CreditCard, Cpu,
  Settings2, Eye, Save, RotateCcw, X, ChevronDown,
  Wifi, WifiOff, RefreshCw, Zap, AlertTriangle, CheckCircle2,
  Info, Upload, MapPin, Phone, Mail, Globe, ExternalLink,
  Sun, Moon,
} from "lucide-react";
import {
  useGymSettings,
  type GymProfile,
  type GymTimings,
  type SocialLinks,
  type PaymentDetails,
  type BiometricConfig,
  type SystemSettings,
  type DeviceBrand,
  type DeviceLocation,
  type ConnectionStatus,
  timingRange,
  DEFAULT_SETTINGS,
} from "@context/GymSettingsContext";

/* ══════════════════════════════════════════════════════════════════════
   SHARED UI ATOMS
══════════════════════════════════════════════════════════════════════ */

const fieldCls =
  "w-full bg-ink border border-line rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-white/25 " +
  "focus:outline-none focus:border-accent/50 transition-colors font-body appearance-none";
const labelCls =
  "block text-xs font-medium text-white/50 font-body mb-1.5 uppercase tracking-wide";

function Field({
  label, hint, children,
}: {
  label: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-white/30 font-body">{hint}</p>}
    </div>
  );
}

function SelectWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
    </div>
  );
}

function SectionCard({
  id, title, icon, children,
}: {
  id: string; title: string; icon: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div id={id} className="bg-card rounded-xl border border-line overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-line">
        <span className="text-accent">{icon}</span>
        <h2 className="text-sm font-semibold text-white font-body">{title}</h2>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function Divider() {
  return <div className="border-t border-line" />;
}

/** File → base64 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(new Error("Read failed"));
    r.readAsDataURL(file);
  });
}

/** Small image upload button */
function ImageUpload({
  value, label, onChange,
}: {
  value: string; label: string; onChange: (url: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  async function handle(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await fileToBase64(file);
    onChange(b64);
  }
  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img src={value} alt={label} className="w-14 h-14 rounded-lg object-cover border border-line shrink-0" />
      ) : (
        <div className="w-14 h-14 rounded-lg border border-line bg-ink flex items-center justify-center text-white/20 shrink-0">
          <Upload size={18} />
        </div>
      )}
      <div>
        <button
          onClick={() => ref.current?.click()}
          className="text-xs font-body text-accent hover:text-accent/80 transition-colors"
        >
          {value ? "Change" : "Upload"} {label}
        </button>
        {value && (
          <button
            onClick={() => onChange("")}
            className="ml-3 text-xs font-body text-white/30 hover:text-red-400 transition-colors"
          >
            Remove
          </button>
        )}
        <p className="text-[10px] text-white/25 font-body mt-0.5">JPG, PNG – max 2 MB</p>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handle} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION TABS
══════════════════════════════════════════════════════════════════════ */

const TABS = [
  { id: "profile",   label: "Gym Profile",   icon: <Building2 size={14} /> },
  { id: "timings",   label: "Timings",        icon: <Clock size={14} />     },
  { id: "social",    label: "Social Links",   icon: <Share2 size={14} />    },
  { id: "payment",   label: "Payments",       icon: <CreditCard size={14} />},
  { id: "biometric", label: "Biometric",      icon: <Cpu size={14} />       },
  { id: "system",    label: "System",         icon: <Settings2 size={14} /> },
  { id: "preview",   label: "Live Preview",   icon: <Eye size={14} />       },
] as const;
type TabId = (typeof TABS)[number]["id"];

/* ══════════════════════════════════════════════════════════════════════
   SECTION 1 — GYM PROFILE
══════════════════════════════════════════════════════════════════════ */

function ProfileSection({
  draft, onChange,
}: {
  draft: GymProfile;
  onChange: (p: Partial<GymProfile>) => void;
}) {
  const f = (key: keyof GymProfile) => (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ [key]: e.target.value });

  return (
    <SectionCard id="profile" title="Gym Profile" icon={<Building2 size={15} />}>
      {/* Logo + Cover */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Gym Logo">
          <ImageUpload value={draft.gymLogoUrl} label="Logo" onChange={url => onChange({ gymLogoUrl: url })} />
        </Field>
        <Field label="Cover Image">
          <ImageUpload value={draft.gymCoverUrl} label="Cover" onChange={url => onChange({ gymCoverUrl: url })} />
        </Field>
      </div>

      <Divider />

      {/* Basic info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Gym Name *">
          <input className={fieldCls} placeholder="IronWill Fitness Club" value={draft.gymName} onChange={f("gymName")} />
        </Field>
        <Field label="Owner Name">
          <input className={fieldCls} placeholder="Full name" value={draft.ownerName} onChange={f("ownerName")} />
        </Field>
      </div>

      {/* Contacts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Primary Contact *">
          <input className={fieldCls} placeholder="+91 98765 43210" value={draft.primaryPhone} onChange={f("primaryPhone")} />
        </Field>
        <Field label="Secondary Contact">
          <input className={fieldCls} placeholder="+91 98765 43211" value={draft.secondaryPhone} onChange={f("secondaryPhone")} />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="WhatsApp Number">
          <input className={fieldCls} placeholder="+91 98765 43210" value={draft.whatsappNumber} onChange={f("whatsappNumber")} />
        </Field>
        <Field label="Email Address *">
          <input className={fieldCls} type="email" placeholder="hello@gym.in" value={draft.email} onChange={f("email")} />
        </Field>
      </div>

      <Field label="Complete Address">
        <input className={fieldCls} placeholder="Plot 14, MG Road, Seoni, Madhya Pradesh 480661" value={draft.address} onChange={f("address")} />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Google Maps Embed URL" hint="Paste the iframe src URL from Google Maps → Share → Embed">
          <input className={fieldCls} placeholder="https://maps.google.com/..." value={draft.googleMapsUrl} onChange={f("googleMapsUrl")} />
        </Field>
        <Field label="GST Number" hint="Optional — appears on payment receipts">
          <input className={fieldCls} placeholder="27XXXXX1234X1ZX" value={draft.gstNumber} onChange={f("gstNumber")} />
        </Field>
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION 2 — GYM TIMINGS
══════════════════════════════════════════════════════════════════════ */

function TimingsSection({
  draft, onChange,
}: {
  draft: GymTimings;
  onChange: (p: Partial<GymTimings>) => void;
}) {
  const f = (key: keyof GymTimings) => (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ [key]: e.target.value });

  return (
    <SectionCard id="timings" title="Gym Timings" icon={<Clock size={15} />}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Morning Open">
          <input className={fieldCls} type="time" value={draft.morningStart} onChange={f("morningStart")} />
        </Field>
        <Field label="Morning Close">
          <input className={fieldCls} type="time" value={draft.morningEnd} onChange={f("morningEnd")} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Evening Open">
          <input className={fieldCls} type="time" value={draft.eveningStart} onChange={f("eveningStart")} />
        </Field>
        <Field label="Evening Close">
          <input className={fieldCls} type="time" value={draft.eveningEnd} onChange={f("eveningEnd")} />
        </Field>
      </div>

      {/* Live timing preview */}
      <div className="flex flex-col sm:flex-row gap-3 bg-ink rounded-lg border border-line p-3.5">
        <div className="flex items-center gap-2.5 flex-1">
          <Sun size={14} className="text-accent shrink-0" />
          <div>
            <p className="text-[10px] text-white/40 font-body uppercase tracking-wide">Morning</p>
            <p className="text-sm font-semibold text-white font-body">
              {timingRange(draft.morningStart, draft.morningEnd)}
            </p>
          </div>
        </div>
        <div className="w-px bg-line hidden sm:block" />
        <div className="flex items-center gap-2.5 flex-1">
          <Moon size={14} className="text-accent shrink-0" />
          <div>
            <p className="text-[10px] text-white/40 font-body uppercase tracking-wide">Evening</p>
            <p className="text-sm font-semibold text-white font-body">
              {timingRange(draft.eveningStart, draft.eveningEnd)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Weekly Off Day">
          <input className={fieldCls} placeholder="Sunday" value={draft.weeklyOff} onChange={f("weeklyOff")} />
        </Field>
        <Field label="Holiday Notes">
          <input className={fieldCls} placeholder="Gym closed on national holidays" value={draft.holidayNotes} onChange={f("holidayNotes")} />
        </Field>
      </div>

      <div className="flex items-start gap-2 text-xs text-white/35 font-body">
        <Info size={11} className="shrink-0 mt-0.5 text-accent/50" />
        These timings automatically appear on the Homepage, Footer, Contact Section, and Member Dashboard.
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION 3 — SOCIAL LINKS
══════════════════════════════════════════════════════════════════════ */

function SocialSection({
  draft, onChange,
}: {
  draft: SocialLinks;
  onChange: (p: Partial<SocialLinks>) => void;
}) {
  const f = (key: keyof SocialLinks) => (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ [key]: e.target.value });

  const links: { key: keyof SocialLinks; label: string; placeholder: string; icon: React.ReactNode }[] = [
    { key: "instagram", label: "Instagram",   placeholder: "https://instagram.com/yourpage", icon: <Globe size={13} /> },
    { key: "facebook",  label: "Facebook",    placeholder: "https://facebook.com/yourpage",  icon: <Globe size={13} /> },
    { key: "youtube",   label: "YouTube",     placeholder: "https://youtube.com/@yourchannel", icon: <Globe size={13} /> },
    { key: "website",   label: "Website",     placeholder: "https://ironwillfitness.in",     icon: <Globe size={13} /> },
    { key: "googleMaps",label: "Google Maps", placeholder: "https://maps.google.com/...",    icon: <MapPin size={13} /> },
  ];

  return (
    <SectionCard id="social" title="Social Links" icon={<Share2 size={15} />}>
      <div className="space-y-3">
        {links.map(({ key, label, placeholder, icon }) => (
          <div key={key} className="flex items-center gap-3">
            <Field label={label}>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">{icon}</span>
                <input
                  className={`${fieldCls} pl-8 pr-10`}
                  placeholder={placeholder}
                  value={draft[key]}
                  onChange={f(key)}
                />
                {draft[key] && (
                  <a
                    href={draft[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-accent/60 hover:text-accent transition-colors"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </Field>
          </div>
        ))}
      </div>
      <div className="flex items-start gap-2 text-xs text-white/35 font-body">
        <Info size={11} className="shrink-0 mt-0.5 text-accent/50" />
        Click the arrow icon to open saved links in a new tab.
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION 4 — PAYMENT DETAILS
══════════════════════════════════════════════════════════════════════ */

function PaymentSection({
  draft, onChange,
}: {
  draft: PaymentDetails;
  onChange: (p: Partial<PaymentDetails>) => void;
}) {
  const f = (key: keyof PaymentDetails) => (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ [key]: e.target.value });

  return (
    <SectionCard id="payment" title="Payment Details" icon={<CreditCard size={15} />}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="UPI ID" hint="Will appear on payment receipts">
          <input className={fieldCls} placeholder="gymname@upi" value={draft.upiId} onChange={f("upiId")} />
        </Field>
        <Field label="UPI QR Code">
          <ImageUpload value={draft.upiQrUrl} label="QR Code" onChange={url => onChange({ upiQrUrl: url })} />
        </Field>
      </div>

      <Divider />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Bank Name">
          <input className={fieldCls} placeholder="State Bank of India" value={draft.bankName} onChange={f("bankName")} />
        </Field>
        <Field label="Account Holder Name">
          <input className={fieldCls} placeholder="IronWill Fitness Club" value={draft.accountHolder} onChange={f("accountHolder")} />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Account Number">
          <input className={fieldCls} placeholder="XXXX XXXX XXXX" value={draft.accountNumber} onChange={f("accountNumber")} />
        </Field>
        <Field label="IFSC Code">
          <input className={fieldCls} placeholder="SBIN0001234" value={draft.ifscCode} onChange={f("ifscCode")} />
        </Field>
      </div>

      <div className="flex items-start gap-2 text-xs text-white/35 font-body">
        <Info size={11} className="shrink-0 mt-0.5 text-accent/50" />
        These details will be used in payment receipts and invoices when backend integration is complete.
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION 5 — BIOMETRIC SETTINGS
══════════════════════════════════════════════════════════════════════ */

function BiometricSection({
  draft, onChange,
}: {
  draft: BiometricConfig;
  onChange: (p: Partial<BiometricConfig>) => void;
}) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<null | "ok" | "fail">(null);

  const f = (key: keyof BiometricConfig) => (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ [key]: e.target.value as never });

  function handleTest() {
    setTesting(true);
    setTestResult(null);
    setTimeout(() => { setTesting(false); setTestResult("fail"); }, 1800);
  }

  const isFormFilled = draft.deviceName.trim() !== "" && draft.deviceIP.trim() !== "" && draft.devicePort.trim() !== "";

  return (
    <SectionCard id="biometric" title="Biometric Device" icon={<Cpu size={15} />}>

      {/* Info banner */}
      <div className="flex gap-3 bg-accent/5 border border-accent/20 rounded-xl p-3.5">
        <Info size={14} className="text-accent shrink-0 mt-0.5" />
        <p className="text-xs text-white/50 font-body leading-relaxed">
          <span className="text-accent font-semibold">Integration Pending —</span>{" "}
          Biometric integration will be activated after backend integration is completed.
          No device communication occurs at this stage.
        </p>
      </div>

      {/* Status row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: "Device Status", value: draft.connectionStatus, accent: draft.connectionStatus === "Connected" ? "text-secondary" : "text-white/30" },
          { label: "Last Sync",     value: "Never",                accent: "text-white/30" },
          { label: "Firmware",      value: "— (Pending)",          accent: "text-white/25" },
        ].map(s => (
          <div key={s.label} className="bg-ink rounded-lg border border-line p-3 flex flex-col gap-0.5">
            <p className="text-[10px] text-white/35 font-body uppercase tracking-wider">{s.label}</p>
            <p className={`text-sm font-semibold font-body ${s.accent}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <Divider />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Device Name *">
          <input className={fieldCls} placeholder="Main Entrance Scanner" value={draft.deviceName} onChange={f("deviceName")} />
        </Field>
        <Field label="Device Brand">
          <SelectWrap>
            <select className={fieldCls}
              value={draft.deviceBrand}
              onChange={e => onChange({ deviceBrand: e.target.value as DeviceBrand })}>
              {(["eSSL", "Realtime", "Others"] as DeviceBrand[]).map(b => <option key={b}>{b}</option>)}
            </select>
          </SelectWrap>
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Device Model">
          <input className={fieldCls} placeholder="eSSL X990" value={draft.deviceModel} onChange={f("deviceModel")} />
        </Field>
        <Field label="Serial Number">
          <input className={fieldCls} placeholder="SN-2024-XXXXX" value={draft.deviceSerial} onChange={f("deviceSerial")} />
        </Field>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="col-span-2 sm:col-span-2">
          <Field label="Device IP Address *">
            <input className={fieldCls} placeholder="192.168.1.100" value={draft.deviceIP} onChange={f("deviceIP")} />
          </Field>
        </div>
        <Field label="Port *">
          <input className={fieldCls} placeholder="4370" value={draft.devicePort} onChange={f("devicePort")} />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Device Location">
          <SelectWrap>
            <select className={fieldCls}
              value={draft.deviceLocation}
              onChange={e => onChange({ deviceLocation: e.target.value as DeviceLocation })}>
              {(["Reception", "Entrance"] as DeviceLocation[]).map(l => <option key={l}>{l}</option>)}
            </select>
          </SelectWrap>
        </Field>
        <Field label="Connection Status">
          <SelectWrap>
            <select className={fieldCls}
              value={draft.connectionStatus}
              onChange={e => onChange({ connectionStatus: e.target.value as ConnectionStatus })}>
              {(["Connected", "Disconnected"] as ConnectionStatus[]).map(s => <option key={s}>{s}</option>)}
            </select>
          </SelectWrap>
        </Field>
      </div>

      {/* Test result */}
      {testResult && (
        <div className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-body
          ${testResult === "ok"
            ? "bg-secondary/5 border-secondary/20 text-secondary"
            : "bg-red-400/5 border-red-400/20 text-red-400"}`}>
          {testResult === "ok" ? <CheckCircle2 size={13} /> : <WifiOff size={13} />}
          {testResult === "ok"
            ? "Connection successful! Device responded correctly."
            : "Connection failed. Verify IP, port, and that the device is powered on."}
        </div>
      )}

      {/* Buttons */}
      <div className="flex flex-wrap gap-3 pt-1">
        <button
          onClick={handleTest}
          disabled={!isFormFilled || testing}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium font-body
            bg-accent/10 text-accent border border-accent/25 hover:bg-accent/15
            disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <Wifi size={13} className={testing ? "animate-pulse" : ""} />
          {testing ? "Testing…" : "Test Connection"}
        </button>

        <div className="relative group">
          <button disabled
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium font-body
              bg-white/3 text-white/20 border border-white/6 cursor-not-allowed">
            <RefreshCw size={13} />
            Sync Device
          </button>
          <div className="absolute bottom-full left-0 mb-2 w-52 bg-ink-raised border border-line rounded-lg px-3 py-2
            text-xs text-white/50 font-body opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-glass">
            <Zap size={10} className="inline mr-1 text-accent/50" />
            Available after backend integration is completed.
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION 6 — SYSTEM SETTINGS
══════════════════════════════════════════════════════════════════════ */

function SystemSection({
  draft, onChange,
}: {
  draft: SystemSettings;
  onChange: (p: Partial<SystemSettings>) => void;
}) {
  const sel = (key: keyof SystemSettings) => (e: ChangeEvent<HTMLSelectElement>) =>
    onChange({ [key]: e.target.value as never });

  return (
    <SectionCard id="system" title="System Settings" icon={<Settings2 size={15} />}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Currency">
          <SelectWrap>
            <select className={fieldCls} value={draft.currency} onChange={sel("currency")}>
              <option value="INR">₹ INR — Indian Rupee</option>
              <option value="USD">$ USD — US Dollar</option>
              <option value="EUR">€ EUR — Euro</option>
            </select>
          </SelectWrap>
        </Field>
        <Field label="Timezone">
          <SelectWrap>
            <select className={fieldCls} value={draft.timezone} onChange={sel("timezone")}>
              <option value="Asia/Kolkata">Asia/Kolkata (IST, UTC+5:30)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST, UTC+4)</option>
              <option value="UTC">UTC</option>
            </select>
          </SelectWrap>
        </Field>
        <Field label="Date Format">
          <SelectWrap>
            <select className={fieldCls} value={draft.dateFormat} onChange={sel("dateFormat")}>
              <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 28/06/2026)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 06/28/2026)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-06-28)</option>
            </select>
          </SelectWrap>
        </Field>
        <Field label="Language">
          <SelectWrap>
            <select className={fieldCls} value={draft.language} onChange={sel("language")}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="mr">Marathi</option>
            </select>
          </SelectWrap>
        </Field>
        <Field label="Theme">
          <SelectWrap>
            <select className={fieldCls} value={draft.theme} onChange={sel("theme")}>
              <option value="dark">Dark (IronWill Default)</option>
            </select>
          </SelectWrap>
        </Field>
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   SECTION 7 — LIVE PREVIEW
══════════════════════════════════════════════════════════════════════ */

function LivePreview({ settings }: { settings: ReturnType<typeof useGymSettings>["settings"] }) {
  const { profile, timings, social } = settings;
  const morningTime = timingRange(timings.morningStart, timings.morningEnd);
  const eveningTime = timingRange(timings.eveningStart, timings.eveningEnd);

  return (
    <SectionCard id="preview" title="Live Preview" icon={<Eye size={15} />}>
      <p className="text-xs text-white/40 font-body -mt-2">
        This card reflects exactly what will appear on the Homepage, Footer, and Contact section.
      </p>

      <div className="bg-ink rounded-xl border border-line overflow-hidden">
        {/* Cover image */}
        {profile.gymCoverUrl ? (
          <img src={profile.gymCoverUrl} alt="Cover" className="w-full h-24 object-cover" />
        ) : (
          <div className="w-full h-24 bg-gradient-to-r from-accent/10 to-secondary/10 flex items-center justify-center">
            <span className="text-xs text-white/20 font-body">Cover image not set</span>
          </div>
        )}

        <div className="p-5 space-y-4">
          {/* Logo + Name */}
          <div className="flex items-center gap-3">
            {profile.gymLogoUrl ? (
              <img src={profile.gymLogoUrl} alt="Logo" className="w-10 h-10 rounded-lg object-cover border border-line" />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
                <Building2 size={16} className="text-accent" />
              </div>
            )}
            <div>
              <h3 className="text-base font-bold text-white font-body">{profile.gymName || "Gym Name"}</h3>
              {profile.ownerName && <p className="text-xs text-white/40 font-body">Owner: {profile.ownerName}</p>}
            </div>
          </div>

          {/* Contact info */}
          <div className="space-y-2">
            {profile.primaryPhone && (
              <div className="flex items-center gap-2 text-sm text-white/70 font-body">
                <Phone size={12} className="text-accent shrink-0" /> {profile.primaryPhone}
              </div>
            )}
            {profile.secondaryPhone && (
              <div className="flex items-center gap-2 text-sm text-white/50 font-body">
                <Phone size={12} className="text-white/30 shrink-0" /> {profile.secondaryPhone}
              </div>
            )}
            {profile.email && (
              <div className="flex items-center gap-2 text-sm text-white/70 font-body">
                <Mail size={12} className="text-accent shrink-0" /> {profile.email}
              </div>
            )}
            {profile.address && (
              <div className="flex items-start gap-2 text-sm text-white/70 font-body">
                <MapPin size={12} className="text-accent shrink-0 mt-0.5" /> {profile.address}
              </div>
            )}
          </div>

          {/* Timings */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 bg-ink-raised rounded-lg border border-line px-3 py-2">
              <Sun size={12} className="text-accent shrink-0" />
              <div>
                <p className="text-[9px] text-white/35 font-body uppercase tracking-wide">Morning</p>
                <p className="text-xs font-semibold text-white font-body">{morningTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-ink-raised rounded-lg border border-line px-3 py-2">
              <Moon size={12} className="text-accent shrink-0" />
              <div>
                <p className="text-[9px] text-white/35 font-body uppercase tracking-wide">Evening</p>
                <p className="text-xs font-semibold text-white font-body">{eveningTime}</p>
              </div>
            </div>
          </div>

          {/* Maps button */}
          {(profile.googleMapsUrl || social.googleMaps) && (
            <a
              href={profile.googleMapsUrl || social.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-lg border border-accent/25
                bg-accent/10 text-accent text-xs font-medium font-body py-2.5 hover:bg-accent/15 transition-colors">
              <MapPin size={12} /> Open in Google Maps
            </a>
          )}

          {/* Weekly off */}
          {timings.weeklyOff && (
            <p className="text-xs text-white/35 font-body text-center">Weekly off: {timings.weeklyOff}</p>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════════ */

export default function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useGymSettings();
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  // Local working draft — committed on Save
  const [draft, setDraft] = useState(() => ({ ...settings }));
  const [isDirty,   setIsDirty]   = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");

  // Patch helpers — each section gets its slice
  function patchProfile(p: Partial<GymProfile>) {
    setDraft(d => ({ ...d, profile: { ...d.profile, ...p } }));
    setIsDirty(true);
    setSaveState("idle");
  }
  function patchTimings(p: Partial<GymTimings>) {
    setDraft(d => ({ ...d, timings: { ...d.timings, ...p } }));
    setIsDirty(true);
    setSaveState("idle");
  }
  function patchSocial(p: Partial<SocialLinks>) {
    setDraft(d => ({ ...d, social: { ...d.social, ...p } }));
    setIsDirty(true);
    setSaveState("idle");
  }
  function patchPayment(p: Partial<PaymentDetails>) {
    setDraft(d => ({ ...d, payment: { ...d.payment, ...p } }));
    setIsDirty(true);
    setSaveState("idle");
  }
  function patchBiometric(p: Partial<BiometricConfig>) {
    setDraft(d => ({ ...d, biometric: { ...d.biometric, ...p } }));
    setIsDirty(true);
    setSaveState("idle");
  }
  function patchSystem(p: Partial<SystemSettings>) {
    setDraft(d => ({ ...d, system: { ...d.system, ...p } }));
    setIsDirty(true);
    setSaveState("idle");
  }

  function handleSave() {
    updateSettings(draft);
    setIsDirty(false);
    setSaveState("saved");
    setTimeout(() => setSaveState("idle"), 2500);
  }

  function handleCancel() {
    setDraft({ ...settings });
    setIsDirty(false);
    setSaveState("idle");
  }

  function handleReset() {
    if (!window.confirm("Reset all settings to defaults? This cannot be undone.")) return;
    resetSettings();
    setDraft({ ...DEFAULT_SETTINGS });
    setIsDirty(false);
    setSaveState("idle");
  }

  // For the live preview tab, use the live committed settings, not the draft
  // so the preview shows what's actually saved
  const previewSettings = activeTab === "preview" ? settings : draft;

  return (
    <div className="min-h-screen bg-ink">
      {/* ── Header ── */}
      <div className="sticky top-0 z-10 bg-ink-soft/95 backdrop-blur-md border-b border-line px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Settings2 size={15} className="text-accent" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white font-body leading-tight">Settings</h1>
            <p className="text-[10px] text-white/35 font-body">
              {isDirty ? (
                <span className="text-amber-400">Unsaved changes</span>
              ) : (
                "All changes saved"
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isDirty && (
            <button
              onClick={handleCancel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium font-body
                text-white/50 border border-line hover:bg-white/5 transition-colors">
              <X size={12} /> Cancel
            </button>
          )}
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium font-body
              text-white/40 border border-line hover:bg-white/5 hover:text-white/60 transition-colors">
            <RotateCcw size={12} /> Reset
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold font-body transition-all
              ${saveState === "saved"
                ? "bg-secondary text-ink border border-secondary"
                : "bg-accent text-ink border border-accent hover:bg-accent/90"
              }`}>
            {saveState === "saved" ? <CheckCircle2 size={12} /> : <Save size={12} />}
            {saveState === "saved" ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div className="border-b border-line bg-ink-soft overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-0.5 px-4 sm:px-6 min-w-max">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-3.5 text-xs font-medium font-body
                border-b-2 transition-all whitespace-nowrap
                ${activeTab === tab.id
                  ? "border-accent text-accent"
                  : "border-transparent text-white/40 hover:text-white/70 hover:border-white/20"
                }`}>
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Section Content ── */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-0">
        {activeTab === "profile"   && <ProfileSection   draft={draft.profile}   onChange={patchProfile}   />}
        {activeTab === "timings"   && <TimingsSection   draft={draft.timings}   onChange={patchTimings}   />}
        {activeTab === "social"    && <SocialSection    draft={draft.social}    onChange={patchSocial}    />}
        {activeTab === "payment"   && <PaymentSection   draft={draft.payment}   onChange={patchPayment}   />}
        {activeTab === "biometric" && <BiometricSection draft={draft.biometric} onChange={patchBiometric} />}
        {activeTab === "system"    && <SystemSection    draft={draft.system}    onChange={patchSystem}    />}
        {activeTab === "preview"   && <LivePreview settings={previewSettings} />}
      </div>

      {/* ── Floating save bar — visible only when dirty ── */}
      {isDirty && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50
          flex items-center gap-3 bg-ink-raised border border-line rounded-xl
          px-4 py-3 shadow-glass backdrop-blur-md">
          <AlertTriangle size={13} className="text-amber-400 shrink-0" />
          <span className="text-xs text-white/60 font-body">You have unsaved changes</span>
          <button onClick={handleCancel} className="text-xs text-white/40 font-body hover:text-white/70 transition-colors px-2">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 bg-accent text-ink text-xs font-semibold font-body
              px-3.5 py-1.5 rounded-lg hover:bg-accent/90 transition-colors">
            <Save size={11} /> Save Changes
          </button>
        </div>
      )}
    </div>
  );
}
