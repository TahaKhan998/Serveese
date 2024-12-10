"use client";
import React from "react";
import "./globals.css";
import AuthProvider from "@/contexts/AuthContext";
import { Box, Typography, IconButton } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import MicIcon from "@mui/icons-material/Mic";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import Link from "next/link";

// This is the updated RootLayout component with header and footer
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Preahvihear&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              minHeight: "100vh",
            }}
          >
            {/* Sticky Header */}
            <Box
              sx={{
                position: "sticky",
                top: 0,
                height: "8%",
                backgroundColor: "#462B9C",
                zIndex: 10,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 1,
                  height: "100%",
                }}
              >
                <IconButton sx={{ color: "white" }}>
                  <MenuIcon />
                </IconButton>
                <Typography
                  sx={{
                    fontFamily: "Preahvihear, sans-serif",
                    color: "white",
                    textAlign: "center",
                  }}
                  variant="h4"
                >
                  ServeEase
                </Typography>
                <IconButton sx={{ color: "white" }}>
                  <AccountCircleIcon />
                </IconButton>
              </Box>
            </Box>

            {/* Main Content Section */}
            <Box sx={{ flex: 1, overflowY: "auto" }}>
              {children}
            </Box>

            {/* Sticky Footer */}
            <Box
              sx={{
                position: "sticky",
                bottom: 0,
                height: "8%",
                backgroundColor: "#462B9C",
                zIndex: 10,
                display: "flex",
                flexDirection: "row",
                padding: 2,
              }}
            >
              <Typography sx={{ fontFamily: "Preahvihear, sans-serif", color: "white" }} variant="h5">
                ServeEase
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", marginLeft: "auto", marginRight: 2 }}>
                <Typography sx={{ color: "white" }} variant="body2">
                  Privacy Policy
                </Typography>
                <Typography sx={{ color: "white" }} variant="body2">
                  Need Help?
                </Typography>
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", marginLeft: 1 }}>
                <Typography sx={{ color: "white" }} variant="body2">
                  About Us
                </Typography>
                <Typography sx={{ color: "white" }} variant="body2">
                  Contact Us
                </Typography>
              </Box>
            </Box>
          </Box>
        </AuthProvider>
      </body>
    </html>
  );
}
