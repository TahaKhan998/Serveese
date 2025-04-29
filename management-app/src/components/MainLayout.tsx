import * as React from "react";
import { styled, useTheme, Theme, CSSObject } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import HomeIcon from "@mui/icons-material/Home";
import FilterFramesIcon from "@mui/icons-material/FilterFrames";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AddToPhotosIcon from "@mui/icons-material/AddToPhotos";
import CategoryIcon from "@mui/icons-material/Category";
import InsightsIcon from "@mui/icons-material/Insights";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { usePathname, useRouter } from "next/navigation";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import {
  Badge,
  Dialog,
  DialogActions,
  DialogContent,
  Menu,
  DialogTitle,
  Button,
  Tooltip,
} from "@mui/material";
import { notificationsDummy, todoListData } from "@/app/data";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import TableBarIcon from "@mui/icons-material/TableBar";
import BadgeIcon from "@mui/icons-material/Badge";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { Notification, Employee, EmployeeStatus } from "@/types/common";
import LoyaltyIcon from "@mui/icons-material/Loyalty";

const drawerWidth = 270;

const icons = [
  <HomeIcon />,
  <FilterFramesIcon />,
  <MenuBookIcon />,
  <AddToPhotosIcon />,
  <CategoryIcon />,
  <NotificationsNoneOutlinedIcon />,
  <ChatBubbleOutlineIcon />,
  <TableBarIcon />,
  <LoyaltyIcon />,
];

const icons2 = [
  <BadgeIcon />,
  <InsightsIcon />,
  <SettingsIcon />,
  <LogoutIcon />,
];

const statusEmployee = ["Available", "Serving", "Break", "Off Duty"];

const statusManager = ["On Duty", "Busy", "Break", "Off Duty"];

type todoType = {
  title: string;
  date: string;
};

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})<AppBarProps>(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  minHeight: "100px",
  "& .MuiToolbar-root": {
    minHeight: "100px",
  },
  variants: [
    {
      props: ({ open }) => open,
      style: {
        marginLeft: drawerWidth,
        width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(["width", "margin"], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      },
    },
  ],
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  paddingTop: "100px",
  height: `100%`,
  variants: [
    {
      props: ({ open }) => open,
      style: {
        ...openedMixin(theme),
        "& .MuiDrawer-paper": {
          ...openedMixin(theme),
          paddingTop: "0px",
          height: `100%`,
          borderBottomRightRadius: "120px",
        },
      },
    },
    {
      props: ({ open }) => !open,
      style: {
        ...closedMixin(theme),
        "& .MuiDrawer-paper": {
          ...closedMixin(theme),
          paddingTop: "0",
          height: `100%`,
          borderBottomRightRadius: "120px",
        },
      },
    },
  ],
}));

const mapStatusForUpload = (
  isEmployee: boolean,
  displayStatus: string
): EmployeeStatus => {
  if (isEmployee) {
    switch (displayStatus) {
      case "Available":
        return "available";
      case "Serving":
        return "serving";
      case "Break":
        return "break";
      case "Off Duty":
        return "off duty";
      default:
        return displayStatus as EmployeeStatus;
    }
  } else {
    // For managers
    switch (displayStatus) {
      case "On Duty":
        return "on Duty";
      case "Busy":
        return "busy";
      case "Break":
        return "break";
      case "Off Duty":
        return "off duty";
      default:
        return displayStatus as EmployeeStatus;
    }
  }
};

