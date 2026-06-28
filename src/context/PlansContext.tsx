import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import type { MembershipPlan, NewPlanInput } from "@apptypes/index";
import * as plansApi from "@services/plansService";

interface PlansContextValue {
  plans: MembershipPlan[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addPlan: (input: NewPlanInput) => Promise<MembershipPlan>;
  updatePlan: (id: string, input: NewPlanInput) => Promise<void>;
  deletePlan: (id: string) => Promise<void>;
  togglePlanActive: (id: string) => Promise<void>;
}

const PlansContext = createContext<PlansContextValue | null>(null);

export function PlansProvider({ children }: { children: ReactNode }) {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await plansApi.fetchPlans();
      setPlans(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load plans");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const addPlan = useCallback(async (input: NewPlanInput): Promise<MembershipPlan> => {
    const plan = await plansApi.createPlan(input);
    setPlans((prev) => [...prev, plan]);
    return plan;
  }, []);

  const updatePlan = useCallback(async (id: string, input: NewPlanInput) => {
    const updated = await plansApi.updatePlan(id, input);
    setPlans((prev) => prev.map((p) => (p.id === id ? updated : p)));
  }, []);

  const deletePlan = useCallback(async (id: string) => {
    await plansApi.deletePlan(id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const togglePlanActive = useCallback(async (id: string) => {
    const updated = await plansApi.togglePlanActive(id);
    setPlans((prev) => prev.map((p) => (p.id === id ? updated : p)));
  }, []);

  return (
    <PlansContext.Provider value={{ plans, loading, error, reload, addPlan, updatePlan, deletePlan, togglePlanActive }}>
      {children}
    </PlansContext.Provider>
  );
}

export function usePlans(): PlansContextValue {
  const ctx = useContext(PlansContext);
  if (!ctx) throw new Error("usePlans must be used within a PlansProvider");
  return ctx;
}
