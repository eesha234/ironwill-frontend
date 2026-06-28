import { useState, forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Renders a show/hide toggle and masks the value. */
  isPassword?: boolean;
  hint?: string;
}

/**
 * Premium rounded input with top caption label, focus glow, and inline
 * error message. Shared by Login + Register forms.
 */
const FormField = forwardRef<HTMLInputElement, FormFieldProps>(function FormField(
  { label, error, isPassword = false, hint, id, className = "", ...rest },
  ref
) {
  const [visible, setVisible] = useState(false);
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="mb-1.5 block font-body text-xs font-medium uppercase tracking-wider text-white/50"
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={isPassword ? (visible ? "text" : "password") : rest.type ?? "text"}
          className={`w-full rounded-xl border bg-white/[0.04] px-4 py-3 font-body text-sm text-white placeholder-white/25 outline-none transition-all duration-300 ease-premium
            ${error ? "border-red-400/60 focus:border-red-400" : "border-line focus:border-accent/60 focus:bg-white/[0.06] focus:shadow-glow-accent"}
            ${isPassword ? "pr-11" : ""}
            ${className}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setVisible((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 transition-colors hover:text-white/70"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 font-body text-xs text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 font-body text-xs text-white/30">{hint}</p>
      ) : null}
    </div>
  );
});

export default FormField;
