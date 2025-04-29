"use client";
import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Alert,
  Typography,
} from "@mui/material";
import { useUserAuth } from "@/contexts/UserAuthContext";

type Props = {
  restaurantId: string;
  // allow parent to handle add or update
  onAdd: (title: string, body: string, managerId: string) => Promise<any>;
  // Optional: if editing an existing one.
  editing?: {
    id: string;
    initialTitle: string;
    initialBody: string;
    onSave: (id: string, title: string, body: string) => Promise<any>;
    onCancel: () => void;
  };
};

export function AddAnnouncementForm({ restaurantId, onAdd, editing }: Props) {
  const { authEmployee } = useUserAuth();
  const managerId = authEmployee!.employeeID;

  const [title, setTitle] = useState(editing?.initialTitle || "");
  const [body, setBody] = useState(editing?.initialBody || "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (editing) {
      setTitle(editing.initialTitle);
      setBody(editing.initialBody);
    }
  }, [editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!title.trim() || !body.trim()) {
      setError("Both title and body are required.");
      return;
    }

    try {
      if (editing) {
        await editing.onSave(editing.id, title, body);
        editing.onCancel();
      } else {
        await onAdd(title, body, managerId);
        setTitle("");
        setBody("");
      }
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || "Operation failed.");
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, color: "#462B9C" }}>
        {editing ? "Edit Announcement" : "New Announcement"}
      </Typography>
      <Box
        component="form"
        onSubmit={handleSubmit}
        display="flex"
        flexDirection="column"
        gap={2}
      >
        {error && <Alert severity="error">{error}</Alert>}
        {success && (
          <Alert severity="success">
            {editing ? "Saved!" : "Announcement posted!"}
          </Alert>
        )}

        <TextField
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          fullWidth
          required
        />
        <TextField
          label="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          fullWidth
          required
          multiline
          minRows={4}
        />

        <Button
          type="submit"
          variant="contained"
          sx={{
            mt: 1,
            backgroundColor: "#462B9C",
            "&:hover": { backgroundColor: "#36207E" },
          }}
        >
          {editing ? "Save" : "Publish"}
        </Button>

        {editing && (
          <Button onClick={editing.onCancel} sx={{ mt: 1 }}>
            Cancel
          </Button>
        )}
      </Box>
    </Paper>
  );
}
