// src/components/communication/ChatListItem.tsx
"use client";

import React from "react";
import {
  ListItem,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  Badge,
  ListItemText,
  Typography,
  Box,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useLastMessage } from "@/hooks/conversation/useLastMessage";
import type { Employee } from "@/types/common";

interface Props {
  employee: Employee;
  meId: string;
  restaurantId: string;
}

export function ChatListItem({ employee, meId, restaurantId }: Props) {
  const router = useRouter();
  const last = useLastMessage(restaurantId, meId, employee.employeeID);
  const unread = !!last && last.senderId !== meId;

  const timeString = last
    ? last.createdAt.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <ListItem disablePadding divider>
      <ListItemButton
        onClick={() => router.push(`/chat/${employee.employeeID}`)}
        sx={{
          py: 1.5,
          px: 2,
          "&:hover": { backgroundColor: "grey.100" },
        }}
      >
        <ListItemAvatar>
          <Badge color="error" variant="dot" invisible={!unread}>
            <Avatar sx={{ bgcolor: "primary.main" }}>
              {employee.employeeName.charAt(0)}
            </Avatar>
          </Badge>
        </ListItemAvatar>

        <ListItemText
          primary={
            <Typography fontWeight={600}>
              {employee.employeeName} {employee.employeeID}
            </Typography>
          }
          secondary={
            <Typography noWrap color="text.secondary">
              {last?.text ?? "No messages yet"}
            </Typography>
          }
          sx={{ ml: 2 }}
        />

        {timeString && (
          <Box textAlign="right" ml="auto">
            <Typography variant="caption" color="text.secondary">
              {timeString}
            </Typography>
          </Box>
        )}
      </ListItemButton>
    </ListItem>
  );
}
