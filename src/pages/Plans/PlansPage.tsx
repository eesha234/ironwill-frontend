import { useState } from "react";
import { Check, Crown, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { usePlans } from "@context/PlansContext";
import { Modal, ConfirmDialog } from "@components/common";
import type { MembershipPlan, NewPlanInput } from "@apptypes/index";
import PlanForm from "./PlanForm";

/**
 * PlansPage
 * Admin-facing Membership Plans management: Add / Edit / Delete /
 * Activate-Deactivate. Backed by PlansContext (local state, persisted
 * to localStorage) — no backend wiring yet.
 */
export default function PlansPage() {
  const { plans, addPlan, updatePlan, deletePlan, togglePlanActive } = usePlans();

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MembershipPlan | null>(null);

  const openAddForm = () => {
    setEditingPlan(null);
    setFormOpen(true);
  };

  const openEditForm = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setFormOpen(true);
  };

  const handleSubmit = (input: NewPlanInput) => {
    if (editingPlan) {
      updatePlan(editingPlan.id, input);
    } else {
      addPlan(input);
    }
    setFormOpen(false);
    setEditingPlan(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-wide text-white">Membership Plans</h1>
          <p className="mt-1 text-sm text-white/45">
            Create and manage the plans members can subscribe to.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink shadow-glow-accent transition-colors hover:bg-accent-glow"
        >
          <Plus size={16} /> Add Plan
        </button>
      </div>

      {/* Plans grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative flex flex-col rounded-2xl border bg-ink-raised p-6 shadow-glass transition-all duration-300 ${
              plan.recommended ? "border-accent/40 shadow-glow-accent" : "border-line"
            } ${!plan.active ? "opacity-50" : ""}`}
          >
            {plan.recommended && (
              <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                <Crown size={12} /> Recommended
              </span>
            )}

            {!plan.active && (
              <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/50">
                Inactive
              </span>
            )}

            <div className="flex items-center gap-2">
              <span className="text-2xl leading-none">{plan.badge}</span>
              <h3 className="font-display text-lg text-white">{plan.name}</h3>
            </div>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-3xl font-extrabold text-white">
                ₹{plan.price.toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-xs uppercase tracking-wide text-white/45">
              {plan.duration} {plan.unit}
            </span>

            {plan.description && (
              <p className="mt-3 text-sm text-white/55">{plan.description}</p>
            )}

            <ul className="mt-4 flex-1 space-y-2.5">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-white/65">
                  <Check size={15} className="mt-0.5 flex-shrink-0" style={{ color: plan.color }} />
                  {feature}
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div className="mt-6 flex items-center gap-2 border-t border-line pt-4">
              <button
                onClick={() => openEditForm(plan)}
                title="Edit plan"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              >
                <Pencil size={13} /> Edit
              </button>
              <button
                onClick={() => togglePlanActive(plan.id)}
                title={plan.active ? "Deactivate plan" : "Activate plan"}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition-colors ${
                  plan.active
                    ? "border-line text-white/70 hover:bg-white/5 hover:text-white"
                    : "border-secondary/40 text-secondary hover:bg-secondary/10"
                }`}
              >
                <Power size={13} /> {plan.active ? "Deactivate" : "Activate"}
              </button>
              <button
                onClick={() => setDeleteTarget(plan)}
                title="Delete plan"
                className="flex items-center justify-center rounded-lg border border-line p-2 text-red-400 transition-colors hover:bg-red-500/10 hover:border-red-500/30"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-line p-12 text-center text-white/40">
            No plans yet. Click "Add Plan" to create one.
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingPlan(null);
        }}
        title={editingPlan ? "Edit Plan" : "Add New Plan"}
        maxWidth="max-w-xl"
      >
        <PlanForm
          initial={editingPlan}
          onSubmit={handleSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingPlan(null);
          }}
        />
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Plan"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete Plan"
        onConfirm={() => {
          if (deleteTarget) deletePlan(deleteTarget.id);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
