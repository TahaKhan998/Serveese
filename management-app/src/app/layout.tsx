"use client";
import localFont from "next/font/local";
import "./globals.css";
import { UserAuthContextProvider } from "@/contexts/UserAuthContext";
import { ThemeProvider } from '@mui/material/styles';
import theme from "./theme";
import { MainLayout } from "./layout/MainLayout";



const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});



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
            <MainLayout>
              {children}
            </MainLayout>
          </UserAuthContextProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

