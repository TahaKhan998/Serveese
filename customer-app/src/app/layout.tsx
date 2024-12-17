"use client";
import React from 'react';
import "./globals.css";
import AuthProvider from "@/contexts/AuthContext";
import { CartProvider } from '../contexts/cartContext';
import TableSessionProvider from '@/contexts/TableSessionContext';
import LayoutMain from '@/components/LayoutMain';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          <CartProvider>
            <TableSessionProvider>
              <LayoutMain>
                {children}
              </LayoutMain>
            </TableSessionProvider>            
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
