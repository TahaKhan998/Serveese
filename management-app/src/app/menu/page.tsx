"use client";
import React, { useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Collapse,
  Typography,
  Button,
  Pagination,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";
import { menuDummyItems } from "../data";
import EditNoteIcon from '@mui/icons-material/EditNote';
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

type MenuItemType = {
  image: string | File | null;
  name: string;
  price: number;
  calories: number;
  category: string;
  description: string;
  availability: boolean;
  addons: number;
};

const MenuPage: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItemType[]>(menuDummyItems);
  const [openRow, setOpenRow] = useState<number | null>(0);
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 4;
  const [pageCount, setPageCount] = useState<number>(Math.ceil(menuItems.length / itemsPerPage));
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogData, setDialogData] = useState<Partial<MenuItemType>>({});
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  const handleDialogOpen = (item?: MenuItemType, index?: number) => {
    setIsEdit(!!item);
    setDialogData(item || {});
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDialogData({});
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDialogData((prevData) => ({
        ...prevData,
        image: file,
      }));
    }
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDialogData((prevData) => ({
      ...prevData,
      image: e.target.value,
    }));
  };

  const handleDialogSave = () => {
    if (isEdit && dialogData) {
      const updatedItems = menuItems.map((item, i) =>
        i === openRow ? { ...item, ...dialogData } : item
      );
      setMenuItems(updatedItems);
      setSnackbarMessage("Item updated successfully!");
    } else {
      setMenuItems((prev) => [...prev, { ...dialogData } as MenuItemType]);
      setSnackbarMessage("Item added successfully!");
      setPageCount(Math.ceil(menuItems.length / itemsPerPage));
    }
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
    handleDialogClose();
  };

  const handleDeleteOpen = (index: number) => {
    setDeleteConfirmOpen(true);
    setDeleteIndex(index);
  };

  const handleDeleteClose = () => {
    setDeleteConfirmOpen(false);
    setDeleteIndex(null);
  };

  const handleDeleteConfirm = () => {
    if (deleteIndex !== null) {
      const updatedItems = menuItems.filter((_, i) => i !== deleteIndex);
      setMenuItems(updatedItems);
      setSnackbarMessage("Item deleted successfully!");
      setSnackbarSeverity("error");
      setPageCount(Math.ceil(updatedItems.length / itemsPerPage));
      setSnackbarOpen(true);
    }
    handleDeleteClose();
  };

  const toggleRow = (index: number) => {
    setOpenRow((prev) => (prev === index ? null : index));
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const getImageSrc = (image: string | File | null): string => {
    if (typeof image === "string") {
      return image;
    } else if (image instanceof File) {
      return URL.createObjectURL(image);
    }
    return "";
  };

  const paginatedItems = menuItems.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  return (
    <Box sx={{ p: 3 }}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: "#EEA734",
            color: "#FFFFFF",
            borderRadius: "12px",
            fontWeight: "bold",
            fontSize: "1.8rem",
            padding: "12px 24px",
            marginBottom: "20px",
            "&:hover": {
              backgroundColor: "#FFC700",
            },
          }}
          onClick={() => handleDialogOpen()}
        >
          Add New Item
        </Button>
      <TableContainer component={Paper} elevation={3} sx={{
              borderRadius: 4,
              height: "70vh",
              display: "flex",
              flexDirection: "column",
              p: 3, "& .MuiBox-root::-webkit-scrollbar": {
                width: "6px",
              },
              "& .MuiBox-root::-webkit-scrollbar-thumb": {
                backgroundColor: "#7e57c2",
                borderRadius: "12px",
              },
              "& .MuiBox-root::-webkit-scrollbar-track": {
                backgroundColor: "#f0f0f0",
                borderRadius: "12px",
              },
            }}>
        <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem" }}>Item Image</TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Item Name</TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Item Category</TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Item Price</TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Item Availability</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedItems.map((item, index) => (
              <React.Fragment key={index}>
                <TableRow onClick={() => toggleRow(index)} sx={item.availability ? null : {backgroundColor: 'rgba(255, 0, 0, 0.1)'}}>
                  <TableCell>
                    <img
                      src={getImageSrc(item.image)}
                      alt={item.name}
                      style={{ width: "90px", height: "90px", borderRadius: "50%" }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.name}</TableCell>
                  <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.category}</TableCell>
                  <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>${item.price.toFixed(2)}</TableCell>
                  <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.availability ? <CheckCircleIcon fontSize="large" sx={{ color: 'green' }} /> : <CancelIcon fontSize="large" sx={{ color: 'red' }} />}</TableCell>
                  <TableCell sx={{ fontSize: "1.1rem", textAlign: "center"}}>
                    <Button
                      variant="contained"
                      color="secondary"
                      sx={{
                        fontSize: "1rem",
                        borderRadius: "50%",
                        color: "#ffffff",
                        padding: "10px",
                        minWidth: "0",
                        marginRight: 7,
                      }}
                      onClick={() => handleDialogOpen(item, index)}
                    >
                      <EditNoteIcon />
                    </Button>
                    <Button
                            variant="contained"
                            color="warning"
                            sx={{
                              fontSize: "1rem",
                              borderRadius: "20px",
                              color: "#ffffff",
                            }}
                            onClick={() => handleDeleteOpen(index)}
                          >
                            Delete
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell
                    style={{ paddingBottom: 0, paddingTop: 0, borderBottom: 0 }}
                    colSpan={6}
                  >
                    <Collapse in={openRow === index} timeout="auto" unmountOnExit>
                      <Box sx={{ margin: 1 }}>
                        <Typography variant="h6" gutterBottom component="div">
                          Details
                        </Typography>
                        <Typography variant="body2">
                          <strong>Calories:</strong> {item.calories} kcal
                        </Typography>
                        <Typography variant="body2">
                          <strong>Description:</strong> {item.description}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Addons Count:</strong>{" "}
                          {item.addons}
                        </Typography>
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
        </Box>
        <Box sx={{ p: 2 }}>
              <Pagination
                count={pageCount}
                page={page}
                onChange={handlePageChange}
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  "& .MuiPagination-ul": {
                    backgroundColor: "#f5f7fa",
                    borderRadius: "30px",
                    padding: "10px 20px",
                    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                    width: "auto",
                    minWidth: `${Math.min(300, pageCount * 50)}px`,
                  },
                  "& .MuiPaginationItem-root": {
                    color: "#666666",
                    fontSize: "1rem",
                    minWidth: "40px",
                    height: "40px",
                  },
                  "& .MuiPaginationItem-root.Mui-selected": {
                    backgroundColor: "#8c9eff",
                    color: "#ffffff",
                    fontWeight: "bold",
                  },
                  "& .MuiPaginationItem-ellipsis": {
                    color: "#999999",
                  },
                  "& .MuiPaginationItem-icon": {
                    color: "#999999",
                    fontSize: "1.5rem",
                  },
                }}
              />
            </Box>
      </TableContainer>
      <Dialog open={dialogOpen} onClose={handleDialogClose}>
        <DialogTitle>{isEdit ? "Edit Item" : "Add New Item"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            value={dialogData.name || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, name: e.target.value })
            }
            sx={{ marginBottom: 2, marginTop: 1 }}
          />
          <TextField
            fullWidth
            label="Category"
            value={dialogData.category || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, category: e.target.value })
            }
            sx={{ marginBottom: 2 }}
          />
          <TextField
            fullWidth
            label="Price"
            type="number"
            value={dialogData.price || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, price: +e.target.value })
            }
            sx={{ marginBottom: 2 }}
          />
          <TextField
            fullWidth
            label="Image URL"
            value={typeof dialogData.image === "string" ? dialogData.image : ""}
            onChange={handleImageUrlChange}
            sx={{ marginBottom: 2 }}
          />
          <input
            accept="image/*"
            style={{ display: "none" }}
            id="image-upload"
            type="file"
            onChange={handleFileChange}
          />
          <label htmlFor="image-upload">
            <Button
              variant="contained"
              color="primary"
              component="span"
              startIcon={<AttachFileIcon />}
              sx={{ marginBottom: 2 }}
            >
              Upload Image
            </Button>
          </label>
          {dialogData.image && typeof dialogData.image !== "string" && (
            <TextField
              fullWidth
              label="Image File Name"
              value={dialogData.image.name}
              InputProps={{ readOnly: true }}
              sx={{ marginBottom: 2 }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button onClick={handleDialogSave}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={handleDeleteClose}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this item?
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        onClose={handleSnackbarClose}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default MenuPage;
