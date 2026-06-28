import type { ReactNode } from "react";
import { AuthProvider } from "./AuthContext";
import { PlansProvider } from "./PlansContext";
import { MembersProvider } from "./MembersContext";
import { TrainersProvider } from "./TrainersContext";
import { NotificationsProvider } from "./NotificationsContext";
import { PaymentsProvider } from "./PaymentsContext";
import { AttendanceProvider } from "./AttendanceContext";
import { GymSettingsProvider } from "./GymSettingsContext";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GymSettingsProvider>
      <AuthProvider>
        <PlansProvider>
          <NotificationsProvider>
            <MembersProvider>
              <TrainersProvider>
                <PaymentsProvider>
                  <AttendanceProvider>
                    {children}
                  </AttendanceProvider>
                </PaymentsProvider>
              </TrainersProvider>
            </MembersProvider>
          </NotificationsProvider>
        </PlansProvider>
      </AuthProvider>
    </GymSettingsProvider>
  );
}
