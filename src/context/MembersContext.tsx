import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import type { AuthUser, Member, NewMemberInput } from "@apptypes/index";
import * as membersApi from "@services/membersService";

interface MembersContextValue {
  members: Member[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addMember: (input: NewMemberInput) => Promise<Member>;
  updateMember: (id: string, input: Partial<NewMemberInput>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  addMemberFromAccount: (user: AuthUser) => Promise<void>;
}

const MembersContext = createContext<MembersContextValue | null>(null);

export function MembersProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await membersApi.fetchMembers();
      setMembers(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load members");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const addMember = useCallback(async (input: NewMemberInput): Promise<Member> => {
    const member = await membersApi.createMember(input);
    setMembers((prev) => [member, ...prev]);
    return member;
  }, []);

  const updateMember = useCallback(async (id: string, input: Partial<NewMemberInput>) => {
    const updated = await membersApi.updateMember(id, input as NewMemberInput);
    setMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
  }, []);

  const deleteMember = useCallback(async (id: string) => {
    await membersApi.deleteMember(id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }, []);

  // Approvals bridge — profile is auto-created on backend, just reload
  const addMemberFromAccount = useCallback(async (_user: AuthUser) => {
    await reload();
  }, [reload]);

  return (
    <MembersContext.Provider
      value={{ members, loading, error, reload, addMember, updateMember, deleteMember, addMemberFromAccount }}
    >
      {children}
    </MembersContext.Provider>
  );
}

export function useMembers(): MembersContextValue {
  const ctx = useContext(MembersContext);
  if (!ctx) throw new Error("useMembers must be used within a MembersProvider");
  return ctx;
}
