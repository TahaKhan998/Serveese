// components/SortableEmployeeCard.tsx
"use client";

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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { Employee, EmployeeStatus } from "@/types/common";
import useUpdateStatus from "@/hooks/employee/useUpdateStatus";
import { KudosButton } from "./KudosButton";
import { SelectChangeEvent } from "@mui/material/Select";

interface Props {
  employee: Employee;
  generateAvatar: (seed: string) => string;
}

const statusOptionsEmployee = ["Available", "Serving", "Break", "Off Duty"];
const statusOptionsManager = ["On Duty", "Busy", "Break", "Off Duty"];

export default function SortableEmployeeCard({
  employee,
  generateAvatar,
}: Props) {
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
    opacity: isDragging ? 0.8 : 1,
  };

  const updateStatus = useUpdateStatus();

  // Inline mapping
  const mapStatusForUpload = (isEmp: boolean, disp: string): EmployeeStatus => {
    if (isEmp) {
      if (disp === "Available") return "available";
      if (disp === "Serving") return "serving";
      if (disp === "Break") return "break";
      if (disp === "Off Duty") return "off duty";
    } else {
      if (disp === "On Duty") return "on Duty";
      if (disp === "Busy") return "busy";
      if (disp === "Break") return "break";
      if (disp === "Off Duty") return "off duty";
    }
    return disp as EmployeeStatus;
  };

  const mapStatusForDisplay = (
    isEmp: boolean,
    stored: EmployeeStatus
  ): string => {
    if (isEmp) {
      if (stored === "available") return "Available";
      if (stored === "serving") return "Serving";
      if (stored === "break") return "Break";
      if (stored === "off duty") return "Off Duty";
    } else {
      if (stored === "on Duty") return "On Duty";
      if (stored === "busy") return "Busy";
      if (stored === "break") return "Break";
      if (stored === "off duty") return "Off Duty";
    }
    return stored;
  };

  const [displayStatus, setDisplayStatus] = useState<string>(
    mapStatusForDisplay(
      employee.employeeRole.isEmployee,
      employee.employeeStatus
    )
  );
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (e: SelectChangeEvent<string>) => {
    const newDisp = e.target.value;
    setDisplayStatus(newDisp);

    const newStored = mapStatusForUpload(
      employee.employeeRole.isEmployee,
      newDisp
    );

    setLoading(true);
    const ok = await updateStatus(employee.employeeID, newStored);
    setLoading(false);

    if (!ok) {
      const prev = mapStatusForDisplay(
        employee.employeeRole.isEmployee,
        employee.employeeStatus
      );
      setDisplayStatus(prev);
      alert("Failed to update status");
    }
  };

  const options = employee.employeeRole.isEmployee
    ? statusOptionsEmployee
    : statusOptionsManager;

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
        sx={{
          boxShadow: 2,
          borderRadius: 2,
          backgroundColor: isDragging ? "#f0f0f0" : "#fff",
        }}
      >
        <CardContent>
          {/* Top row: status dropdown + drag handle */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel id={`status-label-${employee.employeeID}`}>
                Status
              </InputLabel>
              <Select
                labelId={`status-label-${employee.employeeID}`}
                value={displayStatus}
                label="Status"
                onChange={handleStatusChange}
                disabled={loading}
              >
                {options.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {loading ? (
              <CircularProgress size={24} />
            ) : (
              <IconButton
                {...listeners}
                {...attributes}
                sx={{
                  cursor: "grab",
                  color: "#9e9e9e",
                  "&:active": { cursor: "grabbing" },
                }}
                aria-label="drag handle"
              >
                <DragIndicatorIcon />
              </IconButton>
            )}
          </Box>

          {/* Avatar */}
          <Box sx={{ textAlign: "center", mb: 2 }}>
            <img
              src={generateAvatar(employee.employeeName)}
              alt={`${employee.employeeName}'s avatar`}
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                backgroundColor: "#e0e0e0",
                margin: "auto",
              }}
            />
          </Box>

          {/* Name */}
          <Typography variant="h6" align="center" gutterBottom>
            {employee.employeeName}
          </Typography>

          {/* Kudos Button */}
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <KudosButton
              text="Send Kudos"
              borderRadius="full"
              primaryColor="purple"
              size="lg"
            />
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );
}
