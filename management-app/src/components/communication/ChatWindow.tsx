// src/components/communication/ChatWindow.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  IconButton,
  Paper,
  TextField,
  Typography,
  AppBar,
  Toolbar,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SendIcon from "@mui/icons-material/Send";
import { useMessages } from "@/hooks/conversation/useMessages";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useRouter } from "next/navigation";

interface Props {
  peerId: string;
  peerName: string;
  restaurantId: string;
}

export function ChatWindow({ peerId, peerName, restaurantId }: Props) {
  const router = useRouter();
  const { authEmployee } = useUserAuth();
  const meId = authEmployee!.employeeID;

  const { messages, sendMessage } = useMessages(restaurantId, meId, peerId);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const onSend = async () => {
    if (!text.trim()) return;
    await sendMessage(meId, text.trim());
    setText("");
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        flex: 1, // <-- fill parent
        border: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        overflow: "hidden", // <-- prevent outer scroll
      }}
    >
      {/* header */}
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <IconButton edge="start" onClick={() => router.back()}>
            <ArrowBackIcon />
          </IconButton>
          {/* ↓ Just peerName, not “Chat with …” */}
          <Typography variant="h6" sx={{ ml: 2 }}>
            {peerName} ({peerId})
          </Typography>
        </Toolbar>
      </AppBar>

      {/* messages scroll here */}
      <Box
        sx={{
          flex: 1, // <-- take all remaining space
          p: 2,
          overflowY: "auto", // <-- inner scrollbar
          bgcolor: "#f5f5f5",
        }}
      >
        {messages.map((m) => {
          const mine = m.senderId === meId;
          return (
            <Box
              key={m.id}
              sx={{
                display: "flex",
                justifyContent: mine ? "flex-end" : "flex-start",
                mb: 1.5,
              }}
            >
              <Paper
                sx={{
                  p: 1.5,
                  maxWidth: "70%",
                  bgcolor: mine ? "primary.main" : "background.paper",
                  color: mine ? "common.white" : "text.primary",
                }}
              >
                <Typography variant="body1">{m.text}</Typography>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    textAlign: "right",
                    mt: 0.5,
                    opacity: 0.6,
                  }}
                >
                  {m.createdAt.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Typography>
              </Paper>
            </Box>
          );
        })}
        <div ref={bottomRef} />
      </Box>

      {/* input always fixed at bottom */}
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        sx={{
          display: "flex",
          alignItems: "center",
          p: 1,
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <TextField
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          fullWidth
          size="small"
        />
        <IconButton
          onClick={onSend}
          color="primary"
          sx={{ ml: 1 }}
          disabled={!text.trim()}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Box>
  );
}
