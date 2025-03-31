"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  TextField,
  Button,
  Divider,
  Stack,
  Snackbar,
  Alert,
} from "@mui/material";

// The custom hook from your context
import { useUserAuth } from "@/contexts/UserAuthContext";

export default function SettingsPage() {
  // Retrieve current user from your useUserAuth() hook
  const { user, isLoaded } = useUserAuth();

  // Local state for text fields
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Snackbar for success/error
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  // Load user data into local state once it's available
  useEffect(() => {
    if (isLoaded && user) {
      setDisplayName(user.displayName || "");
      setEmail(user.email || "");
      setPhotoURL(user.photoURL || "");
    }
  }, [user, isLoaded]);

  // If user data still isn't loaded, show a loading state (optional)
  if (!isLoaded) {
    return (
      <Typography sx={{ mt: 8, textAlign: "center" }}>Loading...</Typography>
    );
  }

  // If loaded but no user is logged in
  if (!user) {
    return (
      <Typography sx={{ mt: 8, textAlign: "center" }}>
        No user is currently logged in.
      </Typography>
    );
  }

  // Profile update handler (stub)
  const handleUpdateProfile = async () => {
    try {
      // e.g. call your logic: changeProfile(displayName, email, photoURL)
      setSnackbarMessage("Profile updated!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Error updating profile");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  // Password update handler (stub)
  const handleUpdatePassword = async () => {
    try {
      if (!currentPassword || !newPassword) {
        throw new Error("Please fill out both password fields");
      }
      // e.g. call: changePassword(currentPassword, newPassword)
      setSnackbarMessage("Password updated!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Error updating password");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  return (
    <Box sx={{ p: 4, pt: 10 }}>
      {/* 2-column layout for the two cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 4,
        }}
      >
        {/* LEFT CARD - Profile Info */}
        <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
          <CardHeader
            title="Profile Info"
            subheader="Update your personal details"
            sx={{ pb: 0 }}
          />
          <Divider />
          <CardContent sx={{ mt: 2 }}>
            <Typography
              variant="subtitle1"
              fontWeight="bold"
              sx={{ mb: 1, color: "text.primary" }}
            >
              Display Name
            </Typography>
            <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
              <TextField
                placeholder="Your username"
                variant="outlined"
                size="small"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                fullWidth
              />
            </Stack>

            <Typography
              variant="subtitle1"
              fontWeight="bold"
              sx={{ mb: 1, color: "text.primary" }}
            >
              Email
            </Typography>
            <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
              <TextField
                placeholder="Your email"
                variant="outlined"
                size="small"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
              />
            </Stack>

            <Typography
              variant="subtitle1"
              fontWeight="bold"
              sx={{ mb: 1, color: "text.primary" }}
            >
              Profile Picture
            </Typography>
            <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
              <TextField
                placeholder="Profile image URL"
                variant="outlined"
                size="small"
                type="url"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                fullWidth
              />
            </Stack>

            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdateProfile}
              sx={{
                textTransform: "none",
                fontWeight: "bold",
                borderRadius: 1,
              }}
            >
              Save Profile
            </Button>
          </CardContent>
        </Card>

        {/* RIGHT CARD - Security (Password) */}
        <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
          <CardHeader
            title="Account Security"
            subheader="Update your password"
            sx={{ pb: 0 }}
          />
          <Divider />
          <CardContent sx={{ mt: 2 }}>
            <Typography
              variant="subtitle1"
              fontWeight="bold"
              sx={{ mb: 1, color: "text.primary" }}
            >
              Change Password
            </Typography>
            <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
              <TextField
                placeholder="Current Password"
                variant="outlined"
                size="small"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                fullWidth
              />
              <TextField
                placeholder="New Password"
                variant="outlined"
                size="small"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                fullWidth
              />
            </Stack>

            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdatePassword}
              sx={{
                textTransform: "none",
                fontWeight: "bold",
                borderRadius: 1,
              }}
            >
              Update Password
            </Button>
          </CardContent>
        </Card>
      </Box>

      {/* SNACKBAR for success/error messages */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2500}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
