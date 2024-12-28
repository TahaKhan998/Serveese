import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Grid, Card, CardContent, Box, Typography, IconButton, Tooltip } from "@mui/material";
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { Employee } from "@/types/common";
import { KudosButton } from "./KudosButton";

interface SortableEmployeeCardProps {
  employee: Employee;
  generateAvatar: (seed: string) => string;
}

const SortableEmployeeCard: React.FC<SortableEmployeeCardProps> = ({ employee, generateAvatar }) => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "#4caf50";
      case "off duty":
        return "#9e9e9e";
      case "serving":
        return "#2196f3";
      case "break":
        return "#ffc107";
      default:
        return "#9e9e9e";
    }
  };

  return (
    <Grid item xs={12} sm={6} md={4} ref={setNodeRef} style={style} {...attributes}>
      <Card
        sx={{
          boxShadow: 2,
          borderRadius: 2,
          backgroundColor: isDragging ? "#f0f0f0" : "#fff",
          cursor: "pointer",
        }}
      >
        <CardContent>
          {/* Status Indicator and Drag Handle */}
          <Box
            sx={{
              position: "relative",
              mb: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* Status Indicator */}
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  bgcolor: getStatusColor(employee.employeeStatus),
                  mr: 1,
                }}
              ></Box>

              {/* Tooltip for Tables */}
              <Tooltip
                title={
                  employee.employeeStatus === "serving" &&
                  employee.tableNumbers &&
                  employee.tableNumbers.length > 1
                    ? `Tables: ${employee.tableNumbers.join(", ")}`
                    : ""
                }
                arrow
              >
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{
                    backgroundColor: "black",
                    color: "white",
                    p: 1,
                    borderRadius: 1,
                    cursor:
                      employee.tableNumbers &&
                      employee.tableNumbers.length > 1
                        ? "pointer"
                        : "default",
                  }}
                >
                  {employee.employeeStatus === "serving"
                    ? employee.tableNumbers?.length === 1
                      ? `Serving Table ${employee.tableNumbers[0]}`
                      : `Serving Several Tables`
                    : employee.employeeStatus}
                </Typography>
              </Tooltip>
            </Box>

            {/* Drag Handle */}
            <IconButton
              {...listeners}
              {...attributes}
              sx={{
                cursor: "grab",
                color: "#9e9e9e",
                '&:active': {
                  cursor: "grabbing",
                },
              }}
              aria-label="drag handle"
            >
              <DragIndicatorIcon />
            </IconButton>
          </Box>

          {/* Centered Avatar */}
          <Box sx={{ textAlign: "center", mb: 2 }}>
            <img
              src={generateAvatar(employee.employeeName)}
              alt={`${employee.employeeName}'s avatar`}
              style={{
                width: "56px",
                height: "56px",
                backgroundColor: "#e0e0e0",
                borderRadius: "50%",
                margin: "auto",
              }}
            />
          </Box>

          <Typography
            variant="h6"
            align="center"
            gutterBottom
            color="textPrimary"
          >
            {employee.employeeName}
          </Typography>

          {/* Quick Actions */}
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
};

export default SortableEmployeeCard;
