"use client";

import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme";
import { MainLayout } from "../components/MainLayout";
import { UserAuthContextProvider, useUserAuth } from "@/contexts/UserAuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import GradientCircularProgress from "@/components/LoadingSpinner";
import LogIn from "./login/page";
import { SessionListenerProvider } from "@/contexts/SessionListenerContext";
import PopUpComponent from "@/components/PopUp";

function AuthenticatedContent({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUserAuth();

  if (!isLoaded) {
    return <GradientCircularProgress />;
  }

  return user ? (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  ) : (
    <LogIn />
  );
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <UserAuthContextProvider>
        <AuthenticatedContent>
          <SessionListenerProvider>
            {children}
            <PopUpComponent />
          </SessionListenerProvider>
        </AuthenticatedContent>
      </UserAuthContextProvider>
    </ThemeProvider>
  );
}
