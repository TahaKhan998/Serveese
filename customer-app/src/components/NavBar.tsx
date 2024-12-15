"use client";

import React from "react";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

interface NavBarProps {
  type?: "back" | "menu";
}

const NavBar: React.FC<NavBarProps> = ({ type }) => {
  const pathname = usePathname(); // Get current path

  // Determine type based on the current route if the prop is not provided
  const navType = type || (pathname === "/someSpecificPage" ? "back" : "menu");

  return (
    <AppBar
      position="fixed" // Sticks to the top and takes the full width
      style={{ backgroundColor: "#5E2DBF", width: "100%", left: 0 }}
    >
      <Toolbar>
        <IconButton
          edge="start"
          color="inherit"
          aria-label={navType === "back" ? "back" : "menu"}
        >
          {navType === "back" ? <ArrowBackIcon /> : <MenuIcon />}
        </IconButton>

        <Typography
          variant="h6"
          component="div"
          style={{ flexGrow: 1, textAlign: "center" }}
        >
          ServEase
        </Typography>

        <IconButton edge="end" color="inherit" aria-label="account">
          <AccountCircleIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;
