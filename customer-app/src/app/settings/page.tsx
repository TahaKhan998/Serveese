"use client";

import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Switch,
  List,
  ListItem,
  ListItemText,
  Card,
  CardHeader,
  CardContent,
  Button,
  TextField,
  Snackbar,
  Alert,
  Divider,
  Stack,
} from "@mui/material";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

import useSettings from "@/hooks/settings/useSettings";
import useUpdateSettings from "@/hooks/settings/useUpdateSettings";
import useAccountSettings from "@/hooks/user/useAccountSettings";
import { auth, db } from "@/app/firebase/config";

const buttonStyle = {
  width: "200px",
  height: "50px",
  fontWeight: "bold",
  textTransform: "none" as const,
  backgroundColor: "#5E2DBF",
  color: "#fff",
  "&:hover": {
    backgroundColor: "#4a1fa3",
  },
};

const SettingsPage = () => {
  // Firestore toggles
  const [darkMode, setDarkMode] = useState(false);
  const [loyaltyOffers, setLoyaltyOffers] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState(false);
  const [showCalories, setShowCalories] = useState(false);

  const fetchSettings = useSettings();
  const updateSettings = useUpdateSettings();
  const customerId = "M3E7fZ8LhWZIL4uhb8msP58qq7V2";

  useEffect(() => {
    const loadSettings = async () => {
      if (!customerId) return;
      const fetchedSettings = await fetchSettings(customerId);
      if (fetchedSettings) {
        setDarkMode(fetchedSettings.darkMode);
        setLoyaltyOffers(fetchedSettings.loyaltyOffers);
        setOrderUpdates(fetchedSettings.orderUpdates);
        setShowCalories(fetchedSettings.showCalories);
      }
    };
    loadSettings();
  }, [fetchSettings, customerId]);

  // Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  const showSuccessToast = (msg: string) => {
    setSnackbarMessage(msg);
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };
  const showErrorToast = (msg: string) => {
    setSnackbarMessage(msg);
    setSnackbarSeverity("error");
    setSnackbarOpen(true);
  };

  // Toggles
  const handleThemeChange = (checked: boolean) => {
    setDarkMode(checked);
    document.body.style.backgroundColor = checked ? "#000" : "#fff";
    document.body.style.color = checked ? "#fff" : "#000";
    updateSettings(customerId, "darkMode", checked);
    showSuccessToast("Dark mode updated!");
  };
  const handleLoyaltyOffersChange = (checked: boolean) => {
    setLoyaltyOffers(checked);
    updateSettings(customerId, "loyaltyOffers", checked);
    showSuccessToast("Loyalty offers updated!");
  };
  const handleOrderUpdatesChange = (checked: boolean) => {
    setOrderUpdates(checked);
    updateSettings(customerId, "orderUpdates", checked);
    showSuccessToast("Order updates preference updated!");
  };
  const handleShowCaloriesChange = (checked: boolean) => {
    setShowCalories(checked);
    updateSettings(customerId, "showCalories", checked);
    showSuccessToast("Calories display preference updated!");
  };

  // Auth-based
  const { changeUsername, changeAvatar, changePassword, changePhoneNumber } =
    useAccountSettings();

  const [originalUsername, setOriginalUsername] = useState("");
  const [username, setUsername] = useState("");

  const [originalPhoneNumber, setOriginalPhoneNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [editingUsername, setEditingUsername] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);

  // For a URL-based avatar
  const [originalAvatarUrl, setOriginalAvatarUrl] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const name = user.displayName || "";
        setUsername(name);
        setOriginalUsername(name);

        // phone + avatar from Firestore
        const docRef = doc(db, "users", user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.phoneNumber) {
            setPhoneNumber(data.phoneNumber);
            setOriginalPhoneNumber(data.phoneNumber);
          }
          if (data.avatarUrl) {
            setAvatarUrl(data.avatarUrl);
            setOriginalAvatarUrl(data.avatarUrl);
          }
        }
      }
    });
    return () => unsub();
  }, []);

  const toggleEditUsername = () => setEditingUsername((prev) => !prev);
  const toggleEditPhone = () => setEditingPhone((prev) => !prev);

  // Update logic
  const handleUsernameUpdate = async () => {
    if (username.trim() === originalUsername) {
      showErrorToast("No changes made to username!");
      return;
    }
    if (!username.trim()) {
      showErrorToast("Username cannot be empty!");
      return;
    }
    try {
      await changeUsername(username);
      showSuccessToast("Username updated successfully!");
      setOriginalUsername(username);
      setEditingUsername(false);
    } catch (err: any) {
      showErrorToast(err.message || "Error updating username");
    }
  };

  const handleAvatarUpdate = async () => {
    if (avatarUrl.trim() === originalAvatarUrl) {
      showErrorToast("No changes made to avatar URL!");
      return;
    }
    if (!avatarUrl.trim()) {
      showErrorToast("Avatar URL cannot be empty!");
      return;
    }
    try {
      await changeAvatar(avatarUrl); // pass the string to your hook
      showSuccessToast("Avatar updated successfully via URL!");
      setOriginalAvatarUrl(avatarUrl);
    } catch (err: any) {
      showErrorToast(err.message || "Error updating avatar");
    }
  };

  const handlePhoneUpdate = async () => {
    if (phoneNumber.trim() === originalPhoneNumber) {
      showErrorToast("No changes made to phone number!");
      return;
    }
    if (!phoneNumber.trim()) {
      showErrorToast("Phone number cannot be empty!");
      return;
    }
    try {
      await changePhoneNumber(phoneNumber);
      showSuccessToast("Phone number updated successfully!");
      setOriginalPhoneNumber(phoneNumber);
      setEditingPhone(false);
    } catch (err: any) {
      showErrorToast(err.message || "Error updating phone number");
    }
  };

  const handlePasswordUpdate = async () => {
    if (!currentPassword.trim() || !newPassword.trim()) {
      showErrorToast("Both password fields are required!");
      return;
    }
    try {
      await changePassword(currentPassword, newPassword);
      showSuccessToast("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      showErrorToast(err.message || "Error updating password");
    }
  };

  // Dark mode card style
  const cardStyle = {
    mb: 4,
    boxShadow: 3,
    backgroundColor: darkMode ? "#2C2C2C" : "#fff",
    color: darkMode ? "#fff" : "#000",
  };
  const headerStyle = {
    color: darkMode ? "#fff" : "#000",
    "& .MuiCardHeader-subheader": {
      color: darkMode ? "#ccc" : "#555",
    },
  };

  // For the text fields in dark mode
  const textFieldDarkMode = {
    "& .MuiOutlinedInput-root": {
      backgroundColor: darkMode ? "#444" : "#fff",
      "& fieldset": {
        borderColor: darkMode ? "#fff" : undefined,
      },
      "&:hover fieldset": {
        borderColor: darkMode ? "#ddd" : undefined,
      },
      "&.Mui-focused fieldset": {
        borderColor: darkMode ? "#fff" : undefined,
      },
    },
    "& .MuiOutlinedInput-input": {
      color: darkMode ? "#ddd" : "#000",
    },
    // Remove label, rely on placeholders
    "& .MuiInputLabel-root": {
      display: "none",
    },
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 8 }}>
      {/* ---------- USER PREFERENCES ---------- */}
      <Card sx={cardStyle}>
        <CardHeader
          title="User Preferences"
          subheader="Customize your in-app preferences"
          sx={headerStyle}
        />
        <CardContent>
          <List>
            <ListItem
              secondaryAction={
                <Switch
                  checked={darkMode}
                  onChange={(e) => handleThemeChange(e.target.checked)}
                />
              }
            >
              <ListItemText primary="Dark Mode" />
            </ListItem>
            <Divider sx={{ borderColor: darkMode ? "#555" : undefined }} />
            <ListItem
              secondaryAction={
                <Switch
                  checked={orderUpdates}
                  onChange={(e) => handleOrderUpdatesChange(e.target.checked)}
                />
              }
            >
              <ListItemText primary="Order Updates" />
            </ListItem>
            <Divider sx={{ borderColor: darkMode ? "#555" : undefined }} />
            <ListItem
              secondaryAction={
                <Switch
                  checked={loyaltyOffers}
                  onChange={(e) => handleLoyaltyOffersChange(e.target.checked)}
                />
              }
            >
              <ListItemText primary="Loyalty Offers" />
            </ListItem>
            <Divider sx={{ borderColor: darkMode ? "#555" : undefined }} />
            <ListItem
              secondaryAction={
                <Switch
                  checked={showCalories}
                  onChange={(e) => handleShowCaloriesChange(e.target.checked)}
                />
              }
            >
              <ListItemText primary="Show Calories" />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      {/* ---------- ACCOUNT SETTINGS ---------- */}
      <Card sx={cardStyle}>
        <CardHeader
          title="Account Settings"
          subheader="Update your account information"
          sx={headerStyle}
        />
        <CardContent>
          {/* Spacing between input and button => 'spacing={2}' */}
          <Typography variant="h6" sx={{ mb: 1 }}>
            Username
          </Typography>
          <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
            <TextField
              placeholder="Your Username"
              variant="outlined"
              size="small"
              disabled={!editingUsername}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={textFieldDarkMode}
            />
            {!editingUsername ? (
              <Button
                variant="contained"
                sx={buttonStyle}
                onClick={(e) => setEditingUsername(true)}
              >
                Change Username
              </Button>
            ) : (
              <Button
                variant="contained"
                sx={buttonStyle}
                onClick={handleUsernameUpdate}
              >
                Update
              </Button>
            )}
          </Stack>

          <Typography variant="h6" sx={{ mb: 1 }}>
            Avatar URL
          </Typography>
          <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
            <TextField
              placeholder="http://..."
              variant="outlined"
              size="small"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              sx={textFieldDarkMode}
            />
            <Button
              variant="contained"
              sx={buttonStyle}
              onClick={handleAvatarUpdate}
            >
              Update
            </Button>
          </Stack>

          <Typography variant="h6" sx={{ mb: 1 }}>
            Phone Number
          </Typography>
          <Stack direction="column" spacing={2} sx={{ mb: 3 }}>
            <TextField
              placeholder="(XXX) XXX-XXXX"
              variant="outlined"
              size="small"
              disabled={!editingPhone}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              sx={textFieldDarkMode}
            />
            {!editingPhone ? (
              <Button
                variant="contained"
                sx={buttonStyle}
                onClick={(e) => setEditingPhone(true)}
              >
                Change Phone Number
              </Button>
            ) : (
              <Button
                variant="contained"
                sx={buttonStyle}
                onClick={handlePhoneUpdate}
              >
                Update
              </Button>
            )}
          </Stack>

          <Typography variant="h6" sx={{ mb: 1 }}>
            Change Password
          </Typography>
          <Stack direction="column" spacing={2}>
            <TextField
              placeholder="Current Password"
              type="password"
              variant="outlined"
              size="small"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              sx={textFieldDarkMode}
            />
            <TextField
              placeholder="New Password"
              type="password"
              variant="outlined"
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              sx={textFieldDarkMode}
            />
            <Button
              variant="contained"
              sx={buttonStyle}
              onClick={handlePasswordUpdate}
            >
              Update Password
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Snackbar */}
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
    </Container>
  );
};

export default SettingsPage;