const mapStatusForDisplay = (
  isEmployee: boolean,
  storedStatus: EmployeeStatus
): string => {
  if (isEmployee) {
    switch (storedStatus) {
      case "available":
        return "Available";
      case "serving":
        return "Serving";
      case "break":
        return "Break";
      case "off duty":
        return "Off Duty";
      default:
        return storedStatus;
    }
  } else {
    // For managers
    switch (storedStatus) {
      case "on Duty":
        return "On Duty";
      case "busy":
        return "Busy";
      case "break":
        return "Break";
      case "off duty":
        return "Off Duty";
      default:
        return storedStatus;
    }
  }
};

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme();
  const [open, setOpen] = React.useState(true);
  const [personStatus, setPersonStatus] = React.useState<string>(
    localStorage.getItem("personStatus") || "Off"
  );
  const router = useRouter();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [notifications, setNotifications] =
    React.useState<Notification[]>(notificationsDummy);
  const { authEmployee, updateEmployeeStatus, logOut } = useUserAuth();

  const routeTitles: { [key: string]: string } = {
    "/": "Dashboard",
    "/menu": "Menu",
    "/orders": "Orders",
    "/customizations": "Add-ons",
    "/tables": "Tables Management",
    "/loyalty": "Loyalty Program",
    "/employees": "Employee Management",
    "/categories": "Categories",
    "/analytics": "Analytics",
    "/settings": "Settings",
    "/announcements": "Announcements",
  };

  const pathname = usePathname();
  const pageTitle = routeTitles[pathname] || "Dashboard";

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = (id: number) => {
    setNotifications(
      notifications.filter(
        (notification: Notification) => notification.id !== id
      )
    );
  };

  const handleLogout = async () => {
    localStorage.removeItem("personStatus");
    try {
      await logOut();
      router.push("/login");
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const handleChange = async (event: SelectChangeEvent<string>) => {
    const newDisplayStatus = event.target.value;
    localStorage.setItem("personStatus", newDisplayStatus);
    setPersonStatus(newDisplayStatus);
    try {
      await updateEmployeeStatus(
        mapStatusForUpload(
          !!authEmployee?.employeeRole.isEmployee,
          newDisplayStatus
        )
      );
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };
  React.useEffect(() => {
    if (authEmployee) {
      const displayedStatus = mapStatusForDisplay(
        authEmployee.employeeRole.isEmployee,
        authEmployee.employeeStatus
      );
      setPersonStatus(displayedStatus);
      localStorage.setItem("personStatus", displayedStatus);
    }
  }, [authEmployee]);

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-evenly",
            }}
          >
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={[
                {
                  marginRight: 5,
                  width: 70,
                },
                open ? { display: "none" } : { display: "flex" },
              ]}
            >
              <MenuIcon />
            </IconButton>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerClose}
              edge="start"
              sx={[
                {
                  marginRight: 5,
                  width: 70,
                },
                !open ? { display: "none" } : { display: "flex" },
              ]}
            >
              <ChevronLeftIcon />
            </IconButton>
            <Typography
              className="text-purple-800"
              variant="h2"
              component="div"
            >
              {pageTitle}
            </Typography>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div>
              <Tooltip title="Notifications">
                <IconButton
                  onClick={handleOpen}
                  className="hover:bg-gray-100 transition-all"
                >
                  <Badge
                    badgeContent={notifications.length}
                    color="error"
                    max={9}
                    anchorOrigin={{
                      vertical: "top",
                      horizontal: "right",
                    }}
                  >
                    <NotificationsNoneOutlinedIcon
                      fontSize="medium"
                      className="text-blue-600"
                    />
                  </Badge>
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
                PaperProps={{
                  className:
                    "rounded-xl shadow-lg border border-gray-100 w-96 max-h-[500px] overflow-auto",
                }}
              >
                <Box className="p-4 border-b border-gray-200 flex justify-between items-center">
                  <Typography
                    variant="h6"
                    className="font-semibold text-gray-800"
                  >
                    Notifications
                  </Typography>
                  <Typography
                    variant="body2"
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setNotifications([])}
                  >
                    Clear All
                  </Typography>
                </Box>

                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <Box
                      key={notification.id}
                      className="p-4 hover:bg-gray-50 border-b border-gray-100 flex items-center justify-between group"
                    >
                      <Box className="flex items-center space-x-3">
                        <CheckCircleOutlineIcon className="text-green-500" />
                        <Box>
                          <Typography
                            variant="body1"
                            className="font-medium text-gray-800"
                          >
                            {notification.title}
                          </Typography>
                          <Typography variant="body2" className="text-gray-500">
                            {notification.description}
                          </Typography>
                          <Typography
                            variant="caption"
                            className="text-gray-400"
                          >
                            {notification.timestamp}
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        size="small"
                        onClick={() => handleMarkAsRead(notification.id)}
                        variant="outlined"
                        sx={{
                          textTransform: "none",
                          color: "gray",
                          borderColor: "gray",
                          borderRadius: 2,
                          transition: "all 0.3s ease",
                          "&:hover": {
                            color: "red",
                            borderColor: "red",
                            backgroundColor: "#fbeaea",
                          },
                        }}
                      >
                        Read
                      </Button>
                    </Box>
                  ))
                ) : (
                  <Box className="flex flex-col items-center justify-center p-6 space-y-2">
                    <NotificationsNoneOutlinedIcon className="text-gray-400 text-4xl" />
                    <Typography variant="body1" className="text-gray-600">
                      No notifications
                    </Typography>
                  </Box>
                )}
              </Menu>
            </div>
            <FormControl
              sx={{ m: 1, width: 250, marginRight: 8, marginLeft: 8 }}
            >
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                id="status"
                value={personStatus}
                onChange={handleChange}
                input={<OutlinedInput label="Status" />}
              >
                {authEmployee?.employeeRole.isEmployee &&
                  statusEmployee.map((stat) => (
                    <MenuItem key={stat} value={stat}>
                      {stat}
                    </MenuItem>
                  ))}
                {authEmployee?.employeeRole.isManager &&
                  statusManager.map((stat) => (
                    <MenuItem key={stat} value={stat}>
                      {stat}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>

            <img
              src="https://i.pravatar.cc/300"
              alt="Profile"
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                marginRight: "20px",
              }}
            />
            <Typography variant="h4" component="div">
              Welcome,{" "}
              {authEmployee?.employeeRole.isEmployee ? "Employee" : "Manager"}
            </Typography>
          </div>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={open}>
        <DrawerHeader
          sx={{
            justifyContent: "center",
            alignItems: open ? "center" : "end",
            height: "15%",
          }}
        >
          {!open ? (
            <img
              src="../logo_vertical_transparent.png"
              alt="Logo"
              style={{
                height: "auto",
                transition: "none",
                transform: "none",
                marginBottom: 20,
              }}
            />
          ) : (
            <img
              src="../logo_horizontal_transparent.png"
              alt="Logo"
              style={{
                width: "100%",
                height: "auto",
                transition: "none",
                transform: "none",
              }}
            />
          )}
        </DrawerHeader>
        <Divider />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "80%",
            justifyContent: "space-between",
          }}
        >
          <List>
            {(authEmployee?.employeeRole.isEmployee
              ? [
                  "Home",
                  "Orders",
                  "Menu",
                  "Customizations",
                  "Categories",
                  "Announcements",
                  "Chat",
                ]
              : [
                  "Home",
                  "Orders",
                  "Menu",
                  "Customizations",
                  "Categories",
                  "Chat",
                  "Announcements",
                  "Tables",
                  "Loyalty",
                ]
            ).map((text, index) => (
              <ListItem key={text} disablePadding sx={{ display: "block" }}>
                <ListItemButton
                  onClick={() => {
                    if (text === "Announcements") {
                      router.push("/announcements");
                    } else if (text === "Home") {
                      router.push("/");
                    } else if (text === "Chat") {
                      router.push("/chat");
                    } else {
                      router.push("/" + text.toLowerCase());
                    }
                  }}
                  sx={[
                    { minHeight: 48, px: 2.5 },
                    open
                      ? { justifyContent: "initial" }
                      : { justifyContent: "center" },
                  ]}
                >
                  <ListItemIcon
                    sx={[
                      { minWidth: 0, justifyContent: "center" },
                      open ? { mr: 3 } : { mr: "auto" },
                    ]}
                  >
                    {icons[index]}
                  </ListItemIcon>
                  <ListItemText
                    primaryTypographyProps={{ fontSize: "24px" }}
                    primary={text}
                    sx={open ? { opacity: 1 } : { opacity: 0 }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>

          <List>
            {(authEmployee?.employeeRole.isManager
              ? ["Employees", "Analytics", "Settings", "Logout"]
              : ["Settings", "Logout"]
            ).map((text, index) => (
              <ListItem key={text} disablePadding sx={{ display: "block" }}>
                <ListItemButton
                  onClick={
                    text !== "Logout"
                      ? () => router.push("/" + text.toLowerCase())
                      : handleLogout
                  }
                  sx={[
                    {
                      minHeight: 48,
                      px: 2.5,
                    },
                    open
                      ? {
                          justifyContent: "initial",
                        }
                      : {
                          justifyContent: "center",
                        },
                  ]}
                >
                  <ListItemIcon
                    sx={[
                      {
                        minWidth: 0,
                        justifyContent: "center",
                      },
                      open
                        ? {
                            mr: 3,
                          }
                        : {
                            mr: "auto",
                          },
                    ]}
                  >
                    {icons2[index]}
                  </ListItemIcon>
                  <ListItemText
                    primaryTypographyProps={{ fontSize: "24px" }}
                    primary={text}
                    sx={[
                      open
                        ? {
                            opacity: 1,
                          }
                        : {
                            opacity: 0,
                          },
                    ]}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <DrawerHeader />
      <Box component="main" className="mt-20" sx={{ flexGrow: 1, p: 3 }}>
        {children}
      </Box>
    </Box>
  );
};
