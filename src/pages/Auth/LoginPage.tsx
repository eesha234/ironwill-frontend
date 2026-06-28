import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthShell, FormField, AuthAlert } from "@components/auth";
import { PrimaryButton } from "@components/home/shared";
import { useAuthContext } from "@context/AuthContext";
import { AuthError } from "@services/authService";
import { ROUTES, DASHBOARD_ROUTE_BY_ROLE } from "@routes/paths";

interface FormState {
  email: string;
  password: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthContext();

  const justRegistered = (location.state as { justRegistered?: boolean; email?: string } | null)
    ?.justRegistered;
  const prefillEmail =
    (location.state as { justRegistered?: boolean; email?: string } | null)?.email ?? "";

  const [form, setForm] = useState<FormState>({ email: prefillEmail, password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateField<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });

      if (user.role !== "Admin" && user.accountStatus !== "Approved") {
        navigate(ROUTES.PENDING_APPROVAL);
        return;
      }
      navigate(DASHBOARD_ROUTE_BY_ROLE[user.role]);
    } catch (err) {
      setErrorMessage(
        err instanceof AuthError ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Welcome Back."
      subtitle="Log in to track your progress, manage your gym, or coach your members — all in one place."
    >
      <h2 className="font-display font-display-tight text-3xl text-white lg:hidden">Login</h2>
      <p className="mb-6 mt-1 font-body text-sm text-white/45 lg:mb-8">
        New to IronWill?{" "}
        <Link to={ROUTES.REGISTER} className="font-semibold text-accent transition-colors hover:text-accent-glow">
          Sign up
        </Link>
      </p>

      <AuthAlert
        type="success"
        message={justRegistered ? "Account created! Please log in to continue." : null}
      />
      <AuthAlert type="error" message={errorMessage} />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          error={errors.email}
        />
        <FormField
          label="Password"
          isPassword
          placeholder="••••••••"
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => updateField("password", e.target.value)}
          error={errors.password}
        />

        <PrimaryButton
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Logging in…
            </>
          ) : (
            "Login"
          )}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
