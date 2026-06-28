/**
 * MemberPlansPage
 * Member-facing plan browser — read-only. Shows active membership plans
 * so a Member can see what's on offer (and which plan they're currently
 * on), with no Add/Edit/Delete/Activate controls.
 *
 * This is the page that should be mounted at /member/plans. It must NOT
 * be the Admin PlansPage (whose own docstring calls it "Admin-facing
 * Membership Plans management" — full CRUD over every plan in the gym)
 * — that was a route-scoping bug, not an intentional feature for Members.
 */
import { useMemo } from "react";
import { Check, Crown } from "lucide-react";
import { usePlans } from "@context/PlansContext";
import { useAuthContext } from "@context/AuthContext";
import { useMembers } from "@context/MembersContext";

export default function MemberPlansPage() {
  const { plans } = usePlans();
  const { user } = useAuthContext();
  const { members } = useMembers();

  const member = useMemo(() => members.find((m) => m.id === user?.id) ?? null, [members, user?.id]);
  const activePlans = useMemo(() => plans.filter((p) => p.active), [plans]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl tracking-wide text-white">Membership Plans</h1>
        <p className="mt-1 text-sm text-white/45">
          {member?.planType ? `You're currently on the ${member.planType} plan.` : "Browse the plans available at IronWill."}
        </p>
      </div>

      {/* Plans grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {activePlans.map((plan) => {
          const isCurrent = member?.planId === plan.id || (member?.planType && member.planType === plan.name);
          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border bg-ink-raised p-6 shadow-glass transition-all duration-300 ${
                isCurrent ? "border-secondary/50 shadow-glow-accent" : plan.recommended ? "border-accent/40 shadow-glow-accent" : "border-line"
              }`}
            >
              {isCurrent ? (
                <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                  <Check size={12} /> Your Plan
                </span>
              ) : plan.recommended ? (
                <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                  <Crown size={12} /> Recommended
                </span>
              ) : null}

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
            </div>
          );
        })}

        {activePlans.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-line p-12 text-center text-white/40">
            No plans are currently available. Check back soon, or ask the front desk.
          </div>
        )}
      </div>

      <p className="text-xs text-white/30">
        Want to switch plans or renew? Speak with the front desk — plan changes are handled by staff.
      </p>
    </div>
  );
}
