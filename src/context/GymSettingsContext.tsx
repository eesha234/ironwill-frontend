/**
 * GymSettingsContext
 * ─────────────────────────────────────────────────────────────────────
 * Centralized settings store for IronWill Fitness Club.
 * All admin-configurable data lives here and propagates to every
 * consumer: Homepage, Footer, ContactSection, Timings, Dashboard
 * Header, Payments, Receipts, and future mobile app.
 *
 * Persisted in localStorage under "ironwill.gym.settings.v1".
 * Shape is backend-ready: mirrors a MongoDB document structure.
 * When the backend is wired, replace loadSettings/saveSettings with
 * API calls and update the provider to hydrate from the server.
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

/* ── Types ──────────────────────────────────────────────────────────── */

export type DeviceBrand    = "eSSL" | "Realtime" | "Others";
export type DeviceLocation = "Reception" | "Entrance";
export type ConnectionStatus = "Connected" | "Disconnected";

export interface GymProfile {
  gymName: string;
  gymLogoUrl: string;       // base64 or URL — populated by file upload
  gymCoverUrl: string;      // base64 or URL
  ownerName: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  gstNumber: string;        // optional
}

export interface GymTimings {
  morningStart: string;     // "06:00"
  morningEnd: string;       // "11:00"
  eveningStart: string;     // "16:30"
  eveningEnd: string;       // "22:00"
  weeklyOff: string;        // e.g. "Sunday"
  holidayNotes: string;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
  website: string;
  googleMaps: string;
}

export interface PaymentDetails {
  upiId: string;
  upiQrUrl: string;         // base64 or URL
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolder: string;
}

export interface BiometricConfig {
  deviceName: string;
  deviceBrand: DeviceBrand;
  deviceModel: string;
  deviceSerial: string;
  deviceIP: string;
  devicePort: string;
  deviceLocation: DeviceLocation;
  connectionStatus: ConnectionStatus;
}

export interface SystemSettings {
  currency: string;         // "INR"
  timezone: string;         // "Asia/Kolkata"
  dateFormat: string;       // "DD/MM/YYYY"
  theme: "dark";            // only dark for now
  language: string;         // "en"
}

export interface GymSettings {
  profile: GymProfile;
  timings: GymTimings;
  social: SocialLinks;
  payment: PaymentDetails;
  biometric: BiometricConfig;
  system: SystemSettings;
  _meta: {
    lastSyncTime: string | null;
    firmwareVersion: string;
  };
}

/* ── Defaults ───────────────────────────────────────────────────────── */

export const DEFAULT_SETTINGS: GymSettings = {
  profile: {
    gymName: "IronWill Fitness Club",
    gymLogoUrl: "",
    gymCoverUrl: "",
    ownerName: "",
    primaryPhone: "+91 98765 43210",
    secondaryPhone: "",
    whatsappNumber: "+91 98765 43210",
    email: "hello@ironwillfitness.in",
    address: "Plot 14, MG Road, Seoni, Madhya Pradesh 480661",
    googleMapsUrl: "",
    gstNumber: "",
  },
  timings: {
    morningStart: "06:00",
    morningEnd: "11:00",
    eveningStart: "16:30",
    eveningEnd: "22:00",
    weeklyOff: "Sunday",
    holidayNotes: "",
  },
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    youtube: "https://youtube.com",
    website: "",
    googleMaps: "",
  },
  payment: {
    upiId: "",
    upiQrUrl: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    accountHolder: "",
  },
  biometric: {
    deviceName: "",
    deviceBrand: "eSSL",
    deviceModel: "",
    deviceSerial: "",
    deviceIP: "",
    devicePort: "4370",
    deviceLocation: "Reception",
    connectionStatus: "Disconnected",
  },
  system: {
    currency: "INR",
    timezone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
    theme: "dark",
    language: "en",
  },
  _meta: {
    lastSyncTime: null,
    firmwareVersion: "— (Pending)",
  },
};

/* ── Persistence ─────────────────────────────────────────────────────── */

const STORAGE_KEY = "ironwill.gym.settings.v1";

function loadSettings(): GymSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    // Deep merge so new keys added in future versions don't vanish
    const stored = JSON.parse(raw) as Partial<GymSettings>;
    return {
      profile:   { ...DEFAULT_SETTINGS.profile,   ...stored.profile },
      timings:   { ...DEFAULT_SETTINGS.timings,   ...stored.timings },
      social:    { ...DEFAULT_SETTINGS.social,    ...stored.social },
      payment:   { ...DEFAULT_SETTINGS.payment,   ...stored.payment },
      biometric: { ...DEFAULT_SETTINGS.biometric, ...stored.biometric },
      system:    { ...DEFAULT_SETTINGS.system,    ...stored.system },
      _meta:     { ...DEFAULT_SETTINGS._meta,     ...stored._meta },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function persistSettings(s: GymSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

/* ── Helpers ─────────────────────────────────────────────────────────── */

/** "06:00" + false → "6:00 AM"   "16:30" + false → "4:30 PM" */
export function fmt12(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  let h = parseInt(hStr, 10);
  const m = mStr ?? "00";
  const ampm = h >= 12 ? "PM" : "AM";
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

/** Returns "6:00 AM – 11:00 AM" from two "HH:mm" strings */
export function timingRange(start: string, end: string): string {
  return `${fmt12(start)} – ${fmt12(end)}`;
}

/* ── Context ─────────────────────────────────────────────────────────── */

export interface GymSettingsContextValue {
  settings: GymSettings;
  /** Persist a partial update (deep-merges into current settings) */
  updateSettings: (patch: Partial<GymSettings>) => void;
  /** Full reset to DEFAULT_SETTINGS + persist */
  resetSettings: () => void;
}

const GymSettingsContext = createContext<GymSettingsContextValue | null>(null);

export function GymSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<GymSettings>(loadSettings);

  const updateSettings = useCallback((patch: Partial<GymSettings>) => {
    setSettings(prev => {
      const next: GymSettings = {
        profile:   { ...prev.profile,   ...(patch.profile   ?? {}) },
        timings:   { ...prev.timings,   ...(patch.timings   ?? {}) },
        social:    { ...prev.social,    ...(patch.social    ?? {}) },
        payment:   { ...prev.payment,   ...(patch.payment   ?? {}) },
        biometric: { ...prev.biometric, ...(patch.biometric ?? {}) },
        system:    { ...prev.system,    ...(patch.system    ?? {}) },
        _meta:     { ...prev._meta,     ...(patch._meta     ?? {}) },
      };
      persistSettings(next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    persistSettings(DEFAULT_SETTINGS);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <GymSettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </GymSettingsContext.Provider>
  );
}

export function useGymSettings(): GymSettingsContextValue {
  const ctx = useContext(GymSettingsContext);
  if (!ctx) throw new Error("useGymSettings must be used within GymSettingsProvider");
  return ctx;
}
