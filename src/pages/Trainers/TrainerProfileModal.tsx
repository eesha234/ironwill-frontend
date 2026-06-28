import { Award, Briefcase, Calendar, Mail, Phone, User } from "lucide-react";
import { Modal } from "@components/common";
import type { StaffMember } from "@apptypes/index";

interface TrainerProfileModalProps {
  trainer: StaffMember | null;
  onClose: () => void;
}

export default function TrainerProfileModal({ trainer, onClose }: TrainerProfileModalProps) {
  return (
    <Modal open={!!trainer} onClose={onClose} title="Trainer Profile" maxWidth="max-w-md">
      {trainer && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-line bg-white/5">
              {trainer.photo ? (
                <img src={trainer.photo} alt={trainer.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/30">
                  <User size={28} />
                </div>
              )}
            </div>
            <div>
              <h3 className="font-display text-xl text-white">{trainer.name}</h3>
              <span
                className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                  trainer.status === "Active"
                    ? "border-secondary/30 bg-secondary/10 text-secondary"
                    : "border-line bg-white/5 text-white/50"
                }`}
              >
                {trainer.role} · {trainer.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-white/[0.02] p-4 text-sm">
            <div className="flex items-center gap-2.5 text-white/70">
              <Phone size={14} className="text-accent" /> {trainer.phone}
            </div>
            <div className="flex items-center gap-2.5 text-white/70">
              <Mail size={14} className="text-accent" /> {trainer.email || "—"}
            </div>
            <div className="flex items-center gap-2.5 text-white/70">
              <Briefcase size={14} className="text-accent" /> {trainer.experience} yrs experience · {trainer.shift} shift
            </div>
            <div className="flex items-center gap-2.5 text-white/70">
              <Award size={14} className="text-accent" /> {trainer.specialization || "—"}
            </div>
            <div className="flex items-center gap-2.5 text-white/70">
              <Calendar size={14} className="text-accent" /> Joined {trainer.joinDate}
            </div>
          </div>

          {trainer.notes && (
            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-white/50">Notes</p>
              <p className="text-sm text-white/65">{trainer.notes}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
