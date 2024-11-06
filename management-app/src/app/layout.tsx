import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from '@mui/material/styles';
import theme from "./theme";
import { MainLayout } from "./layout/MainLayout";
import { UserAuthContextProvider } from "@/contexts/UserAuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";



export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#EFF2FB]">
        <ThemeProvider theme={theme}>
          <UserAuthContextProvider>
          <ProtectedRoute>
            <MainLayout>
              {children}
            </MainLayout>
          </ProtectedRoute>
          </UserAuthContextProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

