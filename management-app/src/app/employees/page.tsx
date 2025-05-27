"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  Checkbox,
  FormControlLabel,
  InputLabel,
  Autocomplete,
  TextareaAutosize,
} from "@mui/material";
import { createAvatar } from "@dicebear/core";
import { lorelei } from "@dicebear/collection";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  MeasuringStrategy,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortableEmployeeCard from "@/components/SortableEmployeeCard";
import { Employee, EmployeeStatus } from "@/types/common";
import { useUserAuth } from "@/contexts/UserAuthContext";
import useEmployees from "@/hooks/employee/useEmployee";
import useUpdateStatus from "@/hooks/employee/useUpdateStatus";
import HelpBubble from "@/components/HelpBubble";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";

const SORT_OPTIONS = {
  ALPHABETICAL: "alphabetical",
  AVAILABILITY: "availability",
  BUSIEST: "busiest",
};

export default function EmployeeManagement() {
  const generateAvatar = (seed: string) => {
    const avatar = createAvatar(lorelei, { seed });
    return avatar.toDataUri();
  };

  // Initialize state with empty arrays instead of dummy data
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [notification, setNotification] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null
  );
  const [openDialog, setOpenDialog] = useState(false);
  const [showOffDuty, setShowOffDuty] = useState<boolean>(true);
  const [showBreak, setShowBreak] = useState<boolean>(true);
  const [newEmployee, setNewEmployee] = useState({
    employeeName: "",
    employeeEmail: "",
    employeePhoneNo: "",
    employeeRole: { isEmployee: true, isManager: false },
  });
  const [sortOption, setSortOption] = useState<string>(
    SORT_OPTIONS.ALPHABETICAL
  );

  const { authEmployee, isLoaded } = useUserAuth();
  const fetchEmployees = useEmployees();

  useEffect(() => {
    const fetchAndSetEmployees = async () => {
      if (authEmployee?.restaurantId) {
        const fetchedEmployees = await fetchEmployees(
          authEmployee.restaurantId
        );
        const filteredEmployees = fetchedEmployees.filter(
          (employee) =>
            employee.restaurantId === authEmployee.restaurantId &&
            employee.employeeRole?.isEmployee === true
        );

        const sortedEmployees = sortEmployees(filteredEmployees, sortOption);
        setAllEmployees(sortedEmployees);
        setEmployees(sortedEmployees);
      }
    };

    if (isLoaded && authEmployee?.restaurantId) {
      fetchAndSetEmployees();
    }
  }, [authEmployee?.restaurantId, isLoaded, sortOption]);

  const handleDialogClose = () => {
    setOpenDialog(false);
    setNewEmployee({
      employeeName: "",
      employeeEmail: "",
      employeePhoneNo: "",
      employeeRole: { isEmployee: true, isManager: false },
    });
  };

  const handleDialogOpen = () => {
    setOpenDialog(true);
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewEmployee((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleAddEmployee = () => {
    if (
      newEmployee.employeeName &&
      newEmployee.employeeEmail &&
      newEmployee.employeePhoneNo
    ) {
      setEmployees((prevEmployees) => [
        ...prevEmployees,
        {
          ...newEmployee,
          employeeID: `EMP${prevEmployees.length + 1}`,
          restaurantId: "rest1",
          employeeStatus: "off duty",
        },
      ]);
      handleDialogClose();
    } else {
      alert("Please fill all required fields.");
    }
  };

  const sendNotification = async () => {
    if (!selectedEmployeeId || !notification.trim() || !authEmployee) return;

    try {
      await addDoc(collection(db, "notifications"), {
        restaurantId: authEmployee.restaurantId,
        toEmployeeId: selectedEmployeeId,
        title: "Message from Manager", // or let the manager enter a subject
        description: notification.trim(),
        status: "sent",
        isCustomerCall: false,
        timestamp: serverTimestamp(),
      });

      // reset form
      setNotification("");
      setSelectedEmployeeId(null);
    } catch (err) {
      console.error("Failed to send notification", err);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: undefined,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = employees.findIndex(
        (emp) => emp.employeeID === active.id
      );
      const newIndex = employees.findIndex((emp) => emp.employeeID === over.id);
      // Create a new array copy before reordering
      const reorderedEmployees = arrayMove([...employees], oldIndex, newIndex);
      setEmployees(reorderedEmployees);
    }
  };

  const sortEmployees = (
    employeesList: Employee[],
    option: string
  ): Employee[] => {
    const sorted = employeesList.filter((employee) => {
      const status = employee.employeeStatus as EmployeeStatus;
      if (!showBreak && status === "break") return false;
      if (!showOffDuty && status === "off duty") return false;
      return true;
    });
    switch (option) {
      case SORT_OPTIONS.AVAILABILITY:
        sorted.sort((a, b) => {
          const priority = {
            available: 1,
            break: 2,
            serving: 3,
            "off duty": 4,
            "on Duty": 5,
            busy: 6,
          };
          if (a.employeeStatus !== b.employeeStatus) {
            return (
              (priority[a.employeeStatus] || 5) -
              (priority[b.employeeStatus] || 5)
            );
          }
          if (a.employeeStatus === "serving") {
            const aTables = a.tableNumbers ? a.tableNumbers.length : 0;
            const bTables = b.tableNumbers ? b.tableNumbers.length : 0;
            return aTables - bTables;
          }
          return 0;
        });
        break;
      case SORT_OPTIONS.BUSIEST:
        sorted.sort((a, b) => {
          const priority = {
            serving: 1,
            available: 2,
            break: 3,
            "off duty": 4,
            "on Duty": 5,
            busy: 6,
          };
          if (a.employeeStatus !== b.employeeStatus) {
            return (
              (priority[a.employeeStatus] || 5) -
              (priority[b.employeeStatus] || 5)
            );
          }
          if (a.employeeStatus === "serving") {
            const aTables = a.tableNumbers ? a.tableNumbers.length : 0;
            const bTables = b.tableNumbers ? b.tableNumbers.length : 0;
            return bTables - aTables;
          }
          return 0;
        });
        break;
      case SORT_OPTIONS.ALPHABETICAL:
        sorted.sort((a, b) => a.employeeName.localeCompare(b.employeeName));
        break;
      default:
        break;
    }
    return sorted;
  };

  const applySorting = () => {
    const sortedEmployees = sortEmployees([...employees], sortOption);
    setEmployees(sortedEmployees);
    setAllEmployees(sortedEmployees);
  };

  return (
    <Box sx={{ minHeight: "100vh", p: { md: 2.5, lg: 3, xl: 4 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography
          sx={{ fontSize: { md: "1.75rem", lg: "2rem", xl: "2.25rem" } }}
          variant="h4"
          fontWeight="bold"
          color="textPrimary"
        >
          Staff Manager
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-around",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* Checkboxes for Filtering */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={showOffDuty}
                  onChange={(e) => setShowOffDuty(!showOffDuty)}
                  color="primary"
                  size="small"
                />
              }
              label={
                <Typography sx={{ fontSize: { md: "0.875rem", lg: "0.9rem" } }}>
                  Show Off Duty
                </Typography>
              }
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={showBreak}
                  onChange={(e) => setShowBreak(!showBreak)}
                  color="primary"
                  size="small"
                />
              }
              label={
                <Typography sx={{ fontSize: { md: "0.875rem", lg: "0.9rem" } }}>
                  Show Break
                </Typography>
              }
            />
          </Box>
          {/* Sorting Options */}
          <Box sx={{ display: "flex", marginRight: 5 }}>
            <FormControl sx={{ minWidth: 200 }} size="small">
              <InputLabel id="sort-select-label">Sort Employees</InputLabel>
              <Select
                labelId="sort-select-label"
                id="sort-select"
                value={sortOption}
                label="Sort Employees"
                onChange={(e) => {
                  setSortOption(e.target.value);
                  applySorting();
                }}
                sx={{
                  backgroundColor: "white",
                  fontSize: { md: "0.875rem", lg: "0.9rem" },
                }}
              >
                <MenuItem value={SORT_OPTIONS.ALPHABETICAL}>
                  Sort by Name (A-Z)
                </MenuItem>
                <MenuItem value={SORT_OPTIONS.AVAILABILITY}>
                  Sort by Availability
                </MenuItem>
                <MenuItem value={SORT_OPTIONS.BUSIEST}>
                  Sort by Busiest
                </MenuItem>
              </Select>
            </FormControl>
          </Box>
          {/* Add Employee Button */}
          <Button
            variant="contained"
            sx={{
              fontSize: { md: "0.8rem", lg: "0.9rem", xl: "0.95rem" },
              padding: { md: "6px 12px", lg: "8px 16px" },
              bgcolor: "#4caf50",
              "&:hover": { bgcolor: "#388e3c" },
            }}
            onClick={handleDialogOpen}
          >
            Add Employee
          </Button>
        </Box>
      </Box>
      {/* Notification System */}
      <Card sx={{ mb: 4, boxShadow: 3 }}>
        <CardContent>
          <Typography
            variant="h6"
            sx={{ fontSize: { md: "1rem", lg: "1.1rem", xl: "1.15rem" } }}
            gutterBottom
            color="textPrimary"
          >
            Send Notification
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: { xs: "wrap", md: "nowrap" },
            }}
          >
            <FormControl sx={{ display: "flex", flex: 1 }}>
              <Autocomplete<Employee, false, false, false> // 👈 give Autocomplete the right generic
                options={employees}
                getOptionLabel={(emp) => emp.employeeName}
                isOptionEqualToValue={(opt, val) =>
                  opt.employeeID === val.employeeID
                }
                value={
                  employees.find((e) => e.employeeID === selectedEmployeeId) ||
                  null
                }
                onChange={(_e, emp) =>
                  setSelectedEmployeeId(emp?.employeeID || null)
                }
                renderInput={(params) => (
                  <TextField {...params} label="Select Employee" size="small" />
                )}
                renderOption={(props, option) => (
                  <li
                    {...props}
                    key={option.employeeID}
                    style={{ fontSize: "0.85rem" }}
                  >
                    {option.employeeName}
                  </li>
                )}
              />
            </FormControl>
            <TextField
              placeholder="Enter notification message..."
              value={notification}
              onChange={(e) => setNotification(e.target.value)}
              multiline
              minRows={1}
              size="small"
              sx={{
                height: "40px",
                flexGrow: { xs: 1, md: 3 },
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "#fff",
                  height: "100%",
                },
                "& .MuiInputBase-input": {
                  fontSize: "0.85rem",
                  padding: "10px 14px",
                },
                "& .MuiInputLabel-root": {
                  fontSize: "0.85rem",
                },
              }}
            />
            <Button
              variant="contained"
              disabled={!selectedEmployeeId || !notification.trim()}
              sx={{ bgcolor: "#2196f3", "&:hover": { bgcolor: "#1976d2" } }}
              onClick={sendNotification}
            >
              Send
            </Button>
          </Box>
        </CardContent>
      </Card>
      {/* Drag and Drop Context */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        measuring={{
          droppable: {
            strategy: MeasuringStrategy.Always,
          },
        }}
      >
        <SortableContext
          items={employees.map((emp) => emp.employeeID)}
          strategy={verticalListSortingStrategy}
        >
          <Grid container spacing={4}>
            {employees.map((employee) => (
              <SortableEmployeeCard
                key={employee.employeeID}
                employee={employee}
                generateAvatar={generateAvatar}
              />
            ))}
          </Grid>
        </SortableContext>
      </DndContext>
      {/* Add Employee Dialog */}
      <Dialog open={openDialog} onClose={handleDialogClose}>
        <DialogTitle>Add New Employee</DialogTitle>
        <DialogContent>
          <TextField
            label="Employee Name"
            name="employeeName"
            value={newEmployee.employeeName}
            onChange={handleFieldChange}
            fullWidth
            margin="normal"
            size="small"
          />
          <TextField
            label="Employee Email"
            name="employeeEmail"
            value={newEmployee.employeeEmail}
            onChange={handleFieldChange}
            fullWidth
            margin="normal"
            size="small"
          />
          <TextField
            label="Employee Phone No."
            name="employeePhoneNo"
            value={newEmployee.employeePhoneNo}
            onChange={handleFieldChange}
            fullWidth
            margin="normal"
            size="small"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="primary" size="small">
            Cancel
          </Button>
          <Button onClick={handleAddEmployee} color="primary" size="small">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
