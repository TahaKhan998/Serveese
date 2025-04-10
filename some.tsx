import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Grid,
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { Employee, EmployeeStatus } from "@/types/common";
import useUpdateStatus from "@/hooks/employee/useUpdateStatus";
import { SelectChangeEvent } from "@mui/material/Select";

interface SortableEmployeeCardProps {
  employee: Employee;
  generateAvatar: (seed: string) => string;
}

const statusOptions: { label: string; value: EmployeeStatus }[] = [
  { label: "Available", value: "available" },
  { label: "Serving", value: "serving" },
  { label: "Break", value: "break" },
  { label: "Off Duty", value: "off duty" },
];

export default function SortableEmployeeCard({
  employee,
  generateAvatar,
}: SortableEmployeeCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: employee.employeeID });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const updateStatus = useUpdateStatus();
  const [localStatus, setLocalStatus] = useState<EmployeeStatus>(
    employee.employeeStatus
  );

  const handleStatusChange = async (e: SelectChangeEvent<EmployeeStatus>) => {
    const newStatus = e.target.value as EmployeeStatus;
    setLocalStatus(newStatus);
    await updateStatus(employee.employeeID, newStatus);
  };

  const statusColorMap: Record<
    EmployeeStatus,
    "success" | "default" | "warning" | "primary"
  > = {
    available: "success",
    serving: "primary",
    break: "warning",
    "off duty": "default",

    // manager-only statuses:
    "on Duty": "primary",
    busy: "default",
  };

  return (
    <Grid
      item
      xs={12}
      sm={6}
      md={4}
      ref={setNodeRef}
      style={style}
      {...attributes}
    >
      <Card
        elevation={3}
        sx={{
          borderRadius: 2,
          position: "relative",
          overflow: "visible",
        }}
      >
        <CardContent sx={{ p: 2, pt: 4 }}>
          {/* Drag Handle */}
          <IconButton
            {...listeners}
            size="small"
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              color: "text.secondary",
            }}
          >
            <DragIndicatorIcon fontSize="small" />
          </IconButton>

          {/* Status Pill */}
          <Chip
            label={localStatus}
            color={statusColorMap[localStatus]}
            size="small"
            sx={{ mb: 2 }}
          />

          {/* Avatar */}
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              overflow: "hidden",
              mx: "auto",
              mb: 2,
              boxShadow: 1,
            }}
          >
            <img
              src={generateAvatar(employee.employeeID)}
              alt={employee.employeeName}
              style={{ width: "100%", height: "100%" }}
            />
          </Box>

          {/* Name */}
          <Typography variant="h6" align="center" gutterBottom>
            {employee.employeeName}
          </Typography>

          {/* Status Dropdown */}
          <FormControl fullWidth size="small">
            <InputLabel id={`status-label-${employee.employeeID}`}>
              Status
            </InputLabel>
            <Select
              labelId={`status-label-${employee.employeeID}`}
              value={localStatus}
              label="Status"
              onChange={handleStatusChange}
            >
              {statusOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </CardContent>
      </Card>
    </Grid>
  );
}

("use client");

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
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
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

  // Initialize the status‑update hook
  const updateStatus = useUpdateStatus();

  // Called by each card when its dropdown changes
  const handleStatusChange = async (
    employeeID: string,
    newStatus: EmployeeStatus
  ) => {
    setEmployees((prev) =>
      prev.map((e) =>
        e.employeeID === employeeID ? { ...e, employeeStatus: newStatus } : e
      )
    );
    const ok = await updateStatus(employeeID, newStatus);
    if (!ok) {
      console.error("Failed to save status");
    }
  };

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

  const sendNotification = () => {
    if (selectedEmployee && notification.trim()) {
      alert(
        `Notification sent to ${
          employees.find((e) => e.employeeID === selectedEmployee)?.employeeName
        }: ${notification}`
      );
      setNotification("");
      setSelectedEmployee(null);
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
    <Box sx={{ minHeight: "100vh", p: 4 }}>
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
        <Typography variant="h4" fontWeight="bold" color="textPrimary">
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
                />
              }
              label="Show Off Duty"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={showBreak}
                  onChange={(e) => setShowBreak(!showBreak)}
                  color="primary"
                />
              }
              label="Show Break"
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
                  // Optionally call applySorting() if you want to re-sort manually now:
                  applySorting();
                }}
                sx={{ backgroundColor: "white" }}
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
            sx={{ bgcolor: "#4caf50", "&:hover": { bgcolor: "#388e3c" } }}
            onClick={handleDialogOpen}
          >
            Add Employee
          </Button>
        </Box>
      </Box>
      {/* Notification System */}
      <Card sx={{ mb: 4, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom color="textPrimary">
            Send Notification
          </Typography>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <FormControl sx={{ flex: 1 }}>
              <Autocomplete
                sx={{ height: 50 }}
                options={employees.map((employee) => employee.employeeName)}
                getOptionLabel={(option) => option || ""}
                value={selectedEmployee}
                onChange={(event, newValue) =>
                  setSelectedEmployee(newValue || null)
                }
                renderInput={(params) => (
                  <TextField {...params} label="Assigned Employee" />
                )}
              />
            </FormControl>
            <TextareaAutosize
              placeholder="Enter notification message..."
              value={notification}
              onChange={(e) => setNotification(e.target.value)}
              style={{
                width: 400,
                height: 56,
                minHeight: 56,
                maxHeight: "auto",
                borderRadius: "8px",
                backgroundColor: "#fff",
                flex: 6,
                border: "1px solid #ccc",
                textAlign: "left",
                paddingLeft: 10,
                lineHeight: "56px",
              }}
            />
            <Button
              variant="contained"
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
          />
          <TextField
            label="Employee Email"
            name="employeeEmail"
            value={newEmployee.employeeEmail}
            onChange={handleFieldChange}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Employee Phone No."
            name="employeePhoneNo"
            value={newEmployee.employeePhoneNo}
            onChange={handleFieldChange}
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="primary">
            Cancel
          </Button>
          <Button onClick={handleAddEmployee} color="primary">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { EmployeeStatus } from "@/types/common";

const useUpdateStatus = (): ((
  employeeID: string,
  newStatus: EmployeeStatus
) => Promise<boolean>) => {
  const updateStatus = async (
    employeeID: string,
    newStatus: EmployeeStatus
  ): Promise<boolean> => {
    try {
      // 1) Find the doc whose `employeeID` field matches
      const colRef = collection(db, "employee");
      const q = query(colRef, where("employeeID", "==", employeeID));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        console.error("No matching employee document for", employeeID);
        return false;
      }

      // 2) Update the first matching doc
      const docRef = snapshot.docs[0].ref;
      await updateDoc(docRef, { employeeStatus: newStatus });
      return true;
    } catch (error) {
      console.error("Error updating employee status:", error);
      return false;
    }
  };

  return updateStatus;
};

export default useUpdateStatus;
