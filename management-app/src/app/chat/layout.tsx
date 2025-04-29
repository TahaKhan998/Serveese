"use client";

import React from "react";
import { Box, Divider } from "@mui/material";
import { ChatList } from "@/components/communication/ChatList";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        height: "calc(100vh - 130px)",
        overflow: "hidden", // ← hide the browser scrollbar
        bgcolor: "background.default",
      }}
    >
      {/* Left column */}
      <Box
        sx={{
          width: 300,
          borderRight: 1,
          borderColor: "divider",
          overflowY: "auto", // ← only this pane scrolls
          bgcolor: "background.paper",
        }}
      >
        <ChatList />
      </Box>

      <Divider orientation="vertical" flexItem />

      {/* Right column */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden", // ← browser won’t scroll this pane
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
