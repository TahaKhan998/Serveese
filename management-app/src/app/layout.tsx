"use client";
import "./globals.css";
import { ThemeProvider } from '@mui/material/styles';
import theme from "./theme";
import { MainLayout } from "../components/MainLayout";
import { UserAuthContextProvider, useUserAuth } from "@/contexts/UserAuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import React from "react";
import GradientCircularProgress from "@/components/LoadingSpinner";
import LogIn from "./login/page";
import { SessionListenerProvider } from "@/contexts/SessionListenerContext";
import PopUpComponent from "@/components/PopUp";
import { Box } from "@mui/material";

// Component to render authenticated content
function AuthenticatedContent({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUserAuth();

  if (!isLoaded) {
    return <GradientCircularProgress />
  }

  return user ? (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  ) : (
    <LogIn />
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#EFF2FB] overflow-hidden">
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
      </body>
    </html>
  );
}
