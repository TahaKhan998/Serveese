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
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import EditNoteIcon from '@mui/icons-material/EditNote';
import { Customization, CustomizationOption } from "@/types/common";
import { addDoc, collection, deleteDoc, doc, getDocs, setDoc, Timestamp, updateDoc, writeBatch } from "firebase/firestore";

import { db } from "@/app/firebase/config"
import { useUserAuth } from "@/contexts/UserAuthContext";
import HelpBubble from "@/components/HelpBubble";

const CustomizationsPage: React.FC = () => {
  const [customizationItems, setCustomizationItems] = useState<Customization[]>([]);
  const [openRow, setOpenRow] = useState<number | null>(0);
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 4;
  const [pageCount, setPageCount] = useState<number>(Math.ceil(customizationItems.length / itemsPerPage));
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogData, setDialogData] = useState<Partial<Customization>>({
    name: "",
    isMandatory: false,
    options: [],
  });
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const [errors, setErrors] = useState({
    name: "",
    options: "",
    general: "",
  });
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;


  React.useEffect(() => {
    fetchCustomizations();
  }, [])

  const fetchCustomizations = async () => {
    if (!restaurantId) {
      throw new Error('Restaurant ID is undefined');
    }
    try {
      const customizationRef = collection(db, `restaurant/${restaurantId}/customizations`);
      const customizationSnapshot = await getDocs(customizationRef)


      const customizationsWithOptions: Customization[] = await Promise.all(
        customizationSnapshot.docs.map(async (custDoc) => {
          let customizationData = custDoc.data() as Customization;
          customizationData = {
            ...customizationData,
            id: custDoc.id,
            dateAdded: customizationData.dateAdded instanceof Timestamp
              ? customizationData.dateAdded.toDate()
              : customizationData.dateAdded,
          }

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
      setCustomizationItems(customizationsWithOptions);
    } catch (error) {
      console.error(error);
    }
  }

  React.useEffect(() => {
    const newPageCount = Math.max(1, Math.floor(customizationItems.length / itemsPerPage) + (customizationItems.length % itemsPerPage === 0 ? 0 : 1));
    setPageCount(newPageCount);

    if (page > newPageCount) {
      setPage(newPageCount);
    }
  }, [customizationItems, page]); // Recalculate when addonsItems or page changes

  // Paginate items based on current page
  const paginatedItems = customizationItems.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const handleDialogOpen = (item?: Customization, index?: number) => {
    setErrors({ name: "", options: "", general: "" });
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
    setErrors({ name: "", options: "", general: "" });
    console.log("Dialog data:", dialogData)
    if (!restaurantId || !authEmployee?.employeeID) {
      console.error("Restaurant ID or employee ID is missing.");
      return;
    }
    let hasErrors = false
    if (!dialogData.name) {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!dialogData.options || dialogData.options.length === 0) {
      setErrors((prev) => ({ ...prev, name: "At least one option is required." }))
      hasErrors = true;
    }
    else if (dialogData.options?.some((option) => !option.name || option.price < 0)) {
      setErrors((prev) => ({ ...prev, general: "All options must have a valid name and price." }));
      hasErrors = true;
    }
    if (!hasErrors) {
      if (isEdit && editIndex !== null) {
        const selectedCustomization = paginatedItems[editIndex];

        const hasCustomizationChanged =
          selectedCustomization.name !== dialogData.name ||
          selectedCustomization.isMandatory !== dialogData.isMandatory;

        const optionsHaveChanged =
          dialogData.options?.length !== selectedCustomization.options.length ||
          dialogData.options?.some((option, index) => {
            const originalOption = selectedCustomization.options[index];
            return (
              !originalOption ||
              option.name !== originalOption.name ||
              option.price !== originalOption.price ||
              option.extraCalories !== originalOption.extraCalories
            );
          });

        if (hasCustomizationChanged || optionsHaveChanged) {
          try {
            const customizationRef = doc(
              db,
              `restaurant/${restaurantId}/customizations/${selectedCustomization.id}`
            );

            if (hasCustomizationChanged) {
              await updateDoc(customizationRef, {
                name: dialogData.name,
                isMandatory: dialogData.isMandatory,
                dateAdded: Timestamp.now(),
              });
            }

            if (optionsHaveChanged) {
              const optionsCollectionRef = collection(customizationRef, "options");
              const batch = writeBatch(db);

              const optionsSnapshot = await getDocs(optionsCollectionRef);
              optionsSnapshot.forEach((doc) => batch.delete(doc.ref));

              dialogData.options?.forEach((option) => {
                const newOptionRef = doc(optionsCollectionRef);
                batch.set(newOptionRef, {
                  name: option.name,
                  price: option.price,
                  extraCalories: option.extraCalories,
                });
              });

              await batch.commit();
            }

            const updatedCustomizations = customizationItems.map((item, i) =>
              i === editIndex
                ? { ...item, ...dialogData, dateAdded: Timestamp.now().toDate() }
                : item
            );
            setCustomizationItems(updatedCustomizations);
            setSnackbarMessage("Customization updated successfully!");

          } catch (error) {
            if (error instanceof Error) {
              setErrors((prev) => ({ ...prev, general: error.message }));
            } else {
              setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
            }
            setSnackbarMessage("Failed to update customization.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            return;
          }
        }

      } else if (!isEdit) {
        try {
          const customizationRef = doc(collection(db, `restaurant/${restaurantId}/customizations`));
          const newCustomization = {
            id: customizationRef.id,
            name: dialogData.name,
            isMandatory: dialogData.isMandatory ? dialogData.isMandatory : false,
            addedBy: authEmployee.employeeID,
            dateAdded: Timestamp.now(),
          };

          await setDoc(customizationRef, newCustomization);

          const optionsCollectionRef = collection(customizationRef, "options");
          if (dialogData.options) {
            await Promise.all(
              dialogData.options.map((option) =>
                addDoc(optionsCollectionRef, {
                  name: option.name,
                  price: option.price,
                  extraCalories: option.extraCalories,
                })
              )
            );
          }

          setCustomizationItems((prev) => [
            ...prev,
            { ...newCustomization, options: dialogData.options, dateAdded: Timestamp.now().toDate() } as Customization,
          ]);

          setSnackbarMessage("Customization added successfully!");

          setSnackbarSeverity("success");
        } catch (error) {
          if (error instanceof Error) {
            setErrors((prev) => ({ ...prev, general: error.message }));
          } else {
            setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
          }
          setSnackbarMessage("Failed to add new customization.");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
          return;
        }
        setPageCount(Math.ceil(customizationItems.length / itemsPerPage));
      }
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
      handleDialogClose();
    }
  };

  // React.useEffect(() => {
  //   console.log("Custs changes:", customizationItems)
  // }, [customizationItems])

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

      const selectedCustomization = paginatedItems[deleteIndex];
      console.log("cust to delete:", selectedCustomization)
      try {
        const customizationRef = doc(db, `restaurant/${restaurantId}/customizations/${selectedCustomization.id}`);
        await deleteDoc(customizationRef);

        const updatedCustomizations = customizationItems.filter((c) => c.id !== selectedCustomization.id);
        setCustomizationItems(updatedCustomizations);
        setSnackbarMessage("Customization deleted successfully!");
        setSnackbarSeverity("success");
        setPageCount(Math.ceil(updatedCustomizations.length / itemsPerPage));
      } catch (error) {
        setSnackbarMessage("Failed to delete customization.");
        setSnackbarSeverity("error");
      }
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
        Add New Customization
      </Button>}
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
                <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Customization Name</TableCell>
                {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Created By</TableCell>}
                {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Last Updated</TableCell>}
                <TableCell sx={{ fontWeight: "bold", fontSize: "1.3rem", textAlign: "center" }}>Type</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedItems.map((item, index) => (
                <React.Fragment key={index}>
                  <TableRow onClick={() => toggleRow(index)}>
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{item.name}</TableCell>
                    {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}><Button
                                                    variant="outlined"
                                                    sx={{ borderRadius: "20px", fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" } }}
                                                  >
                                                    {item.addedBy}
                                                  </Button></TableCell> }
                    {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>{(item.dateAdded).toLocaleString()}</TableCell>}
                    <TableCell sx={{ fontSize: "1.1rem", textAlign: "center", color: item.isMandatory ? "red" : "green" }}>{item.isMandatory ? "Mandatory" : "Optional"}</TableCell>
                    {authEmployee?.employeeRole.isManager &&<TableCell sx={{ fontSize: "1.1rem", textAlign: "center" }}>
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
                            <strong>Options:</strong> {item.options.map((option, idx) => idx === item.options.length - 1 ? option.name : `${option.name}, `)}
                          </Typography>
                          <Typography variant="body2">
                            <strong>
                              {item.isMandatory ? "Mandatory Customization" : "Optional Customization"}
                            </strong>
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
        <DialogTitle>{isEdit ? "Edit Customization" : "Add New Customization"}</DialogTitle>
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
          <div>
            {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
          </div>

          <FormControlLabel
            control={
              <Checkbox
                checked={dialogData.isMandatory || false}
                onChange={(e) =>
                  setDialogData((prev) => ({
                    ...prev,
                    isMandatory: e.target.checked,
                  }))
                }
              />
            }
            label="Is Mandatory"
          />
          <div>
            {errors.options && <p className="text-red-500 text-sm mt-2">{errors.options}</p>}
            <Typography variant="subtitle1" sx={{ marginTop: 2 }}>
              Options:
            </Typography>
            {(dialogData.options || []).map((option, index) => (
              <div key={index} className="flex items-center space-x-3 mt-2">
                <TextField
                  label="Option Name"
                  value={option.name}
                  onChange={(e) =>
                    setDialogData((prev) => {
                      const updatedOptions = [...(prev.options || [])];
                      updatedOptions[index] = { ...updatedOptions[index], name: e.target.value };
                      return { ...prev, options: updatedOptions };
                    })
                  }
                  sx={{ width: "40%", marginRight: 1 }}
                />
                <TextField
                  label="Price"
                  type="number"
                  value={option.price || 0}
                  onChange={(e) =>
                    setDialogData((prev) => {
                      const updatedOptions = [...(prev.options || [])];
                      updatedOptions[index] = { ...updatedOptions[index], price: Number(e.target.value) };
                      return { ...prev, options: updatedOptions };
                    })
                  }
                  sx={{ width: "20%", marginRight: 1 }}
                />
                <TextField
                  label="Extra Calories"
                  type="number"
                  value={option.extraCalories || 0}
                  onChange={(e) =>
                    setDialogData((prev) => {
                      const updatedOptions = [...(prev.options || [])];
                      updatedOptions[index] = { ...updatedOptions[index], extraCalories: Number(e.target.value) };
                      return { ...prev, options: updatedOptions };
                    })
                  }
                  sx={{ width: "20%", marginRight: 1 }}
                />
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => {
                    setDialogData((prev) => ({
                      ...prev,
                      options: (prev.options || []).filter((_, i) => i !== index),
                    }));
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              variant="outlined"
              sx={{ marginTop: 2 }}
              onClick={() => {
                setDialogData((prev) => ({
                  ...prev,
                  options: [...(prev.options || []), { id: "", name: "", price: 0, extraCalories: 0 }],
                }));
              }}
            >
              Add Option
            </Button>
          </div>
          {errors.general && <p className="text-red-500 text-sm mt-4 text-center">{errors.general}</p>}

        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button onClick={handleDialogSave}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={handleDeleteClose}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this addon?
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
      <HelpBubble message={
        "Manage your Customizations here!\\n" +
        "Here you can view available options for menu items, such as sizes or extra ingredients,\\n" +
        "Familiarize yourself with the customization options to better assist customers in choosing their preferences."
      } />
    </Box>
  );
};

export default CustomizationsPage;
