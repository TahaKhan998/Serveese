"use client";
import React, { useState } from "react";
import Image from "next/image";
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
} from "@mui/material";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { ordersData, todoListData } from "./data";
import { useUserAuth } from "../contexts/UserAuthContext";
import { Order } from "@/types/common";
import { useTables } from '@/hooks/table/useTables';
import useOrders from "@/hooks/order/useOrders";
import useOrder from "@/hooks/order/useOrder";
import useUser from "@/hooks/user/useUser";
import useUpdateOrder from "@/hooks/order/useUpdateOrder";

const receivedIconPath = "/received.svg";
const inProgressIconPath = "/inprogress.svg";
const preparedIconPath = "/prepared.svg";

interface OrderExtended extends Order {
  customer: string;
  tableNo: string;
  assignee: string;
}


interface Todo {
  title: string;
  date: string;
}

const DashboardPage: React.FC = () => {
  const rowsPerPage = 4;
  const [page, setPage] = useState<number>(1);
  const [orders, setOrders] = useState<OrderExtended[]>([])
  const pageCount = Math.ceil(orders.length / rowsPerPage);
  const { user, authEmployee } = useUserAuth();
  const getOrders = useOrders();
  const getOrderByID = useOrder();
  const { tables } = useTables();
  const getUserByID = useUser();
  const updateOrderStatus = useUpdateOrder();

  React.useEffect(() => {
    console.log("Auth context:", authEmployee)
  }, [authEmployee])

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value);
  };

  React.useEffect(() => {
    const fetchExtendedOrders = async () => {
      console.log("Tables:", tables);
      if (!authEmployee?.employeeID || !tables || tables.length === 0) return;
  
      const restId = authEmployee.restaurantId;
      if (!restId) return;
  
      const assignedTables = tables.filter(
        (table) => table.assignedEmployeeId === authEmployee.employeeID
      );

      console.log("Assigned tables:", assignedTables);
  
      const orderFetches = assignedTables.flatMap((table) =>
        table.orders.map(async (orderId) => {
          const order = await getOrderByID(restId, orderId);
          if (!order) return null;
  
          const user = order.customerId
            ? await getUserByID(order.customerId)
            : null;
  
          return {
            ...order,
            customer: user?.name || "Anonymous Customer",
            tableNo: table.name,
            assignee: authEmployee.employeeID,
          } as OrderExtended;
        })
      );
  
      const results = await Promise.all(orderFetches);
      console.log("Fetched orders:", results);
      setOrders(results.filter(Boolean) as OrderExtended[]);
    };
  
    fetchExtendedOrders();
  }, [tables, authEmployee]);

  const handleUpdateStatus = async (orderid: string, status: Exclude<Order["status"], "Received">) => {
    const restId = authEmployee?.restaurantId;
    if (!restId) return;
    await updateOrderStatus(restId, orderid, status);
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderid ? { ...order, status: status } : order
      )
    );
  };

  const ordersAssignedToEmployee = orders.filter(
    (order => order.assignee === authEmployee?.employeeID && order.status !== "Done")
  );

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

  // Use Image component for status icons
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

  return (
    <Box sx={{ p: 3}} className="overflow-hidden!">
      {/* Top Cards */}
      <Grid container spacing={3} mb={3}>
        {(authEmployee?.employeeRole.isManager ? [
          {
            title: "Edit Menu",
            onClick: () => console.log("Edit Menu clicked"),
          },
          {
            title: "Check Orders",
            onClick: () => console.log("Check Orders clicked"),
          },
          {
            title: "Analytics",
            onClick: () => console.log("Check Orders clicked"),
          },
        ] : [
          {
            title: "My Tables",
            onClick: () => console.log("My Tables clicked"),
          },
          {
            title: "Check Orders",
            onClick: () => console.log("Check Orders clicked"),
          },
          {
            title: "View Menu",
            onClick: () => console.log("Check Orders clicked"),
          },
        ]).map((card, index) => (
          <Grid item xs={12} sm={4} key={index}>
            <Card
              elevation={2}
              sx={{
                borderRadius: 4,
                height: 200,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CardContent>
                <Button onClick={card.onClick} sx={{ p: 0, minWidth: 0 }}>
                  <Typography
                    variant="h4"
                    align="center"
                    sx={{
                      color: "orange",
                      fontWeight: "bold",
                      textTransform: "none",
                    }}
                  >
                    {card.title}
                  </Typography>
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Active Orders Section */}
        {authEmployee?.employeeRole.isManager && (
          <Grid item xs={12} md={8}>
            <Typography
              variant="h5"
              sx={{
                mb: 2,
                color: "#663399",
                fontWeight: "bold",
                fontSize: { xs: "1.5rem", sm: "2rem", md: "2.3rem" },
              }}
            >
              Active Orders
            </Typography>
            <TableContainer
              component={Paper}
              elevation={3}
              sx={{
                borderRadius: 4,
                height: "50vh",
                display: "flex",
                flexDirection: "column",
                paddingTop: 3,
                paddingLeft: 3,
                paddingRight: 3,
                paddingBottom: 0,"& .MuiBox-root::-webkit-scrollbar": {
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
                      <TableCell
                        sx={{
                          fontWeight: "bold",
                          fontSize: { xs: "1.0rem", sm: "1.1rem", md: "1.3rem" },
                          textAlign: "center",
                        }}
                      >
                        Customer
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: "bold",
                          fontSize: { xs: "1.0rem", sm: "1.1rem", md: "1.3rem" },
                          textAlign: "center",
                        }}
                      >
                        Table No
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: "bold",
                          fontSize: { xs: "1.0rem", sm: "1.1rem", md: "1.3rem" },
                          textAlign: "center",
                        }}
                      >
                        Assignee
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: "bold",
                          fontSize: { xs: "1.0rem", sm: "1.1rem", md: "1.3rem" },
                          textAlign: "center",
                        }}
                      >
                        Order Time
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: "bold",
                          fontSize: { xs: "1.0rem", sm: "1.1rem", md: "1.3rem" },
                          textAlign: "center",
                        }}
                      >
                        Order Status
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders
                      .slice((page - 1) * rowsPerPage, page * rowsPerPage)
                      .map((order, index) => (
                        <TableRow key={index}>
                          <TableCell
                            sx={{ fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" }, textAlign: "center" }}
                          >
                            {order.customer}
                          </TableCell>
                          <TableCell
                            sx={{ fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" }, textAlign: "center" }}
                          >
                            {order.tableNo}
                          </TableCell>
                          <TableCell sx={{ textAlign: "center" }}>
                            {order.assignee === "Assign Self" ? (
                              <Button
                                variant="contained"
                                onClick={() =>
                                  handleAssignSelf(
                                    (page - 1) * rowsPerPage + index
                                  )
                                }
                                sx={{
                                  backgroundColor: "#ff9800",
                                  borderRadius: "20px",
                                  fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" },
                                }}
                              >
                                {order.assignee}
                              </Button>
                            ) : (
                              <Button
                                variant="outlined"
                                sx={{ borderRadius: "20px", fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" } }}
                              >
                                {order.assignee}
                              </Button>
                            )}
                          </TableCell>
                          <TableCell
                            sx={{ fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" }, textAlign: "center" }}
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
                                fontSize: { xs: "0.8rem", sm: "1.0rem", md: "1.1rem" },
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
          </Grid>)}

        {authEmployee?.employeeRole.isEmployee && (
          <Grid item xs={12} md={12}>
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
            
            <TableContainer
              component={Paper}
              elevation={3}
              sx={{
                borderRadius: 4,
                height: "50vh",
                display: "flex",
                flexDirection: "column",
                paddingTop: 3,
                paddingLeft: 3,
                paddingRight: 3,
                paddingBottom: 0,
                "& .MuiBox-root::-webkit-scrollbar": {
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
            >{ordersAssignedToEmployee.length === 0 ? 
              <Typography>
                There are no tables assigned to you at this moment!
              </Typography> :
              <Box>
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
                      <TableCell
                        sx={{
                          fontWeight: "bold",
                          fontSize: "1.3rem",
                          textAlign: "center",
                        }}
                      >

                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ordersAssignedToEmployee
                      .slice((page - 1) * rowsPerPage, page * rowsPerPage)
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
                          {order.status === "Received" && (
                          <TableCell sx={{ textAlign: "center" }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              sx={{
                                fontSize: "1rem",
                                borderRadius: "20px",
                                color: "#ffffff",
                              }}
                              onClick={() => handleUpdateStatus(order.id, "Preparing")}
                            >
                              Prepare
                            </Button>
                          </TableCell>)}
                          {order.status === "Preparing" && (
                          <TableCell sx={{ textAlign: "center" }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              sx={{
                                fontSize: "1rem",
                                borderRadius: "20px",
                                color: "#ffffff",
                              }}
                              onClick={() => handleUpdateStatus(order.id, "Serving")}
                            >
                              Serve
                            </Button>
                          </TableCell>)}
                          {order.status === "Serving" && (
                          <TableCell sx={{ textAlign: "center" }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              sx={{
                                fontSize: "1rem",
                                borderRadius: "20px",
                                color: "#ffffff",
                              }}
                              onClick={() => handleUpdateStatus(order.id, "Payment")}
                            >
                              Payment
                            </Button>
                          </TableCell>)}
                          {order.status === "Payment" && (
                          <TableCell sx={{ textAlign: "center" }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              sx={{
                                fontSize: "1rem",
                                borderRadius: "20px",
                                color: "#ffffff",
                              }}
                              onClick={() => handleUpdateStatus(order.id, "Done")}
                            >
                              Done
                            </Button>
                          </TableCell>)}
                          
                        </TableRow>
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
              </Box></Box>}
            </TableContainer>
          </Grid>)}

        {/* Todo List Section */}
        {authEmployee?.employeeRole.isManager && (
          <Grid item xs={12} md={4}>
            <Typography
              variant="h5"
              sx={{
                mb: 2,
                color: "#663399",
                fontWeight: "bold",
                fontSize: "2.3rem",
              }}
            >
              Todo List
            </Typography>
            <Card
              elevation={3}
              sx={{
                borderRadius: 4,
                height: "50vh",
                overflowY: "auto",
                p: 3,
              }}
            >
              <CardContent
                sx={{
                  maxHeight: "100%",
                  overflowY: "auto",
                  "&::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "#7e57c2",
                    borderRadius: "12px", 
                  },
                  "&::-webkit-scrollbar-track": {
                    backgroundColor: "#f0f0f0", 
                    borderRadius: "12px",
                  },
                }}
              >
                {todoListData.map((task: Todo, index: number) => (
                  <Box
                    key={index}
                    sx={{ mb: 3, display: "flex", alignItems: "center" }}
                  >
                    <Avatar
                      sx={{ bgcolor: "#ff9800", mr: 2, width: 40, height: 40 }}
                    >
                      <ListAltIcon sx={{ color: "#ffffff" }} />
                    </Avatar>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: "bold",
                          color: "#333333",
                          fontSize: "1.5rem",
                        }}
                      >
                        {task.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: "#666666", fontSize: "1.2rem" }}
                      >
                        {task.date}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default DashboardPage;
