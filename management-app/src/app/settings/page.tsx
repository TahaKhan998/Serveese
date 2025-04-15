"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Divider,
  Stack,
  Snackbar,
  Alert,
  Avatar,
  InputAdornment,
  Grid,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import LockIcon from "@mui/icons-material/Lock";
import { useUserAuth } from "@/contexts/UserAuthContext";
import HelpBubble from "@/components/HelpBubble";

export default function SettingsPage() {
  const {
    authEmployee,
    isLoaded,
    updateEmployeeNameAndPhone,
    updateUserPassword,
  } = useUserAuth();

  const [displayName, setDisplayName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  useEffect(() => {
    if (isLoaded && authEmployee) {
      setDisplayName(authEmployee.employeeName || "");
      setPhoneNo(authEmployee.employeePhoneNo || "");
    }
  }, [authEmployee, isLoaded]);

  if (!isLoaded) {
    return (
      <Typography sx={{ mt: 8, textAlign: "center" }}>Loading...</Typography>
    );
  }
  if (!authEmployee) {
    return (
      <Typography sx={{ mt: 8, textAlign: "center" }}>
        No user is currently logged in.
      </Typography>
    );
  }

  const handleUpdateProfile = async () => {
    try {
      await updateEmployeeNameAndPhone(displayName, phoneNo);
      setSnackbarMessage("Profile updated!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Error updating profile");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  const handleUpdatePassword = async () => {
    try {
      if (!currentPassword || !newPassword) {
        throw new Error("Please fill out both password fields");
      }
      await updateUserPassword(currentPassword, newPassword);
      setSnackbarMessage("Password updated!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Error updating password");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  const headerColor = "#462B9C";
  const headerHover = "#36207E";

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, pt: { xs: 6, md: 10 } }}>
      <Grid container spacing={4}>
        {/* PROFILE CARD */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: 4, overflow: "visible" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                p: 2,
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12,
                backgroundColor: headerColor,
                color: "#fff",
              }}
            >
              <Avatar sx={{ bgcolor: "#fff", color: headerColor }}>
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                  Profile Info
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  Update your personal details
                </Typography>
              </Box>
            </Box>
            <Divider />
            <CardContent>
              <Stack spacing={3}>
                <TextField
                  label="Display Name"
                  variant="outlined"
                  size="medium"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Phone Number"
                  variant="outlined"
                  size="medium"
                  value={phoneNo}
                  onChange={(e) => setPhoneNo(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleUpdateProfile}
                  sx={{
                    textTransform: "none",
                    fontWeight: "bold",
                    py: 1.5,
                    borderRadius: 2,
                    backgroundColor: headerColor,
                    "&:hover": {
                      backgroundColor: headerHover,
                      transform: "scale(1.03)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  Save Profile
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* SECURITY CARD */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: 4, overflow: "visible" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                p: 2,
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12,
                backgroundColor: headerColor,
                color: "#fff",
              }}
            >
              <Avatar sx={{ bgcolor: "#fff", color: headerColor }}>
                <LockIcon />
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                  Account Security
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  Update your password
                </Typography>
              </Box>
            </Box>
            <Divider />
            <CardContent>
              <Stack spacing={3}>
                <TextField
                  label="Current Password"
                  type="password"
                  variant="outlined"
                  size="medium"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="New Password"
                  type="password"
                  variant="outlined"
                  size="medium"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleUpdatePassword}
                  sx={{
                    textTransform: "none",
                    fontWeight: "bold",
                    py: 1.5,
                    borderRadius: 2,
                    backgroundColor: headerColor,
                    "&:hover": {
                      backgroundColor: headerHover,
                      transform: "scale(1.03)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  Update Password
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* SNACKBAR */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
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
      <HelpBubble message={
        "Welcome to the Settings page!\\n" +
        "Here you can update your personal information like name or phone number, and change your password to keep your account secure.\\n" +
        "Make sure your details are always up to date!"
      } />
    </Box>
  );
}
