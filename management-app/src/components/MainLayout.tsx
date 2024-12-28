import * as React from 'react';
import { styled, useTheme, Theme, CSSObject } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import CssBaseline from '@mui/material/CssBaseline';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import HomeIcon from '@mui/icons-material/Home';
import FilterFramesIcon from '@mui/icons-material/FilterFrames';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AddToPhotosIcon from '@mui/icons-material/AddToPhotos';
import CategoryIcon from '@mui/icons-material/Category';
import InsightsIcon from '@mui/icons-material/Insights';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { usePathname, useRouter } from "next/navigation";
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import { Badge, Dialog, DialogActions, DialogContent, Menu, DialogTitle, Button } from '@mui/material';
import { todoListData } from '@/app/data';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import TableBarIcon from '@mui/icons-material/TableBar';
import BadgeIcon from '@mui/icons-material/Badge';



const drawerWidth = 270;


const icons = [
  <HomeIcon />,
  <FilterFramesIcon />,
  <MenuBookIcon />,
  <AddToPhotosIcon />,
  <CategoryIcon />,
  <TableBarIcon />,
];

const icons2 = [
  <BadgeIcon />,
  <InsightsIcon />,
  <SettingsIcon />,
  <LogoutIcon />,
];

const statusEmployee = [
  'Available',
  'Occupied',
  'Break',
  'Off',
];

const statusManager = [
  'On Duty',
  'Busy',
  'Break',
  'Off',
];

type todoType = {
  title: string;
  date: string,
};



