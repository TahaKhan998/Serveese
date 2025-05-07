
import { SxProps, Theme } from '@mui/material/styles';


export const tableContainerResponsiveHeight: SxProps<Theme> = {
  
  height: { xs: '300px', sm: '320px', md: '340px', lg: '360px', xl: '380px' },
  
  borderRadius: 4, 
  display: "flex",
  flexDirection: "column",
  
  
  
  
  padding: { xs: 1.5, sm: 2, md: 2.5 },
};


export const tableHeaderCellStyles: SxProps<Theme> = {
  fontWeight: "bold",
  textAlign: "center",
  
  fontSize: { xs: "0.6rem", sm: "0.65rem", md: "0.7rem", lg: "0.75rem", xl: "0.8rem" },
  
  py: { xs: 0.5, sm: 0.75, md: 1 },
  px: { xs: 0.5, sm: 1 },
  
  backgroundColor: (theme) => theme.palette.action.hover,
  borderBottom: (theme) => `2px solid ${theme.palette.divider}`,
  whiteSpace: 'nowrap', 
};


export const tableBodyCellStyles: SxProps<Theme> = {
  textAlign: "center",
  
  fontSize: { xs: "0.55rem", sm: "0.6rem", md: "0.65rem", lg: "0.7rem", xl: "0.75rem" },
  py: { xs: 0.5, sm: 0.75, md: 1 },
  px: { xs: 0.5, sm: 1 },
  borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
};


export const tableButtonStyles: SxProps<Theme> = {
  borderRadius: "20px", 
  
  fontSize: { xs: "0.55rem", sm: "0.6rem", md: "0.65rem", lg: "0.7rem", xl: "0.75rem" },
  
  px: { xs: 1, sm: 1.25, md: 1.5 },
  py: { xs: 0.25, sm: 0.4 },
  textTransform: 'none', 
  minWidth: 'auto', 
  lineHeight: 1.4, 
};


export const assigneeSelectStyles: SxProps<Theme> = {
  minWidth: { xs: '100px', sm: '110px', md: '120px', lg: '130px' },
  width: '100%', 
  textAlign: 'left', 
  '& .MuiInputBase-root': { 
    fontSize: { xs: "0.55rem", sm: "0.6rem", md: "0.65rem", lg: "0.7rem", xl: "0.75rem" },
  },
  '& .MuiSelect-select': {
    py: { xs: 0.8, sm: 1 }, 
    fontSize: 'inherit', 
  },
  
  
  
  
};



export const selectMenuItemStyles: SxProps<Theme> = {
    fontSize: { xs: "0.55rem", sm: "0.6rem", md: "0.65rem", lg: "0.7rem", xl: "0.75rem" },
};



export const paginationContainerStyles: SxProps<Theme> = {
  py: 1.5, 
  px: 1,
  display: "flex",
  justifyContent: "center",
  mt: 'auto', 
};


export const paginationComponentStyles: SxProps<Theme> = {
  "& .MuiPagination-ul": {
    backgroundColor: "#f5f7fa", 
    borderRadius: "30px",
    padding: "5px 10px", 
    boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.06)", 
  },
  "& .MuiPaginationItem-root": {
    color: "#666666",
    
    fontSize: { xs: "0.5rem", sm: "0.55rem", md: "0.6rem", lg: "0.65rem" },
    minWidth: { xs: "22px", sm: "24px", md: "26px", lg: "28px" },
    height: { xs: "22px", sm: "24px", md: "26px", lg: "28px" },
    margin: "0 1px", 
  },
  "& .MuiPaginationItem-root.Mui-selected": {
    backgroundColor: "#8c9eff", 
    color: "#ffffff",
    fontWeight: "bold",
  },
  "& .MuiPaginationItem-ellipsis": {
    color: "#999999",
    fontSize: { xs: "0.5rem", sm: "0.55rem", md: "0.6rem", lg: "0.65rem" }, 
    minWidth: { xs: "18px", sm: "20px", md: "20px", lg: "22px" },
    height: { xs: "18px", sm: "20px", md: "20px", lg: "22px" },
  },
  "& .MuiPaginationItem-icon": {
    color: "#999999",
    fontSize: { xs: "0.7rem", sm: "0.75rem", md: "0.8rem", lg: "0.85rem" }, 
  },
};


export const MuiBoxScrollbarStyles: SxProps<Theme> = {
  "&::-webkit-scrollbar": {
    width: "6px",
    height: "6px", 
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.grey[700] : "#7e57c2", 
    borderRadius: "12px",
  },
  "&::-webkit-scrollbar-track": {
    backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.grey[900] : "#f0f0f0", 
    borderRadius: "12px",
  },
};