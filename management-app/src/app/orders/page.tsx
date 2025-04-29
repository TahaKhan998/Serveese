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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useUserAuth } from "@/contexts/UserAuthContext";
import { ordersData } from "../data";
import { Employee, Order } from "@/types/common";
import useOrders from "@/hooks/order/useOrders";
import HelpBubble from "@/components/HelpBubble";

const receivedIconPath = "/received.svg";
const inProgressIconPath = "/inprogress.svg";
const preparedIconPath = "/prepared.svg";


interface OrderExtended extends Order {
  customer: string;
  tableNo: string;
  assignee: string;
}

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderExtended[]>([])
  const itemsPerPage = 4;
  const [expanded, setExpanded] = useState<string | null>('panel1');
  const [pageMy, setPageMy] = useState<number>(1);
  const [pageUn, setPageUn] = useState<number>(1);
  const [pageCo, setPageCo] = useState<number>(1);
  const [pageAc, setPageAc] = useState<number>(1);
  const [pageMyCount, setPageMyCount] = useState<number>(1);
  const [pageUnCount, setPageUnCount] = useState<number>(1);
  const [pageCoCount, setPageCoCount] = useState<number>(1);
  const [pageAcCount, setPageAcCount] = useState<number>(1);
  const { authEmployee, fetchEmployeeList } = useUserAuth();
  const [employeeList, setEmployeeList] = useState<Employee[] | null>([])
  const getOrders = useOrders()


  const loadEmployeeList = async () => {
    try {
      const employees = await fetchEmployeeList();
      setEmployeeList(employees);
    } catch (error) {
      console.error("Error fetching employee list:", error);
    }
  };

  React.useEffect(() => {
    const fetchOrders = async () => {
      if (authEmployee) {
        const tempOrders = await getOrders(authEmployee.restaurantId)
        if (tempOrders) {
          const extendedOrders = tempOrders.map((o) => ({
            ...o,
            customer: "Wade Warren",
            tableNo: "Table 12",
            assignee: "Employee3",
          }));

          setOrders(extendedOrders);
        }
      }
    }
    fetchOrders()
  }, [])

  // Update page count when orders change
  React.useEffect(() => {
    const ordersAssignedToEmployee = orders.filter(order => order.assignee === authEmployee?.employeeID && order.status !== "Done");
    const ordersAssignedToSelf = orders.filter(order => order.assignee === "Assign Self" && order.status !== "Done");
    const completedOrders = orders.filter(order => order.status === "Done" && order.assignee !== "Assign Self");
    const nonCompletedOrders = orders.filter(order => order.status !== "Done" && order.assignee !== "Assign Self");

    if (authEmployee?.employeeRole.isManager) {
      loadEmployeeList();
    }

    const newPageCountMy = Math.max(1, Math.floor(ordersAssignedToEmployee.length / itemsPerPage) + (ordersAssignedToEmployee.length % itemsPerPage === 0 ? 0 : 1));
    const newPageCountUn = Math.max(1, Math.floor(ordersAssignedToSelf.length / itemsPerPage) + (ordersAssignedToSelf.length % itemsPerPage === 0 ? 0 : 1));
    const newPageCountCo = Math.max(1, Math.floor(completedOrders.length / itemsPerPage) + (completedOrders.length % itemsPerPage === 0 ? 0 : 1));
    const newPageCountAc = Math.max(1, Math.floor(nonCompletedOrders.length / itemsPerPage) + (nonCompletedOrders.length % itemsPerPage === 0 ? 0 : 1));

    setPageMyCount(newPageCountMy);
    setPageUnCount(newPageCountUn);
    setPageCoCount(newPageCountCo);
    setPageAcCount(newPageCountAc);

    // If current page exceeds the new page count, reset to the last page
    if (pageMy > newPageCountMy) {
      setPageMy(newPageCountMy);
    }
    if (pageUn > newPageCountUn) {
      setPageUn(newPageCountUn);
    }
    if (pageCo > newPageCountCo) {
      setPageCo(newPageCountCo);
    }
    if (pageAc > newPageCountAc) {
      setPageAc(newPageCountAc);
    }
  }, [orders, pageMy, pageUn, pageCo, pageAc, authEmployee]);

  const handlePageChangeMy = (event: React.ChangeEvent<unknown>, value: number) => {
    setPageMy(value);
  };

  const handlePageChangeUn = (event: React.ChangeEvent<unknown>, value: number) => {
    setPageUn(value);
  };

  const handlePageChangeCo = (event: React.ChangeEvent<unknown>, value: number) => {
    setPageCo(value);
  };

  const handlePageChangeAc = (event: React.ChangeEvent<unknown>, value: number) => {
    setPageAc(value);
  };

  const ordersAssignedToEmployee = orders.filter(
    (order => order.assignee === authEmployee?.employeeID && order.status !== "Done")
  );

  const ordersAssignedToSelf = orders.filter(
    (order => order.assignee === "Assign Self" && order.status !== "Done")
  );

  const nonCompletedOrders = orders.filter(
    (order => order.status !== "Done" && order.assignee !== "Assign Self")
  );

  const completedOrders = orders.filter(
    (order => order.status === "Done" && order.assignee !== "Assign Self")
  );

  const handleAssignSelf = (orderCustomer: string) => {
    setOrders((prevOrders) => {
      // Make a copy of the orders
      const updatedOrders = [...prevOrders];
      const orderIndex = orders.findIndex(order => order.customer === orderCustomer);
      // Get the specific order to update
      const orderToUpdate = updatedOrders.find(order => order.customer === orderCustomer);
      console.log("orderToUpdate assignee:", orderToUpdate?.assignee); // For debugging
      // Update the assignee to the logged-in user
      if (orderToUpdate?.assignee === "Assign Self") {
        updatedOrders[orderIndex] = {
          ...orderToUpdate, // Spread to retain other properties
          assignee: authEmployee?.employeeID || "Employee4", // Assign to logged-in employee or default
        };
      }
      console.log("current assignee:", authEmployee?.employeeID);
      console.log("Updated assignee:", updatedOrders[orderIndex].assignee); // For debugging

      return updatedOrders; // Return the updated orders array
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Received":
        return (
          <Image
            src={receivedIconPath}
            alt="Received"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      case "Preparing":
        return (
          <Image
            src={inProgressIconPath}
            alt="Preparing"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      case "Serving":
        return (
          <Image
            src={inProgressIconPath}
            alt="Serving"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      case "Payment":
        return (
          <Image
            src={inProgressIconPath}
            alt="In Progress"
            width={40}
            height={40}
            style={{ display: "block", margin: "0 auto" }}
          />
        );
      case "Done":
        return (
          <Image
            src={preparedIconPath}
            alt="Done"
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
      {/* My Orders Section */}
      {authEmployee?.employeeRole.isEmployee && (
        <Box sx={{ p: 1, "& .MuiBox-root::-webkit-scrollbar": {
                  width: "6px",
                },
                "& .MuiBox-root::-webkit-scrollbar-thumb": {
                  backgroundColor: "#7e57c2",
                  borderRadius: "12px",
                },
                "& .MuiBox-root::-webkit-scrollbar-track": {
                  backgroundColor: "#f0f0f0",
                  borderRadius: "12px",
                }, }}>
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
              border: 'none'
            }}>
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
                {ordersAssignedToEmployee.length === 0 ?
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
                          {ordersAssignedToEmployee
                            .slice((pageMy - 1) * itemsPerPage, pageMy * itemsPerPage)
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
                                  {order.receivedTime instanceof Date
                                    ? order.receivedTime.toLocaleString()
                                    : order.receivedTime.toDate().toLocaleString()}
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
                        count={pageMyCount}
                        page={pageMy}
                        onChange={handlePageChangeMy}
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          "& .MuiPagination-ul": {
                            backgroundColor: "#f5f7fa",
                            borderRadius: "30px",
                            padding: "10px 20px",
                            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                            width: "auto",
                            minWidth: `${Math.min(300, pageMyCount * 50)}px`,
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
        </Box>)}
      {/* Unassigned Orders Section */}
      {authEmployee?.employeeRole.isManager && (
        <Box sx={{ p: 1, "& .MuiBox-root::-webkit-scrollbar": {
                  width: "6px",
                },
                "& .MuiBox-root::-webkit-scrollbar-thumb": {
                  backgroundColor: "#7e57c2",
                  borderRadius: "12px",
                },
                "& .MuiBox-root::-webkit-scrollbar-track": {
                  backgroundColor: "#f0f0f0",
                  borderRadius: "12px",
                }, }}>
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
              border: 'none'
            }}>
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
              {ordersAssignedToSelf.length === 0 ?
                  <Typography>
                    There are no unassigned tables at this moment!
                  </Typography> :
                <TableContainer
                  component={Paper}
                  elevation={3}
                  sx={{
                    borderRadius: 4,
                    height: "46vh",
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
                        {ordersAssignedToSelf
                          .slice((pageUn - 1) * itemsPerPage, pageUn * itemsPerPage)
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
                                  <FormControl fullWidth>
                                    <InputLabel id={`assign-select-label-${order.receivedTime instanceof Date
                                      ? order.receivedTime.toLocaleString()
                                      : order.receivedTime.toDate().toLocaleString()
                                      }`}>Assign Employee</InputLabel>
                                    <Select
                                      labelId={`assign-select-label-${order.receivedTime instanceof Date
                                        ? order.receivedTime.toLocaleString()
                                        : order.receivedTime.toDate().toLocaleString()}`}
                                      value={order.assignee}
                                      onChange={(e) => console.log("done")}
                                      label="Assign Employee"
                                      sx={{ width: "200px" }}
                                    >
                                      {employeeList && employeeList.length > 0 ? (
                                        employeeList.map((employee: any) => (
                                          <MenuItem key={employee.employeeID} value={employee.employeeID}>
                                            {employee.employeeName}
                                          </MenuItem>
                                        ))
                                      ) : (
                                        <MenuItem disabled>No employees available</MenuItem>
                                      )}
                                    </Select>
                                  </FormControl>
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
                                {order.receivedTime instanceof Date
                                  ? order.receivedTime.toLocaleString()
                                  : order.receivedTime.toDate().toLocaleString()}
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
                      count={pageUnCount}
                      page={pageUn}
                      onChange={handlePageChangeUn}
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        "& .MuiPagination-ul": {
                          backgroundColor: "#f5f7fa",
                          borderRadius: "30px",
                          padding: "10px 20px",
                          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                          width: "auto",
                          minWidth: `${Math.min(300, pageUnCount * 50)}px`,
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
                }
              </Box>
            </AccordionDetails>
          </Accordion>
        </Box>)}
      {/* Active Orders Section */}
      {authEmployee?.employeeRole.isManager && (
        <Box sx={{ p: 1, "& .MuiBox-root::-webkit-scrollbar": {
                  width: "6px",
                },
                "& .MuiBox-root::-webkit-scrollbar-thumb": {
                  backgroundColor: "#7e57c2",
                  borderRadius: "12px",
                },
                "& .MuiBox-root::-webkit-scrollbar-track": {
                  backgroundColor: "#f0f0f0",
                  borderRadius: "12px",
                }, }}>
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
              border: 'none'
            }}>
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
                        {nonCompletedOrders
                          .slice((pageAc - 1) * itemsPerPage, pageAc * itemsPerPage)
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
                                      handleAssignSelf(order.customer)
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
                                {order.receivedTime instanceof Date
                                  ? order.receivedTime.toLocaleString()
                                  : order.receivedTime.toDate().toLocaleString()}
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
                      count={pageAcCount}
                      page={pageAc}
                      onChange={handlePageChangeAc}
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        "& .MuiPagination-ul": {
                          backgroundColor: "#f5f7fa",
                          borderRadius: "30px",
                          padding: "10px 20px",
                          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                          width: "auto",
                          minWidth: `${Math.min(300, pageAcCount * 50)}px`,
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
        </Box>)}
      {/* Past Orders Section */}
      {authEmployee?.employeeRole.isManager && (
        <Box sx={{ p: 1, "& .MuiBox-root::-webkit-scrollbar": {
                  width: "6px",
                },
                "& .MuiBox-root::-webkit-scrollbar-thumb": {
                  backgroundColor: "#7e57c2",
                  borderRadius: "12px",
                },
                "& .MuiBox-root::-webkit-scrollbar-track": {
                  backgroundColor: "#f0f0f0",
                  borderRadius: "12px",
                }, }}>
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
              border: 'none'
            }}>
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
                        {completedOrders
                          .slice((pageCo - 1) * itemsPerPage, pageCo * itemsPerPage)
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
                                      handleAssignSelf(order.customer)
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
                                {order.receivedTime instanceof Date
                                  ? order.receivedTime.toLocaleString()
                                  : order.receivedTime.toDate().toLocaleString()}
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
                      count={pageCoCount}
                      page={pageCo}
                      onChange={handlePageChangeCo}
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        "& .MuiPagination-ul": {
                          backgroundColor: "#f5f7fa",
                          borderRadius: "30px",
                          padding: "10px 20px",
                          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                          width: "auto",
                          minWidth: `${Math.min(300, pageCoCount * 50)}px`,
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
        </Box>)}
      {authEmployee?.employeeRole.isManager ? <HelpBubble message={
         "Track all orders here!\\n" +
         "Browse unassigned, active, and past orders.\\n" +
         "Click an order to view full details."
      } /> : <HelpBubble message={
        "View your assigned orders here!\\n" +
        "Track all your current orders right here!\\n"
     } />}
    </Box>
  );
};

export default OrdersPage;