const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})<AppBarProps>(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  minHeight: '100px',
  '& .MuiToolbar-root': {
    minHeight: '100px',
  },
  variants: [
    {
      props: ({ open }) => open,
      style: {
        marginLeft: drawerWidth,
        width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      },
    },
  ],
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    paddingTop: '100px',
    height: `100%`,
    variants: [
      {
        props: ({ open }) => open,
        style: {
          ...openedMixin(theme),
          '& .MuiDrawer-paper': {
            ...openedMixin(theme),
            paddingTop: '0px',
            height: `100%`,
            borderBottomRightRadius: '120px',
          },
        },
      },
      {
        props: ({ open }) => !open,
        style: {
          ...closedMixin(theme),
          '& .MuiDrawer-paper': {
            ...closedMixin(theme),
            paddingTop: '0',
            height: `100%`,
            borderBottomRightRadius: '120px',
          },
        },
      },
    ],
  }),
);

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme();
  const [open, setOpen] = React.useState(true);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [personStatus, setPersonStatus] = React.useState<string>(localStorage.getItem('personStatus') || 'Off');
  const router = useRouter();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = React.useState<todoType[]>(todoListData);
  const { authEmployee, logOut } = useUserAuth();
  


  const routeTitles: { [key: string]: string } = {
    "/": "Dashboard",
    "/menu": "Menu",
    "/orders": "Orders",
    "/customizations": "Add-ons",
    "/tables": "Tables Management",
    "/employees": "Employee Management",
    "/categories": "Categories",
    "/analytics": "Analytics",
    "/settings": "Settings",
  };

  const pathname = usePathname();
  const pageTitle = routeTitles[pathname] || "Dashboard";



  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleMarkAsRead = (index: number) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  };



  const handleLogout = async () => {
    localStorage.removeItem('personStatus');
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

  const handleChange = (event: SelectChangeEvent<string>) => {
    localStorage.setItem('personStatus', event.target.value);
    setPersonStatus(event.target.value);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-evenly' }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={[
                {
                  marginRight: 5,
                  width: 70
                },
                open ? { display: 'none' } : { display: 'flex' }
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
                  width: 70
                },
                !open ? { display: 'none' } : { display: 'flex' }
              ]}
            >
              <ChevronLeftIcon />
            </IconButton>
            <Typography className='text-purple-800' variant="h2" component="div">
              {pageTitle}
            </Typography>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ cursor: "pointer" }}>
              <IconButton onClick={handleOpen}>
                <Badge color="error" badgeContent={notifications.length} max={9}>
                  <NotificationsNoneOutlinedIcon fontSize="large" color="primary" />
                </Badge>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "center",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "center",
                }}
                PaperProps={{
                  style: {
                    maxHeight: 400,
                    width: "320px",
                    borderRadius: "12px",
                    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                    padding: "8px",
                    backgroundColor: "#ffffff",
                  },
                }}
                sx={{
                  "& .MuiPaper-root::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "& .MuiPaper-root::-webkit-scrollbar-thumb": {
                    backgroundColor: "#7e57c2",
                    borderRadius: "12px",
                  },
                  "& .MuiPaper-root::-webkit-scrollbar-track": {
                    backgroundColor: "#f0f0f0",
                    borderRadius: "12px",
                  },
                }}
              >
                {notifications.length > 0 ? (
                  notifications.map((notification, index) => (
                    <Box
                      key={index}
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      padding="12px 16px"
                      borderBottom="1px solid #f0f0f0"
                      sx={{
                        "&:hover": {
                          backgroundColor: "#f9f9f9",
                        },
                        borderRadius: "8px",
                      }}
                    >
                      <Box display="flex" alignItems="center" gap="12px">
                        <Typography variant="body2" fontWeight="500" color="text.primary">
                          {notification.title}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => handleMarkAsRead(index)}
                        sx={{
                          backgroundColor: "#f5f5f5",
                          "&:hover": {
                            backgroundColor: "#e0e0e0",
                          },
                        }}
                      >
                        <CancelOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))
                ) : (
                  <Box display="flex" justifyContent="center" alignItems="center" padding="16px">
                    <Typography variant="body2" color="text.secondary">
                      No notifications
                    </Typography>
                  </Box>
                )}
              </Menu>
            </div>
            <FormControl sx={{ m: 1, width: 250, marginRight: 8, marginLeft: 8 }}>
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                id="status"
                value={personStatus}
                onChange={handleChange}
                input={<OutlinedInput label="Status" />}
              >
                {authEmployee?.employeeRole.isEmployee && statusEmployee.map((stat) => (
                  <MenuItem
                    key={stat}
                    value={stat}
                    style={{
                      fontWeight: personStatus === stat
                        ? theme.typography.fontWeightMedium
                        : theme.typography.fontWeightRegular,
                    }}
                  >
                    {stat}
                  </MenuItem>
                ))}
                {authEmployee?.employeeRole.isManager && statusManager.map((stat) => (
                  <MenuItem
                    key={stat}
                    value={stat}
                    style={{
                      fontWeight: personStatus === stat
                        ? theme.typography.fontWeightMedium
                        : theme.typography.fontWeightRegular,
                    }}
                  >
                    {stat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <img
              src="https://i.pravatar.cc/300"
              alt="Profile"
              style={{ width: '80px', height: '80px', borderRadius: '50%', marginRight: '20px' }}
            />
            <Typography variant="h4" component="div">
              Welcome, {authEmployee?.employeeRole.isEmployee ? "Employee" : "Manager"}
            </Typography>
          </div>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={open}>
        <DrawerHeader sx={{ justifyContent: 'center', alignItems: open ? 'center' : 'end', height: '20%' }}>
          {!open ? (
            <img
              src="../logo_vertical_transparent.png"
              alt="Logo"
              style={{
                height: 'auto',
                transition: 'none',
                transform: 'none',
                marginBottom: 20
              }}
            />
          ) : (
            <img
              src="../logo_horizontal_transparent.png"
              alt="Logo"
              style={{
                width: '100%',
                height: 'auto',
                transition: 'none',
                transform: 'none'
              }}
            />
          )}
        </DrawerHeader>
        <Divider />
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '80%', justifyContent: 'space-between' }}>
          <List>
            {(authEmployee?.employeeRole.isEmployee ? ['Home', 'Orders', 'Menu', 'Customizations', 'Categories']: ['Home', 'Orders', 'Menu', 'Customizations', 'Categories', 'Tables']).map((text, index) => (
              <ListItem key={text} disablePadding sx={{ display: 'block' }}>
                <ListItemButton
                  onClick={text !== "Home" ? () => router.push("/" + text.toLowerCase()) : () => router.push("/")}
                  sx={[
                    {
                      minHeight: 48,
                      px: 2.5,
                    },
                    open
                      ? {
                        justifyContent: 'initial',
                      }
                      : {
                        justifyContent: 'center',
                      },
                  ]}
                >
                  <ListItemIcon
                    sx={[
                      {
                        minWidth: 0,
                        justifyContent: 'center',
                      },
                      open
                        ? {
                          mr: 3,
                        }
                        : {
                          mr: 'auto',
                        },
                    ]}
                  >
                    {icons[index]}
                  </ListItemIcon>
                  <ListItemText
                    primaryTypographyProps={{ fontSize: '24px' }}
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
          <List>
            {(authEmployee?.employeeRole.isManager ? ['Employees','Analytics', 'Settings', 'Logout'] : [ 'Settings', 'Logout']).map((text, index) => (
              <ListItem key={text} disablePadding sx={{ display: 'block' }}>
                <ListItemButton
                onClick={text !== "Logout" ? () => router.push("/" + text.toLowerCase()) : handleLogout}
                  sx={[
                    {
                      minHeight: 48,
                      px: 2.5,
                    },
                    open
                      ? {
                        justifyContent: 'initial',
                      }
                      : {
                        justifyContent: 'center',
                      },
                  ]}
                >
                  <ListItemIcon
                    sx={[
                      {
                        minWidth: 0,
                        justifyContent: 'center',
                      },
                      open
                        ? {
                          mr: 3,
                        }
                        : {
                          mr: 'auto',
                        },
                    ]}
                  >
                    {icons2[index]}
                  </ListItemIcon>
                  <ListItemText
                    primaryTypographyProps={{ fontSize: '24px' }}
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
      <Box component="main" className='mt-20' sx={{ flexGrow: 1, p: 3, }}>
        
        {children}
      </Box>
    </Box>
  );
}
