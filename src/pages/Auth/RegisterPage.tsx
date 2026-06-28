import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthShell, FormField, PhotoUpload, RoleSelector, AuthAlert } from "@components/auth";
import { PrimaryButton } from "@components/home/shared";
import { useAuthContext } from "@context/AuthContext";
import { AuthError } from "@services/authService";
import { ROUTES } from "@routes/paths";
import type { UserRole } from "@apptypes/index";

interface FormState {
  name: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  adminCode: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  phone: "",
  email: "",
  password: "",
  confirmPassword: "",
  adminCode: "",
};

type FieldErrors = Partial<Record<keyof FormState | "role" | "photo", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,15}$/;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { signup } = useAuthContext();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [role, setRole] = useState<UserRole | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateField<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: FieldErrors = {};

    if (!form.name.trim()) next.name = "Full name is required.";
    if (!form.phone.trim()) next.phone = "Mobile number is required.";
    else if (!PHONE_RE.test(form.phone.trim())) next.phone = "Enter a valid mobile number.";

    if (!form.email.trim()) next.email = "Email is required.";
    else if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";

    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8) next.password = "Password must be at least 8 characters.";

    if (!form.confirmPassword) next.confirmPassword = "Please confirm your password.";
    else if (form.password !== form.confirmPassword) next.confirmPassword = "Passwords do not match.";

    if (!role) next.role = "Please select a role.";
    if (role === "Admin" && !form.adminCode.trim()) {
      next.adminCode = "Admin access code is required.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!validate() || !role) return;

    setIsSubmitting(true);
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        photo,
        password: form.password,
        role,
        adminCode: role === "Admin" ? form.adminCode.trim() : undefined,
      });

      setSuccessMessage("Account created successfully! Redirecting to login…");
      setTimeout(() => {
        navigate(ROUTES.LOGIN, {
          state: { justRegistered: true, email: form.email.trim() },
        });
      }, 1400);
    } catch (err) {
      setErrorMessage(
        err instanceof AuthError ? err.message : "Something went wrong. Please try again."
      );
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Join the Pack."
      subtitle="Create your IronWill account to train, track, and lead — whether you're a member, a trainer, or running the show."
    >
      <h2 className="font-display font-display-tight text-3xl text-white lg:hidden">
        Create Account
      </h2>
      <p className="mb-6 mt-1 font-body text-sm text-white/45 lg:mb-8">
        Already part of IronWill?{" "}
        <Link to={ROUTES.LOGIN} className="font-semibold text-accent transition-colors hover:text-accent-glow">
          Login instead
        </Link>
      </p>

      <AuthAlert type="success" message={successMessage} />
      <AuthAlert type="error" message={errorMessage} />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <PhotoUpload value={photo} onChange={setPhoto} error={errors.photo} />

        <RoleSelector value={role} onChange={setRole} error={errors.role} />

        {role === "Admin" && (
          <FormField
            label="Admin Access Code"
            placeholder="Enter the admin access code"
            value={form.adminCode}
            onChange={(e) => updateField("adminCode", e.target.value)}
            error={errors.adminCode}
            hint={!errors.adminCode ? "Ask your gym admin for this code" : undefined}
          />
        )}

        <FormField
          label="Full Name"
          placeholder="Arjun Sharma"
          autoComplete="name"
          value={form.name}
          onChange={(e) => updateField("name", e.target.value)}
          error={errors.name}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            label="Mobile Number"
            type="tel"
            placeholder="+91 98765 43210"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            error={errors.phone}
          />
          <FormField
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            error={errors.email}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            label="Password"
            isPassword
            placeholder="••••••••"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            error={errors.password}
            hint={!errors.password ? "At least 8 characters" : undefined}
          />
          <FormField
            label="Confirm Password"
            isPassword
            placeholder="••••••••"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => updateField("confirmPassword", e.target.value)}
            error={errors.confirmPassword}
          />
        </div>

        <PrimaryButton
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </PrimaryButton>

        <p className="text-center font-body text-xs text-white/30">
          By signing up you agree to IronWill's Terms &amp; Privacy Policy.
        </p>
      </form>
    </AuthShell>
  );
}
