import { Link, useNavigate } from "react-router-dom";
import { Hourglass, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard, WolfLogo } from "@components/home/shared";
import { useAuthContext } from "@context/AuthContext";
import { ROUTES } from "@routes/paths";

/**
 * Shown after login when accountStatus is "Pending", "Rejected", or
 * "Suspended" — informs the user their account needs Admin action
 * instead of dropping them into a broken/empty dashboard.
 */
export default function PendingApprovalPage() {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate(ROUTES.LOGIN);
  }

  const isRejected = user?.accountStatus === "Rejected";

  return (
    <div className="smoke-texture flex min-h-screen w-full items-center justify-center bg-ink px-6">
      <div className="absolute inset-0 bg-radial-fade opacity-60" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md text-center"
      >
        <Link to={ROUTES.HOME} className="mb-8 inline-flex">
          <WolfLogo withWordmark className="h-10 w-auto" />
        </Link>

        <GlassCard className="px-8 py-10">
          <div
            className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full ${
              isRejected ? "bg-red-500/10 text-red-400" : "bg-accent/10 text-accent"
            }`}
          >
            {isRejected ? <XCircle size={24} /> : <Hourglass size={24} />}
          </div>

          <h1 className="font-display font-display-tight text-2xl text-white">
            {isRejected ? "Registration Rejected" : "Account Pending Approval"}
          </h1>
          <p className="mt-3 font-body text-sm leading-relaxed text-white/55">
            {isRejected
              ? "Your registration request has been rejected."
              : "Your account is awaiting admin approval."}
          </p>

          <button
            onClick={handleLogout}
            className="mt-8 w-full rounded-2xl border border-line bg-white/[0.04] px-6 py-3 font-body text-sm font-semibold text-white/70 transition-all duration-300 ease-premium hover:border-accent/40 hover:text-white"
          >
            Back to Login
          </button>
        </GlassCard>
      </motion.div>
    </div>
  );
}
