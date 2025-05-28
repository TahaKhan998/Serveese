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
  Container,
} from "@mui/material";
import { notificationsDummy, todoListData } from "@/app/data";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import TableBarIcon from "@mui/icons-material/TableBar";
import BadgeIcon from "@mui/icons-material/Badge";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { Notification, Employee, EmployeeStatus } from "@/types/common";
import LoyaltyIcon from "@mui/icons-material/Loyalty";
import Image from "next/image";
import { useNotifications } from "@/hooks/notification/useNotifications";
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/app/firebase/config';

const drawerWidth = 270;

const icons = [
  <HomeIcon />,
  <FilterFramesIcon />,
  <MenuBookIcon />,
  <AddToPhotosIcon />,
  <CategoryIcon />,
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
})<AppBarProps>(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  md: "900px", lg: "1200px", xl: "1536px",
  minHeight: theme.spacing(9), 
  [theme.breakpoints.up("md")]: {
    minHeight: theme.spacing(9), 
  },
  [theme.breakpoints.up("lg")]: {
    minHeight: theme.spacing(10.5), 
  },
  [theme.breakpoints.up("xl")]: {
    minHeight: theme.spacing(12.5),
  },
  "& .MuiToolbar-root": {
    minHeight: theme.spacing(9),
    [theme.breakpoints.up("md")]: {
      minHeight: theme.spacing(9),
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
    },
    [theme.breakpoints.up("lg")]: {
      minHeight: theme.spacing(10.5),
      paddingLeft: theme.spacing(2.5),
      paddingRight: theme.spacing(2.5),
    },
    [theme.breakpoints.up("xl")]: {
      minHeight: theme.spacing(12.5),
      paddingLeft: theme.spacing(3),
      paddingRight: theme.spacing(3),
    },
  },
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  height: '100%',
  overflowX: 'hidden',
  overflowY: 'auto', 
  ...(open ? openedMixin(theme) : closedMixin(theme)),

  "& .MuiDrawer-paper": {
    height: '100%',
    paddingTop: 0,
    overflowX: 'hidden',
    overflowY: 'auto', 
    borderBottomRightRadius: theme.breakpoints.down('lg') ? 0 : '120px',
    ...((open ? openedMixin(theme) : closedMixin(theme))),
  },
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
  const { notifications, loading, error } = useNotifications();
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
  };

  const pathname = usePathname();
  const pageTitle = routeTitles[pathname] || "Dashboard";

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const updateNotificationStatus = async (notificationId: string, newStatus: string) => {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        status: newStatus,
      });
    } catch (error) {
      console.error('Error updating notification status: ', error);
    }
  }
  
  const handleNotification = async (notificationId: string, status: string) => {
    const nextStatus = status == 'sent' ? 'read' : 'resolved';
    await updateNotificationStatus(notificationId, nextStatus);
  };

  const handleClearAll = async (notificationId: string, isCustomerCall: boolean) => {
    const nextStatus = isCustomerCall ? 'resolved' : 'read';
    await updateNotificationStatus(notificationId, nextStatus);
  }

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
                  mr: { md: 1.5, lg: 2 },
                  p: { md: 1, lg: 1.25 },
                  display: open ? "none" : "flex",
                },
              ]}
            >
              <MenuIcon />
            </IconButton>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerClose}
              edge="start"
              sx={{
                mr: { md: 1.5, lg: 2 },
                p: { md: 1, lg: 1.25 },
                display: !open ? "none" : "flex",
              }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <Typography
              className="text-purple-800"
              variant="h5"
              component="div"
              sx={{
                color: 'primary.main',
                fontWeight: 'bold',
                fontSize: { md: '1.6rem', lg: '2rem', xl: '2.05rem' },
                ml: { md: 1, lg: 1.5 },
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {pageTitle}
            </Typography>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", ml: 'auto' }}>
              <Tooltip title="Notifications">
                <IconButton
                  onClick={handleOpen} 
                  sx={{
                    p: { md: 0.75, lg: 1 },
                    mr: { md: 0.5, lg: 1 },
                    '&:hover': { backgroundColor: '#eeeeee' }
                  }}
                >
                  <Badge badgeContent={notifications.length} color="error" max={9} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <NotificationsNoneOutlinedIcon
                      fontSize="medium"
                      sx={{ color: '#000' }} 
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
                  sx: {
                      borderRadius: theme.shape.borderRadius * 1.5, 
                      boxShadow: theme.shadows[5],
                      border: `1px solid ${theme.palette.divider}`,
                      width: { xs: '90vw', sm: 350, md: 384, lg: 420 }, 
                      maxWidth: '95vw', 
                      maxHeight: { xs: '70vh', md: '500px' }, 
                      overflow: 'auto',
                      mt: 1,
                  },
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
                    onClick={async ()=> await Promise.all(
                      notifications.map(notification => handleClearAll(notification.id, notification.isCustomerCall))
                    )}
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
                            {notification.timestamp.toDate().toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        size="small"
                        onClick={() => handleNotification(notification.id, notification.status)}
                        variant="outlined"
                        sx={{
                          textTransform: "none",
                          color: notification.status === 'sent' ? 'green' : 'purple',
                          borderColor: notification.status === 'sent' ? 'green' : 'purple',
                          borderRadius: 2,
                          transition: "all 0.3s ease",
                          "&:hover": {
                            color: "red",
                            borderColor: "red",
                            backgroundColor: "#fbeaea",
                          },
                        }}
                      >
                        {notification.status === 'sent' ? 'Read' : 'Resolve'}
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
            </Box>
            <FormControl
              size="small"
              sx={{
                m: { md: 1 },
                minWidth: { md: 120, lg: 140, xl: 150 },
                width: { md: 140, lg: 160, xl: 190 },
              }}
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
            <Box sx={{ display: 'flex', alignItems: 'center', ml: { md: 1, lg: 1.5 } }}>
              <img
                src="https://i.pravatar.cc/300"
                alt="Profile"
                width={parseInt(theme.spacing(5))}
                height={parseInt(theme.spacing(5))}
                style={{ borderRadius: "50%", objectFit: 'cover' }}
              />
              </Box>
              <Typography
              variant="body1"
              component="div"
              sx={{
                display: { md: 'block' },
                ml: { md: 1, lg: 1.5 },
                whiteSpace: 'nowrap',
                color: '#000',
                fontSize: { md: '0.875rem', lg: '0.95rem', xl: '1rem' }
              }}
            >
              Welcome, {authEmployee?.employeeRole.isEmployee ? "Employee" : "Manager"}
            </Typography>
          </div>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={open}>
        <DrawerHeader
          sx={{
            minHeight: { 
              md: theme.spacing(9),
              lg: theme.spacing(10.5),
              xl: theme.spacing(12.5),
            },
            justifyContent: "center",
            alignItems: 'center',
            px: open ? 2 : 1, 
            py:0,
          }}
        >
          {!open ? (
            <Image
              src="/logo_vertical_transparent.png" 
              alt="Logo Small"
              width={40} 
              height={60} 
              style={{ objectFit: 'contain', marginTop: theme.spacing(0.5) }}
            />
          ) : (
            <Image
              src="/logo_horizontal_transparent.png" 
              alt="Logo Full"
              width={160} 
              height={50} 
              style={{ objectFit: 'contain', maxWidth: '90%' }}
            />
          )}
        </DrawerHeader>
        <Divider />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            justifyContent: "space-between",
            overflowY: 'auto',
            overflowX: 'hidden',
            "&::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "#7e57c2",
                    borderRadius: "12px", 
                  },
                  "&::-webkit-scrollbar-track": {
                    backgroundColor: "#f0f0f0", 
                    borderRadius: "12px",
                  },
          }}
        >
          <List sx={{py:0}}>
            {(authEmployee?.employeeRole.isEmployee
              ? ["Home", "Orders", "Menu", "Customizations", "Categories"]
              : [
                  "Home",
                  "Orders",
                  "Menu",
                  "Customizations",
                  "Categories",
                  "Tables",
                  "Loyalty",
                ]
            ).map((text, index) => (
              <ListItem key={text} disablePadding sx={{ display: "block" }}>
                <ListItemButton
                  onClick={
                    text !== "Home"
                      ? () => router.push("/" + text.toLowerCase())
                      : () => router.push("/")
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
                    {icons[index]}
                  </ListItemIcon>
                  <ListItemText
                    primaryTypographyProps={{
                      fontSize: { md: '0.95rem', lg: '1rem', xl: '1.1rem' }
                    }}
                    primary={text}
                    sx={{ opacity: open ? 1 : 0 }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <List sx={{py:0}}>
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
                      primaryTypographyProps={{
                        fontSize: { md: '0.95rem', lg: '1rem', xl: '1.1rem' }
                      }}
                      primary={text}
                      sx={{ opacity: open ? 1 : 0 }}
                    />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { md: 2, lg: 2.5, xl: 3 }, 
          marginTop: {
            md: theme.spacing(9),
            lg: theme.spacing(10.5),
            xl: theme.spacing(12.5),
          },
        }}
      >
      <Container
          sx={{
            px: { md: 1, lg: 1.5, xl: 2 },
            maxWidth: {
              xs: '100%', 
              sm: '720px',
              md: '960px',
              lg: '1140px',
              xl: '1360px',
            },
          }}
        >
          {children}
       </Container>
      </Box>
    </Box>
  );
};
