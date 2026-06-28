export interface MembershipPlan {
  id: string;
  name: string;
  /** Short emoji/badge shown next to the plan name (e.g. "🥉", "👑"). */
  badge: string;
  duration: number;
  unit: "day" | "month" | "months";
  price: number;
  features: string[];
  description: string;
  color: string;
  /** Visually highlights the plan as the flagship/recommended tier. */
  recommended: boolean;
  active: boolean;
}

export type NewPlanInput = Omit<MembershipPlan, "id">;
