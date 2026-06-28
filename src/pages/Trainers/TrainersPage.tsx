import { useState } from "react";
import { Award, Eye, Mail, Pencil, Phone, Plus, Power, Trash2, User } from "lucide-react";
import { useTrainers } from "@context/TrainersContext";
import { Modal, ConfirmDialog } from "@components/common";
import type { NewStaffInput, StaffMember } from "@apptypes/index";
import TrainerForm from "./TrainerForm";
import TrainerProfileModal from "./TrainerProfileModal";

/**
 * TrainersPage
 * Admin-facing Trainer management: Add / Edit / Delete /
 * Activate-Deactivate / View Profile. Backed by TrainersContext
 * (local state, persisted to localStorage) — no backend wiring yet.
 */
export default function TrainersPage() {
  const { trainers, addTrainer, updateTrainer, deleteTrainer, toggleTrainerActive } = useTrainers();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [viewingTrainer, setViewingTrainer] = useState<StaffMember | null>(null);

  const openAddForm = () => {
    setEditingTrainer(null);
    setFormOpen(true);
  };

  const openEditForm = (trainer: StaffMember) => {
    setEditingTrainer(trainer);
    setFormOpen(true);
  };

  const handleSubmit = (input: NewStaffInput) => {
    if (editingTrainer) {
      updateTrainer(editingTrainer.id, input);
    } else {
      addTrainer(input);
    }
    setFormOpen(false);
    setEditingTrainer(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-wide text-white">Trainers</h1>
          <p className="mt-1 text-sm text-white/45">
            {trainers.length} staff member{trainers.length !== 1 ? "s" : ""} on record.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink shadow-glow-accent transition-colors hover:bg-accent-glow"
        >
          <Plus size={16} /> Add Trainer
        </button>
      </div>

      {/* Trainer cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {trainers.map((trainer) => (
          <div
            key={trainer.id}
            className={`relative flex flex-col rounded-2xl border border-line bg-ink-raised p-6 shadow-glass transition-all duration-300 hover:border-accent/30 ${
              trainer.status === "Inactive" ? "opacity-50" : ""
            }`}
          >
            {trainer.status === "Inactive" && (
              <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/50">
                Inactive
              </span>
            )}

            <div className="flex items-center gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-line bg-white/5">
                {trainer.photo ? (
                  <img src={trainer.photo} alt={trainer.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/30">
                    <User size={22} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-display text-base text-white">{trainer.name}</h3>
                <p className="text-xs text-white/45">{trainer.role}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p className="flex items-center gap-2 text-white/65">
                <Phone size={13} className="shrink-0 text-accent" />
                <span className="truncate">{trainer.phone}</span>
              </p>
              <p className="flex items-center gap-2 text-white/65">
                <Mail size={13} className="shrink-0 text-accent" />
                <span className="truncate">{trainer.email || "—"}</span>
              </p>
              <p className="flex items-center gap-2 text-white/65">
                <Award size={13} className="shrink-0 text-accent" />
                <span className="truncate">{trainer.specialization || "—"}</span>
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-white/40">
              <span>{trainer.experience} yrs exp.</span>
              <span>{trainer.shift}</span>
            </div>

            {/* Actions */}
            <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
              <button
                onClick={() => setViewingTrainer(trainer)}
                title="View profile"
                className="flex items-center justify-center rounded-lg border border-line p-2 text-white/60 transition-colors hover:bg-white/5 hover:text-white"
              >
                <Eye size={14} />
              </button>
              <button
                onClick={() => openEditForm(trainer)}
                title="Edit trainer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              >
                <Pencil size={13} /> Edit
              </button>
              <button
                onClick={() => toggleTrainerActive(trainer.id)}
                title={trainer.status === "Active" ? "Deactivate" : "Activate"}
                className={`flex items-center justify-center rounded-lg border p-2 transition-colors ${
                  trainer.status === "Active"
                    ? "border-line text-white/70 hover:bg-white/5 hover:text-white"
                    : "border-secondary/40 text-secondary hover:bg-secondary/10"
                }`}
              >
                <Power size={14} />
              </button>
              <button
                onClick={() => setDeleteTarget(trainer)}
                title="Delete trainer"
                className="flex items-center justify-center rounded-lg border border-line p-2 text-red-400 transition-colors hover:bg-red-500/10 hover:border-red-500/30"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}

        {trainers.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-line p-12 text-center text-white/40">
            No trainers yet. Click "Add Trainer" to create one.
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTrainer(null);
        }}
        title={editingTrainer ? "Edit Trainer" : "Add New Trainer"}
        maxWidth="max-w-2xl"
      >
        <TrainerForm
          initial={editingTrainer}
          onSubmit={handleSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingTrainer(null);
          }}
        />
      </Modal>

      {/* Profile view */}
      <TrainerProfileModal trainer={viewingTrainer} onClose={() => setViewingTrainer(null)} />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Trainer"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete Trainer"
        onConfirm={() => {
          if (deleteTarget) deleteTrainer(deleteTarget.id);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
