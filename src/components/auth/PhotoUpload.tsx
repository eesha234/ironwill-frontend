import { useRef } from "react";
import { Camera, X } from "lucide-react";

interface PhotoUploadProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  error?: string;
}

const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3MB

/**
 * Circular profile photo uploader with live preview. Reads the file as a
 * base64 data URL (matches the `photo: string | null` convention used by
 * Member/StaffMember elsewhere in the app) — no upload endpoint yet.
 */
export default function PhotoUpload({ value, onChange, error }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > MAX_SIZE_BYTES) {
      onChange(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`group flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 bg-white/[0.04] transition-all duration-300 ease-premium hover:border-accent/50 hover:shadow-glow-accent
            ${error ? "border-red-400/60" : "border-line"}`}
          aria-label="Upload profile photo"
        >
          {value ? (
            <img src={value} alt="Profile preview" className="h-full w-full object-cover" />
          ) : (
            <Camera size={22} className="text-white/30 transition-colors group-hover:text-accent" />
          )}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-ink-raised text-white/60 transition-colors hover:text-red-400"
            aria-label="Remove photo"
          >
            <X size={12} />
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      <p className="mt-2 font-body text-[11px] text-white/35">
        {value ? "Tap to change photo" : "Upload profile photo (optional)"}
      </p>
      {error && <p className="mt-1 font-body text-xs text-red-400">{error}</p>}
    </div>
  );
}
