"use client";
import React, { useState } from "react";
import Image from "next/image";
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Pagination,
} from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useUserAuth } from "@/contexts/UserAuthContext";
import { ordersData } from "../data";

const receivedIconPath = "/received.svg";
const inProgressIconPath = "/inprogress.svg";
const preparedIconPath = "/prepared.svg";

interface Order {
  customer: string;
  tableNo: string;
  assignee: string;
  orderTime: string;
  status: string;
}

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>(ordersData);
  const rowsPerPage = 4;
  const [expanded, setExpanded] = useState<string | null>('panel1');
  const [pageMy, setPageMy] = useState<number>(1);
  const [pageUn, setPageUn] = useState<number>(1);
  const [pageCo, setPageCo] = useState<number>(1);
  const [pageAc, setPageAc] = useState<number>(1)
  const {authEmployee } = useUserAuth();

  const ordersAssignedToEmployee = orders.filter(order => order.assignee === authEmployee?.employeeID);
  const pageCountMy = Math.ceil(ordersAssignedToEmployee.length / rowsPerPage);
  const ordersAssignedToSelf = orders.filter(order => order.assignee === "Assign Self");
  const pageCountUn = Math.ceil(ordersAssignedToSelf.length / rowsPerPage);
  const completedOrders = orders.filter(order => order.status === "completed");
  const pageCountCo = Math.ceil(completedOrders.length / rowsPerPage);
  const nonCompletedOrders = orders.filter(order => order.status !== "completed");
  const pageCountAc = Math.ceil(nonCompletedOrders.length / rowsPerPage);


  const handleAssignSelf = (orderIndex: number) => {
    setOrders((prevOrders) => {
      const updatedOrders = [...prevOrders];
      if (updatedOrders[orderIndex].assignee === "Assign Self") {
        updatedOrders[orderIndex] = {
          ...updatedOrders[orderIndex],
          assignee: authEmployee?.employeeID || "Employee",
        };
      }
      return updatedOrders;
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "assigned":
        return (
          <Image
            src={receivedIconPath}
            alt="Received"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      case "in_progress":
        return (
          <Image
            src={inProgressIconPath}
            alt="In Progress"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      case "completed":
        return (
          <Image
            src={preparedIconPath}
            alt="Prepared"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      default:
        return null;
    }
  };

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : null);
    setPageMy(1);
    setPageCo(1);
    setPageAc(1);
    setPageUn(1);
  };

  return (
    <Box>
    <Box sx={{ p: 1 }}>
      {/* My Orders Section */}
      <Accordion 
        expanded={expanded === "panel1"}
        onChange={handleAccordionChange("panel1")}
        sx={{
            "& .MuiPaper-root::before": {
                backgroundColor: "transparent !important",
            },
            borderBottomLeftRadius: '25px !important', 
            borderBottomRightRadius: '25px !important', 
            borderTopLeftRadius: '25px !important', 
            borderTopRightRadius: '25px !important', 
            border: 'none'}}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography
          variant="h5"
          sx={{
            mb: 2,
            color: "#663399",
            fontWeight: "bold",
            fontSize: "2.3rem",
          }}
        >
          My Orders
        </Typography>
        </AccordionSummary>
        <AccordionDetails>
      <Box sx={{ p: 3 }}>
        {orders.filter(order => order.assignee === authEmployee?.employeeID).length === 0 ? 
        <Typography>
            There are no tables assigned to you at this moment!
        </Typography> :
        <TableContainer
          component={Paper}
          elevation={3}
          sx={{
            borderRadius: 4,
            height: "40vh",
            display: "flex",
            flexDirection: "column",
            p: 3,
          }}
        >
          <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Customer
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Table No
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Time
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Status
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.filter(order => order.assignee === authEmployee?.employeeID)
                  .slice((pageMy - 1) * rowsPerPage, pageMy * rowsPerPage)
                  .map((order, index) => (
                    <TableRow key={index}>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.customer}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.tableNo}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.orderTime}
                      </TableCell>
                      <TableCell
                        sx={{ textAlign: "center", verticalAlign: "middle" }}
                      >
                        {getStatusIcon(order.status)}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        <Button
                          variant="contained"
                          color="secondary"
                          sx={{
                            fontSize: "1rem",
                            borderRadius: "20px",
                            color: "#ffffff",
                          }}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Box>
          <Box sx={{ p: 2 }}>
            <Pagination
              count={pageCountMy}
              page={pageMy}
              onChange={(e, value) => setPageMy(value)}
              sx={{
                display: "flex",
                justifyContent: "center",
                "& .MuiPagination-ul": {
                  backgroundColor: "#f5f7fa",
                  borderRadius: "30px",
                  padding: "10px 20px",
                  boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                  width: "auto",
                  minWidth: `${Math.min(300, pageCountMy * 50)}px`,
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
        </TableContainer>}
      </Box>
      </AccordionDetails>
      </Accordion>
      </Box>
      {/* Unassigned Orders Section */}
      <Box sx={{ p: 1 }}>
      <Accordion 
        expanded={expanded === "panel2"}
        onChange={handleAccordionChange("panel2")}
        sx={{
            "& .MuiPaper-root::before": {
                backgroundColor: "transparent !important",
            },
            borderBottomLeftRadius: '25px !important', 
            borderBottomRightRadius: '25px !important', 
            borderTopLeftRadius: '25px !important', 
            borderTopRightRadius: '25px !important', 
            border: 'none'}}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography
          variant="h5"
          sx={{
            mb: 2,
            color: "#663399",
            fontWeight: "bold",
            fontSize: "2.3rem",
          }}
        >
          Unassigned Orders
        </Typography>
        </AccordionSummary>
        <AccordionDetails>
      <Box sx={{ p: 3 }}>
        
        <TableContainer
          component={Paper}
          elevation={3}
          sx={{
            borderRadius: 4,
            height: "40vh",
            display: "flex",
            flexDirection: "column",
            p: 3,
          }}
        >
          <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Customer
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Table No
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Assignee
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Time
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Status
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.filter(order => order.assignee === "Assign Self")
                  .slice((pageUn - 1) * rowsPerPage, pageUn * rowsPerPage)
                  .map((order, index) => (
                    <TableRow key={index}>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.customer}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.tableNo}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        {order.assignee === "Assign Self" ? (
                          <Button
                            variant="contained"
                            onClick={() =>
                              handleAssignSelf((pageUn - 1) * rowsPerPage + index)
                            }
                            sx={{
                              backgroundColor: "#ff9800",
                              borderRadius: "20px",
                              fontSize: "1rem",
                            }}
                          >
                            {order.assignee}
                          </Button>
                        ) : (
                          <Button
                            variant="outlined"
                            sx={{ borderRadius: "20px", fontSize: "1rem" }}
                          >
                            {order.assignee}
                          </Button>
                        )}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.orderTime}
                      </TableCell>
                      <TableCell
                        sx={{ textAlign: "center", verticalAlign: "middle" }}
                      >
                        {getStatusIcon(order.status)}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        <Button
                          variant="contained"
                          color="secondary"
                          sx={{
                            fontSize: "1rem",
                            borderRadius: "20px",
                            color: "#ffffff",
                          }}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Box>
          <Box sx={{ p: 2 }}>
            <Pagination
              count={pageCountUn}
              page={pageUn}
              onChange={(e, value) => setPageUn(value)}
              sx={{
                display: "flex",
                justifyContent: "center",
                "& .MuiPagination-ul": {
                  backgroundColor: "#f5f7fa",
                  borderRadius: "30px",
                  padding: "10px 20px",
                  boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                  width: "auto",
                  minWidth: `${Math.min(300, pageCountUn * 50)}px`,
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
      </Box>
      </AccordionDetails>
      </Accordion>
      </Box>
      {/* Active Orders Section */}
      <Box sx={{ p: 1 }}>
      <Accordion 
        expanded={expanded === "panel3"}
        onChange={handleAccordionChange("panel3")}
        sx={{
            "& .MuiPaper-root::before": {
                backgroundColor: "transparent !important",
            },
            borderBottomLeftRadius: '25px !important', 
            borderBottomRightRadius: '25px !important', 
            borderTopLeftRadius: '25px !important', 
            borderTopRightRadius: '25px !important', 
            border: 'none'}}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography
          variant="h5"
          sx={{
            mb: 2,
            color: "#663399",
            fontWeight: "bold",
            fontSize: "2.3rem",
          }}
        >
          Active Orders
        </Typography>
        </AccordionSummary>
        <AccordionDetails>
      <Box sx={{ p: 3 }}>
        
        <TableContainer
          component={Paper}
          elevation={3}
          sx={{
            borderRadius: 4,
            height: "40vh",
            display: "flex",
            flexDirection: "column",
            p: 3,
          }}
        >
          <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Customer
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Table No
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Assignee
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Time
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Status
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.filter(order => order.status !== "completed")
                  .slice((pageAc - 1) * rowsPerPage, pageAc * rowsPerPage)
                  .map((order, index) => (
                    <TableRow key={index}>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.customer}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.tableNo}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        {order.assignee === "Assign Self" ? (
                          <Button
                            variant="contained"
                            onClick={() =>
                              handleAssignSelf((pageAc - 1) * rowsPerPage + index)
                            }
                            sx={{
                              backgroundColor: "#ff9800",
                              borderRadius: "20px",
                              fontSize: "1rem",
                            }}
                          >
                            {order.assignee}
                          </Button>
                        ) : (
                          <Button
                            variant="outlined"
                            sx={{ borderRadius: "20px", fontSize: "1rem" }}
                          >
                            {order.assignee}
                          </Button>
                        )}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.orderTime}
                      </TableCell>
                      <TableCell
                        sx={{ textAlign: "center", verticalAlign: "middle" }}
                      >
                        {getStatusIcon(order.status)}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        <Button
                          variant="contained"
                          color="secondary"
                          sx={{
                            fontSize: "1rem",
                            borderRadius: "20px",
                            color: "#ffffff",
                          }}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Box>
          <Box sx={{ p: 2 }}>
            <Pagination
              count={pageCountAc}
              page={pageAc}
              onChange={(e, value) => setPageAc(value)}
              sx={{
                display: "flex",
                justifyContent: "center",
                "& .MuiPagination-ul": {
                  backgroundColor: "#f5f7fa",
                  borderRadius: "30px",
                  padding: "10px 20px",
                  boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                  width: "auto",
                  minWidth: `${Math.min(300, pageCountAc * 50)}px`,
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
      </Box>
      </AccordionDetails>
      </Accordion>
    </Box>
    {/* Past Orders Section */}
    <Box sx={{ p: 1 }}>
      <Accordion 
        expanded={expanded === "panel4"}
        onChange={handleAccordionChange("panel4")}
        sx={{
            "& .MuiPaper-root::before": {
                backgroundColor: "transparent !important",
            },
            borderBottomLeftRadius: '25px !important', 
            borderBottomRightRadius: '25px !important', 
            borderTopLeftRadius: '25px !important', 
            borderTopRightRadius: '25px !important', 
            border: 'none'}}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography
          variant="h5"
          sx={{
            mb: 2,
            color: "#663399",
            fontWeight: "bold",
            fontSize: "2.3rem",
          }}
        >
          Past Orders
        </Typography>
        </AccordionSummary>
        <AccordionDetails>
      <Box sx={{ p: 3 }}>
        
        <TableContainer
          component={Paper}
          elevation={3}
          sx={{
            borderRadius: 4,
            height: "40vh",
            display: "flex",
            flexDirection: "column",
            p: 3,
          }}
        >
          <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Customer
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Table No
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Assignee
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      fontSize: "1.3rem",
                      textAlign: "center",
                    }}
                  >
                    Order Time
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.filter(order => order.status === "completed")
                  .slice((pageCo - 1) * rowsPerPage, pageCo * rowsPerPage)
                  .map((order, index) => (
                    <TableRow key={index}>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.customer}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.tableNo}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        {order.assignee === "Assign Self" ? (
                          <Button
                            variant="contained"
                            onClick={() =>
                              handleAssignSelf((pageCo - 1) * rowsPerPage + index)
                            }
                            sx={{
                              backgroundColor: "#ff9800",
                              borderRadius: "20px",
                              fontSize: "1rem",
                            }}
                          >
                            {order.assignee}
                          </Button>
                        ) : (
                          <Button
                            variant="outlined"
                            sx={{ borderRadius: "20px", fontSize: "1rem" }}
                          >
                            {order.assignee}
                          </Button>
                        )}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: "1.1rem", textAlign: "center" }}
                      >
                        {order.orderTime}
                      </TableCell>
                      <TableCell sx={{ textAlign: "center" }}>
                        <Button
                          variant="contained"
                          color="secondary"
                          sx={{
                            fontSize: "1rem",
                            borderRadius: "20px",
                            color: "#ffffff",
                          }}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Box>
          <Box sx={{ p: 2 }}>
            <Pagination
              count={pageCountCo}
              page={pageCo}
              onChange={(e, value) => setPageCo(value)}
              sx={{
                display: "flex",
                justifyContent: "center",
                "& .MuiPagination-ul": {
                  backgroundColor: "#f5f7fa",
                  borderRadius: "30px",
                  padding: "10px 20px",
                  boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                  width: "auto",
                  minWidth: `${Math.min(300, pageCountCo * 50)}px`,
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
      </Box>
      </AccordionDetails>
      </Accordion>
    </Box>
    </Box>
  );
};

export default OrdersPage;
