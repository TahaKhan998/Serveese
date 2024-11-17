"use client";
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Select,
  MenuItem,
  Checkbox,
  FormControl,
  InputLabel,
  OutlinedInput,
  ListItemText,
  SelectChangeEvent,
  Pagination,
} from "@mui/material";

// Define types for menu items
type MenuItemType = {
  name: string;
  category: string;
  addons: string[];
};

const CategoriesPage: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
  const [page, setPage] = useState<number>(1);
  const rowsPerPage = 4;
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [newItemName, setNewItemName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const addonOptions: string[] = ["Extra Cheese", "Bacon", "Mushrooms", "Avocado"];

  useEffect(() => {
    // Populate some dummy data
    const dummyData: MenuItemType[] = Array.from({ length: 20 }, (_, index) => ({
      name: `Menu Item ${index + 1}`,
      category: ["Starter", "Main Course", "Dessert", "Beverage"][index % 4],
      addons: addonOptions.slice(0, (index % addonOptions.length) + 1),
    }));
    setMenuItems(dummyData);
  }, []);

  const pageCount = Math.ceil(menuItems.length / rowsPerPage);

  // Handle the addition of a new menu item
  const handleAddMenuItem = () => {
    const newItem: MenuItemType = { name: newItemName, category, addons: selectedAddons };
    setMenuItems((prevMenuItems) => [...prevMenuItems, newItem]);
    handleDialogClose();
  };

  // Handle dialog open/close
  const handleAddNewMenuItem = () => setOpenDialog(true);
  const handleDialogClose = () => {
    setOpenDialog(false);
    setNewItemName("");
    setCategory("");
    setSelectedAddons([]);
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  return (
    <Box sx={{ p: 3, overflow: "hidden", height: "100vh" }}>
      <Button variant="contained" color="primary" onClick={handleAddNewMenuItem} sx={{ mb: 2 }}>
        Add New Menu Item
      </Button>
      <Dialog open={openDialog} onClose={handleDialogClose}>
        <DialogTitle>Add New Menu Item</DialogTitle>
        <DialogContent>
          <TextField
            label="Menu Item Name"
            fullWidth
            value={newItemName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewItemName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={category}
              onChange={(e: SelectChangeEvent) => setCategory(e.target.value)}
              input={<OutlinedInput label="Category" />}
            >
              <MenuItem value="Starter">Starter</MenuItem>
              <MenuItem value="Main Course">Main Course</MenuItem>
              <MenuItem value="Dessert">Dessert</MenuItem>
              <MenuItem value="Beverage">Beverage</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Addons</InputLabel>
            <Select
              multiple
              value={selectedAddons}
              onChange={(e) => setSelectedAddons(e.target.value as string[])}
              input={<OutlinedInput label="Addons" />}
              renderValue={(selected) => (selected as string[]).join(", ")}
            >
              {addonOptions.map((addon) => (
                <MenuItem key={addon} value={addon}>
                  <Checkbox checked={selectedAddons.indexOf(addon) > -1} />
                  <ListItemText primary={addon} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="secondary">Cancel</Button>
          <Button onClick={handleAddMenuItem} color="primary">Add</Button>
        </DialogActions>
      </Dialog>

      <TableContainer
        component={Paper}
        elevation={3}
        sx={{
          borderRadius: 4,
          height: "70vh",
          p: 3,
          overflowY: "auto",
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>
                Menu Item Name
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>
                Category
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>
                Addons
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {menuItems
              .slice((page - 1) * rowsPerPage, page * rowsPerPage)
              .map((item, index) => (
                <TableRow key={index}>
                  <TableCell sx={{ textAlign: "center" }}>{item.name}</TableCell>
                  <TableCell sx={{ textAlign: "center" }}>{item.category}</TableCell>
                  <TableCell sx={{ textAlign: "center" }}>{item.addons.join(", ")}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
        <Pagination count={pageCount} page={page} onChange={handlePageChange} />
      </Box>
    </Box>
  );
};

export default CategoriesPage;
