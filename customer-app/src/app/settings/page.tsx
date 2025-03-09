"use client";

import React, { useState, useEffect } from "react";
import { Container, Typography, Switch, List, ListItem, ListItemText } from "@mui/material";
import useSettings from "@/hooks/settings/useSettings";
import useUpdateSettings from "@/hooks/settings/useUpdateSettings";

const SettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [loyaltyOffers, setLoyaltyOffers] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState(false);
  const [showCalories, setShowCalories] = useState(false);

  const fetchSettings = useSettings();
  const updateSettings = useUpdateSettings();

  useEffect(() => {
    const customerId = "M3E7fZ8LhWZIL4uhb8msP58qq7V2";
    const loadSettings = async () => {
      const fetchedSettings = await fetchSettings(customerId);
      if (fetchedSettings) {
        setDarkMode(fetchedSettings.darkMode);
        setLoyaltyOffers(fetchedSettings.loyaltyOffers);
        setOrderUpdates(fetchedSettings.orderUpdates);
        setShowCalories(fetchedSettings.showCalories);
      }
    };
    loadSettings();
  }, [fetchSettings]);

  const handleThemeChange = (newValue: boolean) => {
    setDarkMode(newValue);
    document.body.style.backgroundColor = newValue ? "#000" : "#fff";
    document.body.style.color = newValue ? "#fff" : "#000";

    updateSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2", "darkMode", newValue);
  };

  const handleOrderUpdatesChange = (newValue: boolean) => {
    setOrderUpdates(newValue);

    updateSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2", "orderUpdates", newValue);
  };

  const handleLoyaltyOffersChange = (newValue: boolean) => {
    setLoyaltyOffers(newValue);

    updateSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2", "loyaltyOffers", newValue);
  };

  const handleShowCaloriesChange = (newValue: boolean) => {
    setShowCalories(newValue);

    updateSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2", "showCalories", newValue);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <List>
        <ListItem secondaryAction={<Switch checked={darkMode} onChange={(e) => handleThemeChange(e.target.checked)} />}
         sx={{
          padding: "12px 16px",
          marginY: "8px",
        }}>
          <ListItemText primary="Dark Mode" />
        </ListItem>
        <ListItem secondaryAction={<Switch checked={orderUpdates} onChange={(e) => handleOrderUpdatesChange(e.target.checked)} />}
         sx={{
          borderTop: "1px solid rgba(94, 45, 191, 0.22)",
          padding: "12px 16px",
          marginY: "8px",
        }}>
          <ListItemText primary="Order Updates" />
        </ListItem>
        <ListItem secondaryAction={<Switch checked={loyaltyOffers} onChange={(e) => handleLoyaltyOffersChange(e.target.checked)} />}
         sx={{
          borderTop: "1px solid rgba(94, 45, 191, 0.22)",
          padding: "12px 16px",
          marginY: "8px",
        }}>
          <ListItemText primary="Loyalty Offers" />
        </ListItem>
        <ListItem secondaryAction={<Switch checked={showCalories} onChange={(e) => handleShowCaloriesChange(e.target.checked)} />}
          sx={{
              borderTop: "1px solid rgba(94, 45, 191, 0.22)",
              padding: "12px 16px",
              marginY: "8px",
            }}>
          <ListItemText primary="Show Calories" />
        </ListItem>
      </List>
    </Container>
  );
};

export default SettingsPage;
