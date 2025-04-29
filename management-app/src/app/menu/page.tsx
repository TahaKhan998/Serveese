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
  Select,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { MenuItem as DropDownItem } from "@mui/material";

// import { menuDummyItems } from "../data";
import EditNoteIcon from '@mui/icons-material/EditNote';
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { Category, Customization, CustomizationOption, MenuItem } from "@/types/common";

import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { db } from "@/app/firebase/config"
import HelpBubble from "@/components/HelpBubble";


const MenuPage: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuItemCustomizations, setMenuItemCustomizations] = useState<(Customization[])[]>([])
  const [menuItemCategories, setMenuItemCategories] = useState<(Category | null)[]>([])
  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [allCustomizations, setAllCustomizations] = useState<Customization[]>([])
  const [openRow, setOpenRow] = useState<number | null>(0);
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 4;
  const [pageCount, setPageCount] = useState<number>(1);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogData, setDialogData] = useState<Partial<MenuItem>>({});
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;
  const [errors, setErrors] = useState({
    name: "",
    price: "",
    category: "",
    general: "",
  });



  React.useEffect(() => {
    fetchMenuItems();
  }, [restaurantId])

  React.useEffect(() => {

    const fetchMenuItemCustomizations = async () => {
      try {
        const menuItemsCustomizations = await Promise.all(
          menuItems.map(async (item) => {
            if (!item.customizationIds || item.customizationIds.length === 0) {

              return [];
            }
            const customizationPromises = item.customizationIds.map(async (custId) => {
              const customizationRef = doc(db, `restaurant/${restaurantId}/customizations/${custId}`);
              const customizationSnapshot = await getDoc(customizationRef);
              if (customizationSnapshot.exists()) {
                const customizationData = customizationSnapshot.data() as Customization;
                const optionsRef = collection(db, `restaurant/${restaurantId}/customizations/${custId}/options`);
                const optionsSnapshot = await getDocs(optionsRef);
                const options = optionsSnapshot.docs.map((optionDoc) => ({
                  id: optionDoc.id,
                  ...optionDoc.data(),
                })) as CustomizationOption[];

                return {
                  ...customizationData,
                  id: custId,
                  options,
                };
              }
              return null;
            });

            const customizations = (await Promise.all(customizationPromises)).filter((cust) => cust !== null);
            return customizations as Customization[]
              ;
          })
        );

        setMenuItemCustomizations(menuItemsCustomizations);
      } catch (error) {
        console.error("Error fetching customizations for menu items:", error);
      }
    };

    const fetchMenuItemCategories = async () => {
      try {
        const menuItemsCategories = await Promise.all(
          menuItems.map(async (item) => {
            if (!item.categoryId) {
              return null;
            }
            const categId = item.categoryId;
            const categoryRef = doc(db, `restaurant/${restaurantId}/foodCategories/${categId}`);
            const categorySnapshot = await getDoc(categoryRef);
            if (categorySnapshot.exists()) {
              const categoryData = categorySnapshot.data() as Category;
              return categoryData;
            }
            return null;
          })
        );

        setMenuItemCategories(menuItemsCategories);
      } catch (error) {
        console.error("Error fetching customizations for menu items:", error);
      }
    };

    if (menuItems.length > 0) {
      fetchMenuItemCustomizations();
      fetchMenuItemCategories();
    }
  }, [menuItems, restaurantId]);

  React.useEffect(() => {
    const fetchAllCustomizations = async () => {
      if (!restaurantId) {
        throw new Error('Restaurant ID is undefined');
      }
      try {
        const customizationRef = collection(db, `restaurant/${restaurantId}/customizations`);
        const customizationSnapshot = await getDocs(customizationRef)

        const customizationsWithOptions: Customization[] = await Promise.all(
          customizationSnapshot.docs.map(async (custDoc) => {
            const customizationData = custDoc.data() as Customization;

            const optionsRef = collection(db, `restaurant/${restaurantId}/customizations/${custDoc.id}/options`);
            const optionsSnapshot = await getDocs(optionsRef);
            const options = optionsSnapshot.docs.map(optionDoc => ({
              id: optionDoc.id,
              ...optionDoc.data(),
            })) as CustomizationOption[];

            return {
              ...customizationData,
              id: custDoc.id,
              options,
            };
          })
        )

        setAllCustomizations(customizationsWithOptions);
      } catch (error) {
        console.error(error);
      }
    }

    const fetchAllCategories = async () => {
      if (!restaurantId) {
        throw new Error('Restaurant ID is undefined');
      }
      try {
        const categoryRef = collection(db, `restaurant/${restaurantId}/foodCategories`);
        const categorySnapshot = await getDocs(categoryRef)

        const fetchedCategories = categorySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Category[];

        setAllCategories(fetchedCategories);
      } catch (error) {
        console.error(error);
      }

    }

    fetchAllCustomizations()
    fetchAllCategories()
  }, [restaurantId])


  React.useEffect(() => {
    console.log("menuItemCustomizations", menuItemCustomizations);
  }, [menuItemCustomizations])

  const fetchMenuItems = async () => {
    if (!restaurantId) {
      throw new Error('Restaurant ID is undefined');
    }
    try {
      const menuItemRef = collection(db, `restaurant/${restaurantId}/menuItems`);
      const menuItemSnapshot = await getDocs(menuItemRef)

      const fetchedMenuItems: MenuItem[] = menuItemSnapshot.docs.map(doc => {
        const data = doc.data() as MenuItem;
        return {
          ...data,
          id: doc.id,
          dateAdded: data.dateAdded instanceof Timestamp ? data.dateAdded.toDate() : data.dateAdded,
        };
      });
      setMenuItems(fetchedMenuItems)

    } catch (error) {
      console.error(error);
    }
  }

  // const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (file) {
  //     setDialogData((prevData) => ({
  //       ...prevData,
  //       image: file,
  //     }));
  //   }
  // };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDialogData((prevData) => ({
      ...prevData,
      imageURL: e.target.value,
    }));
  };


  React.useEffect(() => {
    const newPageCount = Math.max(1, Math.floor(menuItems.length / itemsPerPage) + (menuItems.length % itemsPerPage === 0 ? 0 : 1));
    setPageCount(newPageCount);

    // If current page exceeds the new page count, reset to the last page
    if (page > newPageCount) {
      setPage(newPageCount);
    }
  }, [menuItems, page]);
  // Paginate items based on current page
  const paginatedItems = menuItems.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const paginatedCategories = menuItemCategories.slice((page - 1) * itemsPerPage,
    page * itemsPerPage)

  const handleDialogOpen = (item?: MenuItem, index?: number) => {
    setErrors({ name: "", price: "", category: "", general: "" });
    setIsEdit(!!item);
    setEditIndex(index ?? null);
    setDialogData(item || { isAvailable: true });
    setDialogOpen(true);

  }

  // Handle page change event
  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDialogData({});
  };

  const handleDialogSave = async () => {
    setErrors({ name: "", price: "", category: "", general: "" });
    if (!restaurantId || !authEmployee?.employeeID) {
      console.error("Restaurant ID or employee ID is missing.");
      return;
    }
    let hasErrors = false
    if (!dialogData.name) {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!dialogData.price) {
      setErrors((prev) => ({ ...prev, price: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!dialogData.categoryId) {
      setErrors((prev) => ({ ...prev, category: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!hasErrors) {
      if (isEdit && editIndex !== null) {
        const selectedMenuItem = paginatedItems[editIndex]

        const hasMenuItemChanged = selectedMenuItem.name !== dialogData.name ||
          selectedMenuItem.categoryId !== dialogData.categoryId ||
          selectedMenuItem.price !== dialogData.price ||
          selectedMenuItem.calories !== dialogData.calories ||
          selectedMenuItem.description !== dialogData.description ||
          selectedMenuItem.customizationIds !== dialogData.customizationIds ||
          selectedMenuItem.isAvailable !== dialogData.isAvailable ||
          selectedMenuItem.imageURL !== dialogData.imageURL

        if (hasMenuItemChanged) {
          try {
            console.log("selectedMenuItem.id:", selectedMenuItem.id)
            const menuItemRef = doc(db, `restaurant/${restaurantId}/menuItems/${selectedMenuItem.id}`);
            console.log("dialogdata:", dialogData)
            await updateDoc(menuItemRef, {
              name: dialogData.name,
              categoryId: dialogData.categoryId,
              price: dialogData.price,
              calories: dialogData.calories || 0,
              description: dialogData.description || "",
              customizationIds: dialogData.customizationIds || [],
              isAvailable: dialogData.isAvailable,
              imageURL: dialogData.imageURL,
              dateAdded: Timestamp.now(),
            });

            const updatedMenuItem = menuItems.map((item, i) =>
              i === editIndex
                ? { ...item, ...dialogData, dateAdded: Timestamp.now().toDate() }
                : item
            );
            setMenuItems(updatedMenuItem);
            setSnackbarMessage("Item updated successfully!");
          } catch (error) {
            if (error instanceof Error) {
              setErrors((prev) => ({ ...prev, general: error.message }));
            } else {
              setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
            }
            setSnackbarMessage("Failed to update item.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            return;

          }
        }

      } else if (!isEdit) {
        try {

          const newMenuItemRef = doc(collection(db, `restaurant/${restaurantId}/menuItems`));

          const newMenuItem = {
            id: newMenuItemRef.id,
            name: dialogData.name,
            categoryId: dialogData.categoryId,
            price: dialogData.price,
            calories: dialogData.calories || 0,
            description: dialogData.description || "",
            customizationIds: dialogData.customizationIds || [],
            isAvailable: dialogData.isAvailable,
            imageURL: dialogData.imageURL,
            addedBy: authEmployee.employeeID,
            dateAdded: Timestamp.now(),
          } as MenuItem;

          await setDoc(newMenuItemRef, newMenuItem);


          setMenuItems((prev) => [...prev, { ...newMenuItem, dateAdded: (newMenuItem.dateAdded as Timestamp).toDate() } as MenuItem]);
          setSnackbarMessage("Item added successfully!");


        }
        catch (error) {
          if (error instanceof Error) {
            setErrors((prev) => ({ ...prev, general: error.message }));
          } else {
            setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
          }
          setSnackbarMessage("Failed to add item.");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
          return;


        }

      }
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
      handleDialogClose();
    }
  };

  // Helper function to calculate total pages
  const getTotalPages = (totalItems: number, itemsPerPage: number) => {
    const pages = [];
    let remainingItems = totalItems;

    // Create pages based on items per page
    while (remainingItems > 0) {
      pages.push(true); // Representing a page with items
      remainingItems -= itemsPerPage;
    }

    return pages.length || 1; // At least 1 page even if there are no items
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
      const selectedMenuItem = paginatedItems[deleteIndex];
      const selectedId = selectedMenuItem.id
      try {
        const categoryRef = doc(db, `restaurant/${restaurantId}/menuItems/${selectedMenuItem.id}`);
        await deleteDoc(categoryRef);

        const updatedMenuItems = menuItems.filter((m) => m.id !== selectedId);
        setMenuItems(updatedMenuItems);
        setSnackbarMessage("Item deleted successfully!");
        setSnackbarSeverity("success");
        setPageCount(Math.ceil(updatedMenuItems.length / itemsPerPage));
      } catch (error) {
        console.error("Failed to delete category:", error);
        setSnackbarMessage("Failed to delete category.");
        setSnackbarSeverity("error");
      }

      const totalPages = getTotalPages(menuItems.length, itemsPerPage);
      setPageCount(totalPages);

      setSnackbarOpen(true);
    }
    handleDeleteClose();
  };

  const toggleRow = (index: number) => {
    setOpenRow((prev) => (prev === index ? null : index));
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


  return (
    <Box sx={{ p: 3 }}>
      {authEmployee?.employeeRole.isManager &&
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
        onClick={() => {
          setEditIndex(null)
          handleDialogOpen()
        }}
      >
        Add New Item
      </Button>
      }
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
                {authEmployee?.employeeRole.isManager && <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Created By</TableCell>}
                <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Item Availability</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedItems.map((item, index) => (
                <React.Fragment key={index}>
                  <TableRow onClick={() => toggleRow(index)} sx={item.isAvailable ? null : { backgroundColor: 'rgba(255, 0, 0, 0.1)' }}>
                    <TableCell>
                      <img
                        src={getImageSrc(item.imageURL)}
                        alt={item.name}
                        style={{ width: "90px", height: "90px", borderRadius: "50%" }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.name}</TableCell>
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{paginatedCategories[index]?.name}</TableCell>
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>${item.price}</TableCell>
                    {authEmployee?.employeeRole.isManager && <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}><Button
                                                                        variant="outlined"
                                                                        sx={{ borderRadius: "20px", fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" } }}
                                                                      >
                                                                        {item.addedBy}
                                                                      </Button></TableCell> }
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.isAvailable ? <CheckCircleIcon fontSize="large" sx={{ color: 'green' }} /> : <CancelIcon fontSize="large" sx={{ color: 'red' }} />}</TableCell>
                    {authEmployee?.employeeRole.isManager && <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>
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
                    </TableCell>}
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
                            {item.description !== "" ? (
                              <>
                                <strong>Description:</strong> {item.description}
                              </>
                            ) : null}

                          </Typography>
                          <Typography variant="body2">
                            {item.customizationIds.length !== 0 && menuItemCustomizations.length !== 0 ? (
                              <>
                                <strong>Customizations:</strong>
                                {menuItemCustomizations[index].map((customization: Customization, idx) => (
                                  <div key={idx}>
                                    <strong style={{ marginLeft: "20px" }}>{customization.name}:</strong>
                                    {customization.options.map((option, indx) =>
                                      indx == customization.options.length - 1 ?
                                        option.name : `${option.name}, `
                                    )}
                                  </div>
                                ))}
                              </>
                            ) : null}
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
                minWidth: pageCount === 1 ? "200px" : pageCount === 2 ? "250px" : "300px", // Manual width settings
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
          {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
          <FormControlLabel
            control={
              <Checkbox
                checked={dialogData.isAvailable || false}
                onChange={(e) =>
                  setDialogData((prev) => ({
                    ...prev,
                    isAvailable: e.target.checked,
                  }))
                }
              />
            }
            label="Is Available"
          />
          <TextField
            fullWidth
            label="Name"
            value={dialogData.name || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, name: e.target.value })
            }
            sx={{ marginBottom: 2, marginTop: 1 }}
          />
          {errors.name && <p className="text-red-500 text-sm mb-4">{errors.name}</p>}
          <Select
            fullWidth
            value={dialogData.categoryId || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, categoryId: e.target.value })
            }
            displayEmpty
            sx={{ marginBottom: 2 }}
          >
            <DropDownItem value="" disabled>
              Category
            </DropDownItem>

            {allCategories.map((category) => (
              <DropDownItem key={category.id} value={category.id}>
                {category.name}
              </DropDownItem>
            ))}
          </Select>
          {errors.category && <p className="text-red-500 text-sm mb-4">{errors.category}</p>}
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
          {errors.price && <p className="text-red-500 text-sm mb-4">{errors.price}</p>}
          <TextField
            fullWidth
            label="Calories (Optional)"
            type="number"
            value={dialogData.calories || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, calories: +e.target.value })
            }
            sx={{ marginBottom: 2 }}
          />
          <TextField
            fullWidth
            label="Description (Optional)"
            value={dialogData.description || ""}
            onChange={(e) =>
              setDialogData({ ...dialogData, description: e.target.value })
            }
            sx={{ marginBottom: 2 }}
          />
          <Select
            fullWidth
            multiple
            value={dialogData.customizationIds || []}
            onChange={(e) =>
              setDialogData({ ...dialogData, customizationIds: e.target.value as string[] })
            }
            displayEmpty
            renderValue={(selected) =>
              selected.length > 0
                ? allCustomizations
                  .filter((customization) => selected.includes(customization.id))
                  .map((customization) => customization.name)
                  .join(", ")
                : "Customizations"
            }
            sx={{ marginBottom: 2 }}
          >
            {allCustomizations.map((customization) => {
              const optionNames = customization.options
                .map((option) => option.name)
                .join(", ");

              return (
                <DropDownItem key={customization.id} value={customization.id}>
                  {customization.name} ({optionNames})
                </DropDownItem>
              );
            })}
          </Select>
          <TextField
            fullWidth
            label="Image URL"
            value={typeof dialogData.imageURL === "string" ? dialogData.imageURL : ""}
            onChange={handleImageUrlChange}
            sx={{ marginBottom: 2 }}
          />
          {/* <input
            accept="image/*"
            style={{ display: "none" }}
            id="image-upload"
            type="file"
            onChange={handleFileChange}
          /> 
          {dialogData.imageURL && typeof dialogData.imageURL !== "string" && (
            <TextField
              fullWidth
              label="Image File Name"
              value={dialogData.imageURL.name}
              sx={{ marginBottom: 2 }}
            />
          )} 
          {!dialogData.imageURL && (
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
          )}
          {dialogData.imageURL && (
            <div>
              <label htmlFor="image-upload">
                <Button
                  variant="contained"
                  color="primary"
                  component="span"
                  startIcon={<AttachFileIcon />}
                  sx={{ marginBottom: 2 }}
                >
                  Re-upload Image
                </Button>
              </label>
            </div>
          )}

          {dialogData.imageURL && (
            <TextField
              fullWidth
              label="Image File Name"
              value={dialogData.imageURL}
              InputProps={{ readOnly: true }}
              sx={{ marginBottom: 2 }}
            />
          )} */}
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
      {authEmployee?.employeeRole.isManager ? <HelpBubble message={
        "Welcome to the Menu page!\\n" +
        "Here you can create new items, edit details like names, prices, and descriptions, customize options, or remove items that are no longer available.\\n" +
        "Keep your menu fresh and up to date to give customers the best experience!"
      } /> : <HelpBubble message={
        "Welcome to the Menu page!\\n" +
        "Here you can browse all available menu items, including their names, prices, descriptions, and customizations.\\n" +
        "Use this page to stay familiar with the offerings and help customers make informed choices."
      } />}
      
    </Box>
  );
};

export default MenuPage;
