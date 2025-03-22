"use client";
import React, { useEffect } from 'react';
import "./globals.css";
import AuthProvider from "@/contexts/AuthContext";
import { CartProvider } from '../contexts/cartContext';
import TableSessionProvider from '@/contexts/TableSessionContext';
import LayoutMain from '@/components/LayoutMain';
import { generateToken } from './firebase/config';
import { AiChatProvider } from '@/contexts/AIChatContext';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  useEffect(() => {
    generateToken();
  }, []);

  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          <TableSessionProvider>
            <CartProvider>
              <AiChatProvider>
                <LayoutMain>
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
