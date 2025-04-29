"use client";
import React, { useState } from "react";
import { Category } from "../../types/common"
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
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
import EditNoteIcon from '@mui/icons-material/EditNote';
import { useUserAuth } from "@/contexts/UserAuthContext";
import { db } from "@/app/firebase/config"
import { collection, deleteDoc, doc, getDocs, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import HelpBubble from "@/components/HelpBubble";

type CategoryType = Category & { itemCount: number }

const CategoryPage: React.FC = () => {
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 4;
  const [pageCount, setPageCount] = useState<number>(1);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogData, setDialogData] = useState<Partial<CategoryType>>({});
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
  const [errors, setErrors] = useState({
    name: "",
    general: "",
  });
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;


  React.useEffect(() => {
    fetchCategories();
  }, [])

  const getImageSrc = (image: string | File | null): string => {
    if (typeof image === "string") {
      return image;
    } else if (image instanceof File) {
      return URL.createObjectURL(image);
    }
    return "";
  };

  const fetchCategories = async () => {
    if (!restaurantId) {
      throw new Error('Restaurant ID is undefined');
    }
    try {
      const categoryRef = collection(db, `restaurant/${restaurantId}/foodCategories`);
      const categorySnapshot = await getDocs(categoryRef)

      const fetchedCategories: CategoryType[] = categorySnapshot.docs.map(doc => {
        const data = doc.data() as Category;
        return {
          ...data,
          id: doc.id,
          itemCount: 0,
          dateAdded: data.dateAdded instanceof Timestamp ? data.dateAdded.toDate() : data.dateAdded,
        };
      });

      const menuItemsRef = collection(db, `restaurant/${restaurantId}/menuItems`);
      const menuItemsSnapshot = await getDocs(menuItemsRef);
      const categoryCounts = new Map<string, number>();
      menuItemsSnapshot.docs.forEach((doc) => {
        const menuItem = doc.data();
        const categoryId = menuItem.categoryId;

        if (categoryId) {
          categoryCounts.set(categoryId, (categoryCounts.get(categoryId) || 0) + 1);
        }
      });

      const categoriesWithCounts = fetchedCategories.map(category => ({
        ...category,
        itemCount: categoryCounts.get(category.id) || 0,
      }));

      setCategories(categoriesWithCounts);

    } catch (error) {
      console.error(error);
    }
  }


  // Update page count when categories change
  React.useEffect(() => {
    const newPageCount = Math.max(1, Math.floor(categories.length / itemsPerPage) + (categories.length % itemsPerPage === 0 ? 0 : 1));
    setPageCount(newPageCount);

    // If current page exceeds the new page count, reset to the last page
    if (page > newPageCount) {
      setPage(newPageCount);
    }
  }, [categories, page]); // Recalculate when categories or page changes

  // Paginate items based on current page
  const paginatedItems = categories.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  // Handle page change event


  const handleDialogOpen = (item?: CategoryType, index?: number) => {
    setErrors({ name: "", general: "" });
    setIsEdit(!!item);
    setEditIndex(index ?? null);
    setDialogData(item || {});
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDialogData({});
  };


  const handleDialogSave = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setErrors({ name: "", general: "" });
    if (!restaurantId || !authEmployee?.employeeID) {
      console.error("Restaurant ID or employee ID is missing.");
      return;
    }
    let hasErrors = false
    if (!dialogData.name) {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!hasErrors) {
      if (isEdit && editIndex !== null) {
        const selectedCategory = paginatedItems[editIndex];

        if (selectedCategory.name !== dialogData.name || selectedCategory.imageURL !== dialogData.imageURL) {
          try {
            const categoryRef = doc(db, `restaurant/${restaurantId}/foodCategories/${selectedCategory.id}`);
            await updateDoc(categoryRef, {
              name: dialogData.name,
              imageURL: dialogData.imageURL,
              dateAdded: Timestamp.now(),
            });

            const updatedCategories = categories.map((item, i) =>
              i === editIndex ? { ...item, ...dialogData, dateAdded: Timestamp.now().toDate() } : item
            );
            setCategories(updatedCategories);
            setSnackbarMessage("Category updated successfully");
          } catch (error) {
            if (error instanceof Error) {
              setErrors((prev) => ({ ...prev, general: error.message }));
            } else {
              setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
            }
            setSnackbarMessage("Failed to update category.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            return;
          }
        }
      } else if (!isEdit) {
        try {
          const newCategoryRef = doc(collection(db, `restaurant/${restaurantId}/foodCategories`));
          const newCategory = {
            id: newCategoryRef.id,
            name: dialogData.name,
            imageURL: dialogData.imageURL,
            addedBy: authEmployee.employeeID,
            dateAdded: Timestamp.now(),
          } as Category;
          await setDoc(newCategoryRef, newCategory);
          setCategories((prev) => [...prev, { ...newCategory, dateAdded: (newCategory.dateAdded as Timestamp).toDate(), itemCount: 0 }]);
          setSnackbarMessage("Category added successfully!");
        } catch (error) {
          if (error instanceof Error) {
            setErrors((prev) => ({ ...prev, general: error.message }));
          } else {
            setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
          }
          setSnackbarMessage("Failed to add new category.");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
          return;
        }

        setPageCount(Math.ceil((categories.length + 1) / itemsPerPage));
      }

      setSnackbarSeverity("success");
      setSnackbarOpen(true);
      handleDialogClose();
    }
  };

  const handleDeleteOpen = (index: number) => {
    setDeleteConfirmOpen(true);
    setDeleteIndex(index);
  };

  const handleDeleteClose = () => {
    setDeleteConfirmOpen(false);
    setDeleteIndex(null);
  };

  const handleDeleteConfirm = async () => {
    if (deleteIndex !== null) {
      const selectedCategory = paginatedItems[deleteIndex];
      try {
        const categoryRef = doc(db, `restaurant/${restaurantId}/foodCategories/${selectedCategory.id}`);
        await deleteDoc(categoryRef);

        const updatedCategories = categories.filter((c) => c.id !== selectedCategory.id);
        setCategories(updatedCategories);
        setSnackbarMessage("Category deleted successfully!");
        setSnackbarSeverity("success");
        setPageCount(Math.ceil(updatedCategories.length / itemsPerPage));
      } catch (error) {
        console.error("Failed to delete category:", error);
        setSnackbarMessage("Failed to delete category.");
        setSnackbarSeverity("error");
      }

      setSnackbarOpen(true);
    }
    handleDeleteClose();
  };

  const handlePageChange = (e: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };


  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDialogData((prevData) => ({
      ...prevData,
      imageURL: e.target.value,
    }));
  };


  return (
    <Box sx={{ p: 3 }}>
      {authEmployee?.employeeRole.isManager &&<Button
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
        Add New Category
      </Button>}
      <TableContainer
        component={Paper}
        elevation={3}
        sx={{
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
        }}
      >
        <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Category Image</TableCell>
                <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Category Name</TableCell>
                <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Menu Items Count</TableCell>
                {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Created By</TableCell>}
                {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Last Updated</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedItems.map((item, index) => (
                <React.Fragment key={index}>
                  <TableRow style={{ cursor: "pointer" }}>
                    <TableCell>
                      <img
                        src={getImageSrc(item.imageURL)}
                        alt={item.name}
                        style={{ width: "90px", height: "90px", borderRadius: "50%" }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.name}</TableCell>
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.itemCount}</TableCell>
                    {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}><Button
                                                                        variant="outlined"
                                                                        sx={{ borderRadius: "20px", fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" } }}
                                                                      >
                                                                        {item.addedBy}
                                                                      </Button></TableCell>}
                    {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{(item.dateAdded).toLocaleString()}</TableCell>}
                    {authEmployee?.employeeRole.isManager &&<TableCell sx={{ textAlign: "center" }}>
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
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDialogOpen(item, index);
                        }}
                      >
                        <EditNoteIcon />
                      </Button>
                      <Button
                        variant="contained"
                        color="warning"
                        sx={{ fontSize: "1rem", borderRadius: "20px", color: "#ffffff" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteOpen(index);
                        }}
                      >
                        Delete
                      </Button>
                    </TableCell>}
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
        <DialogTitle>{isEdit ? "Edit Category" : "Add New Category"}</DialogTitle>
        <DialogContent>
          {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
          <TextField
            fullWidth
            label="Category Name"
            value={dialogData.name || ""}
            onChange={(e) => {
              setErrors({ name: "", general: "" })
              setDialogData((prevData) => ({
                ...prevData,
                name: e.target.value,
              }))
            }
            }
            sx={{ marginBottom: 2, marginTop: 1 }}
          />
          {errors.name && <p className="text-red-500 text-sm mb-4">{errors.name}</p>}
          <TextField
            fullWidth
            label="Image URL"
            value={typeof dialogData.imageURL === "string" ? dialogData.imageURL : ""}
            onChange={handleImageUrlChange}
            sx={{ marginBottom: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button onClick={handleDialogSave}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={handleDeleteClose}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this category?</DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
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
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
      {authEmployee?.employeeRole.isManager ? <HelpBubble message={
        "Manage your Categories here!\\n" +
        "Create new categories to organize your menu, edit existing ones to keep things up to date, or delete those you no longer need.\\n" +
        "Categories help customers navigate your menu more easily and improve their overall experience."
      } /> : <HelpBubble message={
        "Manage your Categories here!\\n" +
        "Here you can view all existing categories used to organize the menu.\\n" +
        "Familiarize yourself with how items are grouped to better assist customers during service."
      } />}
      
    </Box>
  );
};

export default CategoryPage;
