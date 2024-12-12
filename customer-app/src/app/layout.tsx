"use client";
import React, { useState } from "react";
import "./globals.css";
import AuthProvider from "@/contexts/AuthContext";
import { Box, Typography, IconButton, SwipeableDrawer, List, ListItem, ListItemText, ListItemIcon } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SettingsIcon from "@mui/icons-material/Settings";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import HomeIcon from '@mui/icons-material/Home';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import CategoryIcon from '@mui/icons-material/Category';
import PersonIcon from '@mui/icons-material/Person';
import Link from "next/link";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open: boolean) => {
    setDrawerOpen(open);
  };

  const drawerList = () => (
    <Box sx={{ width: 250, display: 'flex', height: '90vh', flexDirection: 'column', justifyContent: 'space-between' }} role="presentation" onClick={() => toggleDrawer(false)} onKeyDown={() => toggleDrawer(false)}>
      <List>
        <Link href="/home">
          <ListItem
            key="Home"
            component="button"
            sx={{
              width: "100%",
              borderRadius: 1,
              '&:active': {
                transform: 'scale(0.98)', // Shrink on click
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', // Click shadow
              },
            }}
          >
            <ListItemIcon>
              <HomeIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Home" />
          </ListItem>
        </Link>

        <Link href="/menu">
          <ListItem
            key="Menu"
            component="button"
            sx={{
              width: "100%",
              borderRadius: 1,
              '&:active': {
                transform: 'scale(0.98)', // Shrink on click
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', // Click shadow
              },
            }}
          >
            <ListItemIcon>
              <RestaurantMenuIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Menu" />
          </ListItem>
        </Link>

        <Link href="/categories">
          <ListItem
            key="Categories"
            component="button"
            sx={{
              width: "100%",
              borderRadius: 1,
              '&:active': {
                transform: 'scale(0.98)', // Shrink on click
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', // Click shadow
              },
            }}
          >
            <ListItemIcon>
              <CategoryIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Categories" />
          </ListItem>
        </Link>

        <Link href="/account">
          <ListItem
            key="Account"
            component="button"
            sx={{
              width: "100%",
              borderRadius: 1,
              '&:active': {
                transform: 'scale(0.98)', // Shrink on click
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', // Click shadow
              },
            }}
          >
            <ListItemIcon>
              <PersonIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Account" />
          </ListItem>
        </Link>
      </List>

      {/* Add new items at the bottom */}
      <List sx={{ marginTop: "auto" }}>
        <Link href="/settings">
          <ListItem
            key="Settings"
            component="button"
            sx={{
              width: "100%",
              borderRadius: 1,
              '&:active': {
                transform: 'scale(0.98)', // Shrink on click
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', // Click shadow
              },
            }}
          >
            <ListItemIcon>
              <SettingsIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Settings" />
          </ListItem>
        </Link>

        <Link href="/logout">
          <ListItem
            key="Logout"
            component="button"
            sx={{
              width: "100%",
              borderRadius: 1,
              '&:active': {
                transform: 'scale(0.98)', // Shrink on click
                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', // Click shadow
              },
            }}
          >
            <ListItemIcon>
              <ExitToAppIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        </Link>
      </List>
    </Box>
  );

  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet"/>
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
                {/* Menu Icon to open drawer */}
                <IconButton sx={{ color: "white" }} onClick={() => toggleDrawer(true)}>
                  <MenuIcon />
                </IconButton>
                <Typography
                  sx={{
                    fontFamily: "Saira, sans-serif",
                    color: "white",
                    textAlign: "center",
                  }}
                  variant="h4"
                >
                  ServEase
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
                bottom: -2,
                height: "8%",
                backgroundColor: "#462B9C",
                zIndex: 10,
                display: "flex",
                flexDirection: "row",
                padding: 2,
              }}
            >
              <Typography sx={{ fontFamily: "Saira, sans-serif", color: "white" }} variant="h5">
                ServEase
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

          {/* Swipeable Drawer */}
          <SwipeableDrawer
            anchor="left"
            open={drawerOpen}
            onClose={() => toggleDrawer(false)}
            onOpen={() => toggleDrawer(true)}
            sx={{
              width: 250,
              flexShrink: 0,
            }}
          >
            {drawerList()}
          </SwipeableDrawer>
        </AuthProvider>
      </body>
    </html>
  );
}
