"use client";
import React, { createContext, useState, useContext } from "react";
import AuthProvider, { useAuth } from "@/contexts/AuthContext";
import {
  Box,
  Typography,
  IconButton,
  SwipeableDrawer,
  List,
  ListItem,
  ListItemText,
  Button,
  ListItemIcon,
  Badge,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import SettingsIcon from "@mui/icons-material/Settings";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import HomeIcon from "@mui/icons-material/Home";
import PersonIcon from "@mui/icons-material/Person";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Avatar from "../../public/lotties/Avatar.json";
import anon_avatar from "../../public/lotties/anon_avatar.json";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import FavoriteIcon from "@mui/icons-material/Favorite";
import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/cartContext";
import LoginIcon from "@mui/icons-material/Login";

const AvatarOptions = {
  animationData: Avatar,
  loop: true,
  autoplay: true,
};

const AnonAvatarOptions = {
  animationData: anon_avatar,
  loop: false,
  autoplay: true,
};

export default function LayoutMain({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { user } = useAuth();

  const { cart } = useCart();

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleDrawer = (open: boolean) => {
    setDrawerOpen(open);
  };

  const handleFavorites = () => {
    const userID = 123;
    router.push(`/loyalty`);
  };

  const drawerList = () => (
    <Box
      sx={{
        width: 250,
        display: "flex",
        height: "90vh",
        flexDirection: "column",
        justifyContent: "space-between",
        paddingTop: 2,
      }}
      role="presentation"
      onClick={() => toggleDrawer(false)}
      onKeyDown={() => toggleDrawer(false)}
    >
      {isMounted && (
        <Box
          sx={{
            padding: 2,
            textAlign: "center",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
          }}
          key="avatar"
        >
          {user ? (
            <Lottie
              animationData={AvatarOptions.animationData}
              loop={AvatarOptions.loop}
              autoplay={AvatarOptions.autoplay}
              style={{ width: 150, height: 150 }}
            />
          ) : (
            <Lottie
              animationData={AnonAvatarOptions.animationData}
              loop={AnonAvatarOptions.loop}
              autoplay={AnonAvatarOptions.autoplay}
              style={{ width: 150, height: 150 }}
            />
          )}
          <Typography
            sx={{
              fontFamily: "Saira, sans-serif",
              color: "black",
              textAlign: "center",
            }}
            variant="h6"
          >
            {user ? "Welcome Amir!" : "Welcome 😊"}
          </Typography>
        </Box>
      )}
      <List>
        <Button
          variant="text"
          sx={{ width: "100%", color: "black" }}
          onClick={() => router.push("/home")}
        >
          <ListItem
            key="Home"
            sx={{
              width: "100%",
              borderRadius: 1,
              "&:active": {
                transform: "scale(0.98)",
                boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
              },
            }}
          >
            <ListItemIcon>
              <HomeIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Home" />
          </ListItem>
        </Button>

        <Button
          variant="text"
          sx={{ width: "100%", color: "black" }}
          onClick={() => router.push("/categories")}
        >
          <ListItem
            key="Menu"
            sx={{
              width: "100%",
              borderRadius: 1,
              "&:active": {
                transform: "scale(0.98)",
                boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
              },
            }}
          >
            <ListItemIcon>
              <FastfoodIcon sx={{ color: "#462B9C" }} />
            </ListItemIcon>
            <ListItemText primary="Menu" />
          </ListItem>
        </Button>
        {user && (
          <>
            <Button
              variant="text"
              sx={{ width: "100%", color: "black" }}
              onClick={() => router.push("/myorders")}
            >
              <ListItem
                key="Orders"
                sx={{
                  width: "100%",
                  borderRadius: 1,
                  "&:active": {
                    transform: "scale(0.98)",
                    boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <ListItemIcon>
                  <DriveFileMoveIcon sx={{ color: "#462B9C" }} />
                </ListItemIcon>
                <ListItemText primary="My Orders" />
              </ListItem>
            </Button>

            <Button
              variant="text"
              sx={{ width: "100%", color: "black" }}
              onClick={handleFavorites}
            >
              <ListItem
                key="Loyalty"
                sx={{
                  width: "100%",
                  borderRadius: 1,
                  "&:active": {
                    transform: "scale(0.98)",
                    boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <ListItemIcon>
                  <FavoriteIcon sx={{ color: "#462B9C" }} />
                </ListItemIcon>
                <ListItemText primary="Loyalty" />
              </ListItem>
            </Button>
          </>
        )}
      </List>

      {/* Add new items at the bottom */}
      <List sx={{ marginTop: "auto" }}>
        {user && (
          <Button
            variant="text"
            sx={{ width: "100%", color: "black" }}
            onClick={() => router.push("/settings")}
          >
            <ListItem
              key="Settings"
              sx={{
                width: "100%",
                borderRadius: 1,
                "&:active": {
                  transform: "scale(0.98)",
                  boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                },
              }}
            >
              <ListItemIcon>
                <SettingsIcon sx={{ color: "#462B9C" }} />
              </ListItemIcon>
              <ListItemText primary="Settings" />
            </ListItem>
          </Button>
        )}
        {user ? (
          <Button
            variant="text"
            sx={{ width: "100%", color: "black" }}
            onClick={() => router.push("/logout")}
          >
            <ListItem
              key="Logout"
              sx={{
                width: "100%",
                borderRadius: 1,
                "&:active": {
                  transform: "scale(0.98)",
                  boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                },
              }}
            >
              <ListItemIcon>
                <ExitToAppIcon sx={{ color: "#462B9C" }} />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItem>
          </Button>
        ) : (
          <Button
            variant="text"
            sx={{ width: "100%", color: "black" }}
            onClick={() => router.push("/login")}
          >
            <ListItem
              key="Login"
              sx={{
                width: "100%",
                borderRadius: 1,
                "&:active": {
                  transform: "scale(0.98)",
                  boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                },
              }}
            >
              <ListItemIcon>
                <LoginIcon sx={{ color: "#462B9C" }} />
              </ListItemIcon>
              <ListItemText primary="Login" />
            </ListItem>
          </Button>
        )}
      </List>
    </Box>
  );

  return (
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
          <IconButton
            sx={{ color: "white" }}
            onClick={() => toggleDrawer(true)}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            sx={{
              fontFamily: "Oswald, sans-serif",
              color: "white",
              textAlign: "center",
            }}
            variant="h4"
          >
            SERVEESE
          </Typography>
          {user ? (
            <IconButton
              onClick={() => router.push(`/mycart`)}
              sx={{ color: "white" }}
            >
              <Badge badgeContent={totalItems} color="secondary">
                <ShoppingBasketIcon />
              </Badge>
            </IconButton>
          ) : (
            <IconButton
              onClick={() => router.push(`/login`)}
              sx={{ color: "white" }}
            >
              <LoginIcon />
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Main Content Section */}
      <Box sx={{ flex: 1, overflowY: "auto" }}>{children}</Box>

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
          justifyContent: 'space-around',
          padding: 2,
        }}
      >
        <Typography
          sx={{ fontFamily: "Oswald, sans-serif", color: "white" }}
          variant="h5"
        >
          SERVEESE
        </Typography>
        {!user ? (
        <Button
          onClick={() => router.push("/signup")}
          sx={{ fontFamily: "Oswald, sans-serif",fontWeight: 'bolder', color: "#462B9C", paddingLeft:2, paddingRight:2, backgroundColor: 'white' }}
        >
          Register Now
        </Button>) : (
        <Button
          onClick={() => router.push("/faq")}
          sx={{ fontFamily: "Oswald, sans-serif",fontWeight: 'bolder', color: "#462B9C", paddingLeft:2, paddingRight:2, backgroundColor: 'white' }}
        >
          Support 🎧
        </Button>
        )}
        {/* <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            marginLeft: "auto",
            marginRight: 2,
          }}
        >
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
        </Box> */}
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
    </Box>
  );
}
