import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import type { AttendanceRecord } from "@apptypes/attendance";
import * as attendanceApi from "@services/attendanceService";

interface AttendanceContextValue {
  records: AttendanceRecord[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  checkIn: (memberId: string, memberName: string) => Promise<AttendanceRecord>;
  checkOut: (recordId: string) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  todayRecords: AttendanceRecord[];
  isCheckedIn: (memberId: string) => boolean;
  getActiveRecord: (memberId: string) => AttendanceRecord | undefined;
  todayCount: number;
  currentlyIn: number;
}

const AttendanceContext = createContext<AttendanceContextValue | null>(null);

export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await attendanceApi.fetchAttendance({ limit: 200 });
      setRecords(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const today = new Date().toISOString().split("T")[0];
  const todayRecords = records.filter((r) => r.date === today);

  const isCheckedIn = useCallback(
    (memberId: string) => todayRecords.some((r) => r.memberId === memberId && r.checkOut === null),
    [todayRecords]
  );

  const getActiveRecord = useCallback(
    (memberId: string) => todayRecords.find((r) => r.memberId === memberId && r.checkOut === null),
    [todayRecords]
  );

  const checkIn = useCallback(async (memberId: string, memberName: string): Promise<AttendanceRecord> => {
    const record = await attendanceApi.checkIn(memberId, memberName);
    setRecords((prev) => [record, ...prev]);
    return record;
  }, []);

  const checkOut = useCallback(async (recordId: string) => {
    const updated = await attendanceApi.checkOut(recordId);
    setRecords((prev) => prev.map((r) => (r.id === recordId ? updated : r)));
  }, []);

  const deleteRecord = useCallback(async (id: string) => {
    await attendanceApi.deleteAttendanceRecord(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return (
    <AttendanceContext.Provider
      value={{
        records, loading, error, reload,
        checkIn, checkOut, deleteRecord,
        todayRecords,
        isCheckedIn,
        getActiveRecord,
        todayCount: todayRecords.length,
        currentlyIn: todayRecords.filter((r) => r.checkOut === null).length,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance(): AttendanceContextValue {
  const ctx = useContext(AttendanceContext);
  if (!ctx) throw new Error("useAttendance must be used within AttendanceProvider");
  return ctx;
}
