import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface AuthAlertProps {
  type: "success" | "error";
  message: string | null;
}

/**
 * Animated inline banner for signup/login success or error feedback.
 * Renders nothing when message is null/empty.
 */
export default function AuthAlert({ type, message }: AuthAlertProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: "auto", marginBottom: 16 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={`flex items-start gap-2.5 overflow-hidden rounded-xl border px-4 py-3 font-body text-sm
            ${
              type === "success"
                ? "border-secondary/30 bg-secondary/10 text-secondary"
                : "border-red-400/30 bg-red-400/10 text-red-400"
            }`}
        >
          {type === "success" ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
          )}
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
