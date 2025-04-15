"use client";
import React, { useEffect, useState } from 'react';
import "./globals.css";
import AuthProvider from "@/contexts/AuthContext";
import { CartProvider } from '../contexts/cartContext';
import TableSessionProvider from '@/contexts/TableSessionContext';
import LayoutMain from '@/components/LayoutMain';
import { generateToken } from './firebase/config';
import { AiChatProvider } from '@/contexts/AIChatContext';
import useSettings from "@/hooks/settings/useSettings";
import { CssBaseline } from '@mui/material';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  useEffect(() => {
    generateToken();
  }, []);

  const fetchSettings = useSettings();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await fetchSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2");
      if (settings) {
        setIsDarkMode(settings.darkMode);
      }
    };

    loadSettings();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.body.style.backgroundColor = "#000000";
      document.body.style.color = "#ffffff";
    } else {
      document.body.style.backgroundColor = "#ffffff";
      document.body.style.color = "#000000";
    }
  }, [isDarkMode]);

  return (
    <html lang="en">
      <head>
        <title>SERVEESE</title>
        <link rel="icon" href="/favicon.png" />
        <link href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          <TableSessionProvider>
            <CartProvider>
              <AiChatProvider>
                <LayoutMain>
                  <CssBaseline />
                  {children}
                </LayoutMain>
              </AiChatProvider>
            </CartProvider>
          </TableSessionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
