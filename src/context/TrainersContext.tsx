import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import type { AuthUser, NewStaffInput, StaffMember } from "@apptypes/index";
import * as trainersApi from "@services/trainersService";

interface TrainersContextValue {
  trainers: StaffMember[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addTrainer: (input: NewStaffInput) => Promise<StaffMember>;
  updateTrainer: (id: string, input: Partial<NewStaffInput>) => Promise<void>;
  deleteTrainer: (id: string) => Promise<void>;
  toggleTrainerActive: (id: string) => Promise<void>;
  addTrainerFromAccount: (user: AuthUser) => Promise<void>;
}

const TrainersContext = createContext<TrainersContextValue | null>(null);

export function TrainersProvider({ children }: { children: ReactNode }) {
  const [trainers, setTrainers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await trainersApi.fetchTrainers();
      setTrainers(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load trainers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const addTrainer = useCallback(async (input: NewStaffInput): Promise<StaffMember> => {
    const trainer = await trainersApi.createTrainer(input);
    setTrainers((prev) => [trainer, ...prev]);
    return trainer;
  }, []);

  const updateTrainer = useCallback(async (id: string, input: Partial<NewStaffInput>) => {
    const updated = await trainersApi.updateTrainer(id, input as NewStaffInput);
    setTrainers((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }, []);

  const deleteTrainer = useCallback(async (id: string) => {
    await trainersApi.deleteTrainer(id);
    setTrainers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTrainerActive = useCallback(async (id: string) => {
    const updated = await trainersApi.toggleTrainerActive(id);
    setTrainers((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }, []);

  const addTrainerFromAccount = useCallback(async (_user: AuthUser) => {
    await reload();
  }, [reload]);

  return (
    <TrainersContext.Provider
      value={{ trainers, loading, error, reload, addTrainer, updateTrainer, deleteTrainer, toggleTrainerActive, addTrainerFromAccount }}
    >
      {children}
    </TrainersContext.Provider>
  );
}

export function useTrainers(): TrainersContextValue {
  const ctx = useContext(TrainersContext);
  if (!ctx) throw new Error("useTrainers must be used within a TrainersProvider");
  return ctx;
}
