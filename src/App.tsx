import AppProviders from "@context/AppProviders";
import AppRoutes from "@routes/AppRoutes";

/**
 * Root application shell.
 * Stays thin: wraps global providers and delegates rendering to the router.
 * Layout (sidebar/topbar) is applied inside routes via a layout wrapper,
 * not here, so auth pages can render without it.
 */
export default function App() {
  return (
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  );
}
