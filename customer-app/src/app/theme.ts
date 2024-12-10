import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#462B9C',
    },
    secondary: {
      main: '#A085F7',
    },
    background: {
      default: '#EFF2FB',
      paper: '#fff',
    },
    warning: {
      main:'#f44336',
    }

  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#462B9C',
          color: '#fff',
        },
      },
    },
    MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: '#fff',
            color: '#000',
            zIndex: 10
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: {
          root: {
            color: '#fff',
            minWidth: 40,
            '& svg': {
              fontSize: '1.5rem',
            },
          },
        },
      },
  },
});

export default theme;
