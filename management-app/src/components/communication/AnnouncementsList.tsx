import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Divider,
  IconButton,
  Stack,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Announcement } from "@/hooks/announcement/useAnnouncements";
import { AddAnnouncementForm } from "./AddAnnouncementForm";

type Props = {
  announcements: Announcement[];
  isManager: boolean;
  onUpdate: (id: string, title: string, body: string) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
};

export function AnnouncementsList({
  announcements,
  isManager,
  onUpdate,
  onDelete,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!announcements.length) {
    return <Typography>No announcements yet.</Typography>;
  }

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      {announcements.map((a) =>
        editingId === a.id ? (
          <AddAnnouncementForm
            key={a.id}
            restaurantId={""}
            editing={{
              id: a.id,
              initialTitle: a.title,
              initialBody: a.body,
              onSave: onUpdate,
              onCancel: () => setEditingId(null),
            }}
            onAdd={async () => {}}
          />
        ) : (
          <Paper
            key={a.id}
            elevation={2}
            sx={{
              p: 2,
              borderRadius: 2,
              position: "relative",
              "&:hover": { boxShadow: 6 },
              transition: "box-shadow 0.2s",
            }}
          >
            {/* Manager controls */}
            {isManager && (
              <Stack
                direction="row"
                spacing={1}
                sx={{ position: "absolute", top: 8, right: 8 }}
              >
                <IconButton size="small" onClick={() => setEditingId(a.id)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => onDelete(a.id)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            )}

            <Typography
              variant="subtitle1"
              sx={{ fontWeight: "bold", mb: 0.5 }}
            >
              {a.title}
            </Typography>
            <Typography
              variant="caption"
              color="textSecondary"
              sx={{ display: "block", mb: 1 }}
            >
              {new Intl.DateTimeFormat("default", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(a.createdAt)}
            </Typography>
            <Divider sx={{ mb: 1 }} />
            <Typography variant="body1">{a.body}</Typography>
          </Paper>
        )
      )}
    </Box>
  );
}
