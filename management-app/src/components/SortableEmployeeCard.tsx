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
