import type { MembershipPlan } from "@apptypes/index";

/**
 * Default admin-managed membership plans for the Plans module.
 * Distinct from src/data/home.ts MEMBERSHIP_PLANS, which is static
 * marketing copy for the public landing page — kept untouched.
 */
export const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: "plan-alpha",
    name: "Alpha Plan",
    badge: "🥉",
    duration: 1,
    unit: "month",
    price: 1200,
    description: "Perfect entry point for first-timers building a workout habit.",
    features: ["Full gym floor access", "Locker access", "Free fitness assessment"],
    color: "#B3B3B3",
    recommended: false,
    active: true,
  },
  {
    id: "plan-beta",
    name: "Beta Plan",
    badge: "🥈",
    duration: 3,
    unit: "months",
    price: 3000,
    description: "For members ready to commit to a quarter of consistent training.",
    features: [
      "Full gym floor access",
      "Locker access",
      "1 trainer consultation / month",
      "Diet guidance sheet",
    ],
    color: "#00D4FF",
    recommended: false,
    active: true,
  },
  {
    id: "plan-gamma",
    name: "Gamma Plan",
    badge: "🥇",
    duration: 6,
    unit: "months",
    price: 5500,
    description: "Half-yearly plan for members chasing serious, lasting results.",
    features: [
      "Full gym floor access",
      "Locker access",
      "2 trainer consultations / month",
      "Custom diet plan",
      "Monthly body composition check",
    ],
    color: "#00C16A",
    recommended: false,
    active: true,
  },
  {
    id: "plan-beast-mode",
    name: "Beast Mode Plan",
    badge: "👑",
    duration: 12,
    unit: "months",
    price: 10000,
    description: "Our flagship annual plan — full access, full support, best value.",
    features: [
      "Full gym floor access, 24/7",
      "Personal locker",
      "Unlimited trainer consultations",
      "Custom diet + supplement plan",
      "Monthly body composition check",
      "Priority booking for classes",
    ],
    color: "#FFD700",
    recommended: true,
    active: true,
  },
];
