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
  Dialog,
  DialogTitle,
  DialogContent,
  Divider,
  DialogActions,
  TextField,
} from "@mui/material";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { ordersData, todoListData } from "./data";
import { useUserAuth } from "../contexts/UserAuthContext";
import { Order, OrderItem } from "@/types/common";
import { useTables } from "@/hooks/table/useTables";
import useOrders from "@/hooks/order/useOrders";
import { useRouter } from "next/navigation";
import useOrder from "@/hooks/order/useOrder";
import useUser from "@/hooks/user/useUser";
import useUpdateOrder from "@/hooks/order/useUpdateOrder";
import useTableSession from "@/hooks/tableSession/useTableSession";
import useOrderItem from "@/hooks/orderitem/useOrderItem";
import { tableHeaderCellStyles } from "@/styles/tableStyles";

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
  const router = useRouter();
  const rowsPerPage = 4;
  const [page, setPage] = useState<number>(1);
  const [orders, setOrders] = useState<OrderExtended[]>([]);
  const pageCount = Math.ceil(orders.length / rowsPerPage);
  const { user, authEmployee } = useUserAuth();
  const [todos, setTodos] = useState(todoListData);
  const [newTodo, setNewTodo] = useState("");
  const getOrders = useOrders();
  const getOrderByID = useOrder();
  const { tables } = useTables();
  const getUserByID = useUser();
  const updateOrderStatus = useUpdateOrder();
  const getTableSessionByID = useTableSession();

  const [openOrderDetails, setOpenOrderDetails] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loadingOrderItems, setLoadingOrderItems] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderExtended | null>(
    null
  );

  const getOrderItem = useOrderItem();

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value);
  };

  const formatDate = (date: Date) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    const formattedHour = hours % 12 || 12;

    return `${
      months[date.getMonth()]
    } ${date.getDate()} at ${formattedHour}:${minutes} ${ampm}`;
  };

  const handleAddTodo = () => {
    if (newTodo.trim() === "") return;

    const now = new Date();
    const formattedDate = formatDate(now);

    setTodos([...todos, { title: newTodo.trim(), date: formattedDate }]);
    setNewTodo("");
  };

  React.useEffect(() => {
    const fetchEmployeeOrders = async () => {
      if (!authEmployee) return;
      const assignedTables = tables.filter(
        (table) => table.assignedEmployeeId === authEmployee.employeeID
      );
      let employeeOrders: OrderExtended[] = [];

      for (const table of assignedTables) {
        const session = await getTableSessionByID(
          table.currentTableSessionId || ""
        );
        if (
          session &&
          session.orders &&
          session.orders.length > 0 &&
          session.isActive
        ) {
          const tempOrders = await getOrders(authEmployee.restaurantId);
          if (tempOrders) {
            const sessionOrders = tempOrders.filter((order) =>
              session.orders.includes(order.id)
            );

            const extendedOrders = await Promise.all(
              sessionOrders.map(async (order) => ({
                ...order,
                customer:
                  (await getUserByID(order.customerId)) ?? "Wade Warren",
                tableNo: table.number ? `Table ${table.number}` : table.name,
                assignee: table.assignedEmployeeId || "Assign Self",
              }))
            );

            employeeOrders = [...employeeOrders, ...extendedOrders];
          }
        }
      }
      setOrders(employeeOrders);
    };

    fetchEmployeeOrders();
  }, [tables, authEmployee]);

  const handleUpdateStatus = async (
    orderid: string,
    status: Exclude<Order["status"], "Received">
  ) => {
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
    (order) =>
      order.assignee === authEmployee?.employeeID && order.status !== "Done"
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

  const handleOpenOrderDetails = async (order: OrderExtended) => {
    setOpenOrderDetails(true);
    setSelectedOrder(order);
    setLoadingOrderItems(true);
    try {
      const restId = authEmployee?.restaurantId;
      if (!restId) return;
      const items = await Promise.all(
        order.orderItemIds.map((id) => getOrderItem(restId, id))
      );
      setOrderItems(items.filter(Boolean) as OrderItem[]);
    } catch (err) {
      setOrderItems([]);
    }
    setLoadingOrderItems(false);
  };

  const handleCloseOrderDetails = () => {
    setOpenOrderDetails(false);
    setOrderItems([]);
    setSelectedOrder(null);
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
    <Box sx={{ p: 3, overflowX: "hidden" }}>
      {/* Top Cards */}
      <Grid container spacing={3} mb={3}>
        {(authEmployee?.employeeRole.isManager
          ? [
              {
                title: "Edit Menu",
                onClick: () => router.push("/menu"),
              },
              {
                title: "Check Orders",
                onClick: () => router.push("/orders"),
              },
              {
                title: "Analytics",
                onClick: () => router.push("/analytics"),
              },
            ]
          : [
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
            ]
        ).map((card, index) => (
          <Grid item xs={12} sm={4} key={index}>
            <Card
              elevation={3}
              onClick={card.onClick}
              sx={{
                borderRadius: 4,
                height: {
                  xs: "100px",
                  sm: "110px",
                  md: "120px",
                  lg: "130px",
                  xl: "140px",
                },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "transform 0.2s, box-shadow 0.2s",
                "&:hover": {
                  boxShadow: 6,
                  transform: "translateY(-2px)",
                },
                "&:active": {
                  boxShadow: 2,
                  transform: "scale(0.98)",
                },
              }}
            >
              <Typography
                variant="h5"
                align="center"
                sx={{
                  fontSize: {
                    xs: "1rem",
                    sm: "1.1rem",
                    md: "1.2rem",
                    lg: "1.3rem",
                    xl: "1.4rem",
                  },
                  color: "orange",
                  fontWeight: "bold",
                  textTransform: "none",
                  userSelect: "none",
                }}
              >
                {card.title}
              </Typography>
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
                fontSize: {
                  xs: "1.2rem",
                  sm: "1.3rem",
                  md: "1.4rem",
                  lg: "1.5rem",
                  xl: "1.6rem",
                },
              }}
            >
              Active Orders
            </Typography>
            <TableContainer
              component={Paper}
              elevation={3}
              sx={{
                borderRadius: 4,
                height: {
                  xs: "300px",
                  sm: "320px",
                  md: "340px",
                  lg: "360px",
                  xl: "380px",
                },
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
            >
              <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{
                          ...tableHeaderCellStyles,
                          fontWeight: "bold",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.55rem",
                            md: "0.6rem",
                            lg: "0.7rem",
                            xl: "0.8rem",
                          },
                          textAlign: "center",
                        }}
                      >
                        Customer
                      </TableCell>
                      <TableCell
                        sx={{
                          ...tableHeaderCellStyles,
                          fontWeight: "bold",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.55rem",
                            md: "0.6rem",
                            lg: "0.7rem",
                            xl: "0.8rem",
                          },
                          textAlign: "center",
                        }}
                      >
                        Table No
                      </TableCell>
                      <TableCell
                        sx={{
                          ...tableHeaderCellStyles,
                          fontWeight: "bold",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.55rem",
                            md: "0.6rem",
                            lg: "0.7rem",
                            xl: "0.8rem",
                          },
                          textAlign: "center",
                        }}
                      >
                        Assignee
                      </TableCell>
                      <TableCell
                        sx={{
                          ...tableHeaderCellStyles,
                          fontWeight: "bold",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.55rem",
                            md: "0.6rem",
                            lg: "0.7rem",
                            xl: "0.8rem",
                          },
                          textAlign: "center",
                        }}
                      >
                        Order Time
                      </TableCell>
                      <TableCell
                        sx={{
                          ...tableHeaderCellStyles,
                          fontWeight: "bold",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.55rem",
                            md: "0.6rem",
                            lg: "0.7rem",
                            xl: "0.8rem",
                          },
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
                            sx={{
                              fontSize: {
                                xs: "0.5rem",
                                sm: "0.55rem",
                                md: "0.6rem",
                                lg: "0.7rem",
                                xl: "0.8rem",
                              },
                              textAlign: "center",
                            }}
                          >
                            {order.customer}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontSize: {
                                xs: "0.5rem",
                                sm: "0.55rem",
                                md: "0.6rem",
                                lg: "0.7rem",
                                xl: "0.8rem",
                              },
                              textAlign: "center",
                            }}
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
                                  fontSize: {
                                    xs: "0.5rem",
                                    sm: "0.55rem",
                                    md: "0.6rem",
                                    lg: "0.7rem",
                                    xl: "0.8rem",
                                  },
                                }}
                              >
                                {order.assignee}
                              </Button>
                            ) : (
                              <Button
                                variant="outlined"
                                sx={{
                                  borderRadius: "20px",
                                  fontSize: {
                                    xs: "0.5rem",
                                    sm: "0.55rem",
                                    md: "0.6rem",
                                    lg: "0.7rem",
                                    xl: "0.8rem",
                                  },
                                }}
                              >
                                {order.assignee}
                              </Button>
                            )}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontSize: {
                                xs: "0.5rem",
                                sm: "0.55rem",
                                md: "0.6rem",
                                lg: "0.7rem",
                                xl: "0.8rem",
                              },
                              textAlign: "center",
                            }}
                          >
                            {order.receivedTime instanceof Date
                              ? order.receivedTime.toLocaleString()
                              : order.receivedTime.toDate().toLocaleString()}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              verticalAlign: "middle",
                            }}
                          >
                            {getStatusIcon(order.status)}
                          </TableCell>
                          <TableCell sx={{ textAlign: "center" }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              sx={{
                                fontSize: {
                                  xs: "0.5rem",
                                  sm: "0.55rem",
                                  md: "0.6rem",
                                  lg: "0.7rem",
                                  xl: "0.8rem",
                                },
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
                      padding: "5px 10px",
                      boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                      width: "auto",
                      minWidth: `${Math.min(300, pageCount * 50)}px`,
                    },
                    "& .MuiPaginationItem-root": {
                      color: "#666666",
                      fontSize: {
                        xs: "0.25rem",
                        sm: "0.3rem",
                        md: "0.35rem",
                        lg: "0.4rem",
                      },
                      minWidth: {
                        xs: "18px",
                        sm: "20px",
                        md: "22px",
                        lg: "26px",
                      },
                      height: {
                        xs: "18px",
                        sm: "20px",
                        md: "22px",
                        lg: "26px",
                      },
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
                      fontSize: {
                        xs: "0.5rem",
                        sm: "0.6rem",
                        md: "0.65rem",
                        lg: "0.7rem",
                      },
                    },
                  }}
                />
              </Box>
            </TableContainer>
          </Grid>
        )}

        {authEmployee?.employeeRole.isEmployee && (
          <Grid item xs={12} md={12}>
            <Typography
              variant="h5"
              sx={{
                mb: 2,
                color: "#663399",
                fontWeight: "bold",
                fontSize: {
                  xs: "1.2rem",
                  sm: "1.3rem",
                  md: "1.4rem",
                  lg: "1.5rem",
                  xl: "1.6rem",
                },
              }}
            >
              My Orders
            </Typography>

            <TableContainer
              component={Paper}
              elevation={3}
              sx={{
                borderRadius: 4,
                height: {
                  xs: "300px",
                  sm: "320px",
                  md: "340px",
                  lg: "360px",
                  xl: "380px",
                },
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
            >
              {ordersAssignedToEmployee.length === 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100%",
                    p: { xs: 2, md: 3 },
                  }}
                >
                  <Typography
                    variant="h6"
                    color="textSecondary"
                    textAlign="center"
                    sx={{ fontSize: { xs: "1rem", md: "1.25rem" } }}
                  >
                    There are no tables assigned to you at this moment!
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell
                            sx={{
                              fontWeight: "bold",
                              fontSize: {
                                xs: "0.75rem",
                                sm: "0.8rem",
                                md: "0.85rem",
                                lg: "0.9rem",
                                xl: "1rem",
                              },
                              textAlign: "center",
                              py: { xs: 0.5, sm: 1 },
                            }}
                          >
                            Customer
                          </TableCell>
                          <TableCell
                            sx={{
                              fontWeight: "bold",
                              fontSize: {
                                xs: "0.75rem",
                                sm: "0.8rem",
                                md: "0.85rem",
                                lg: "0.9rem",
                                xl: "1rem",
                              },
                              textAlign: "center",
                              py: { xs: 0.5, sm: 1 },
                            }}
                          >
                            Table No
                          </TableCell>
                          <TableCell
                            sx={{
                              fontWeight: "bold",
                              fontSize: {
                                xs: "0.75rem",
                                sm: "0.8rem",
                                md: "0.85rem",
                                lg: "0.9rem",
                                xl: "1rem",
                              },
                              textAlign: "center",
                              py: { xs: 0.5, sm: 1 },
                            }}
                          >
                            Order Time
                          </TableCell>
                          <TableCell
                            sx={{
                              fontWeight: "bold",
                              fontSize: {
                                xs: "0.75rem",
                                sm: "0.8rem",
                                md: "0.85rem",
                                lg: "0.9rem",
                                xl: "1rem",
                              },
                              textAlign: "center",
                              py: { xs: 0.5, sm: 1 },
                            }}
                          >
                            Order Status
                          </TableCell>
                          <TableCell
                            sx={{
                              fontWeight: "bold",
                              fontSize: {
                                xs: "0.75rem",
                                sm: "0.8rem",
                                md: "0.85rem",
                                lg: "0.9rem",
                                xl: "1rem",
                              },
                              textAlign: "center",
                              py: { xs: 0.5, sm: 1 },
                            }}
                          ></TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {ordersAssignedToEmployee
                          .slice((page - 1) * rowsPerPage, page * rowsPerPage)
                          .map((order, index) => (
                            <TableRow key={index}>
                              <TableCell
                                sx={{
                                  fontSize: {
                                    xs: "0.3rem",
                                    sm: "0.35rem",
                                    md: "0.4rem",
                                    lg: "0.45rem",
                                    xl: "0.5rem",
                                  },
                                  textAlign: "center",
                                  py: { xs: 0.5, sm: 1, md: 1.25 },
                                }}
                              >
                                {order.customer}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontSize: {
                                    xs: "0.3rem",
                                    sm: "0.35rem",
                                    md: "0.4rem",
                                    lg: "0.45rem",
                                    xl: "0.5rem",
                                  },
                                  textAlign: "center",
                                  py: { xs: 0.5, sm: 1, md: 1.25 },
                                }}
                              >
                                {order.tableNo}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontSize: {
                                    xs: "0.3rem",
                                    sm: "0.35rem",
                                    md: "0.4rem",
                                    lg: "0.45rem",
                                    xl: "0.5rem",
                                  },
                                  textAlign: "center",
                                  py: { xs: 0.5, sm: 1, md: 1.25 },
                                }}
                              >
                                {order.receivedTime instanceof Date
                                  ? order.receivedTime.toLocaleString()
                                  : order.receivedTime
                                      .toDate()
                                      .toLocaleString()}
                              </TableCell>
                              <TableCell
                                sx={{
                                  textAlign: "center",
                                  verticalAlign: "middle",
                                  py: { xs: 0.5, sm: 1, md: 1.25 },
                                }}
                              >
                                {getStatusIcon(order.status)}
                              </TableCell>
                              <TableCell
                                sx={{
                                  textAlign: "center",
                                  py: { xs: 0.5, sm: 1, md: 1.25 },
                                }}
                              >
                                <Button
                                  variant="contained"
                                  color="secondary"
                                  sx={{
                                    fontSize: {
                                      xs: "0.3rem",
                                      sm: "0.35rem",
                                      md: "0.4rem",
                                      lg: "0.45rem",
                                      xl: "0.5rem",
                                    },
                                    borderRadius: "20px",
                                    color: "#ffffff",
                                  }}
                                  onClick={() => handleOpenOrderDetails(order)}
                                >
                                  Details
                                </Button>
                              </TableCell>
                              {order.status === "Received" && (
                                <TableCell
                                  sx={{
                                    textAlign: "center",
                                    py: { xs: 0.5, sm: 1, md: 1.25 },
                                  }}
                                >
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    sx={{
                                      fontSize: {
                                        xs: "0.3rem",
                                        sm: "0.35rem",
                                        md: "0.4rem",
                                        lg: "0.45rem",
                                        xl: "0.5rem",
                                      },
                                      borderRadius: "20px",
                                      color: "#ffffff",
                                    }}
                                    onClick={() =>
                                      handleUpdateStatus(order.id, "Preparing")
                                    }
                                  >
                                    Prepare
                                  </Button>
                                </TableCell>
                              )}
                              {order.status === "Preparing" && (
                                <TableCell sx={{ textAlign: "center" }}>
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    sx={{
                                      fontSize: {
                                        xs: "0.3rem",
                                        sm: "0.35rem",
                                        md: "0.4rem",
                                        lg: "0.45rem",
                                        xl: "0.5rem",
                                      },
                                      borderRadius: "20px",
                                      color: "#ffffff",
                                    }}
                                    onClick={() =>
                                      handleUpdateStatus(order.id, "Serving")
                                    }
                                  >
                                    Serve
                                  </Button>
                                </TableCell>
                              )}
                              {order.status === "Serving" && (
                                <TableCell sx={{ textAlign: "center" }}>
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    sx={{
                                      fontSize: {
                                        xs: "0.3rem",
                                        sm: "0.35rem",
                                        md: "0.4rem",
                                        lg: "0.45rem",
                                        xl: "0.5rem",
                                      },
                                      borderRadius: "20px",
                                      color: "#ffffff",
                                    }}
                                    onClick={() =>
                                      handleUpdateStatus(order.id, "Payment")
                                    }
                                  >
                                    Payment
                                  </Button>
                                </TableCell>
                              )}
                              {order.status === "Payment" && (
                                <TableCell sx={{ textAlign: "center" }}>
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    sx={{
                                      fontSize: {
                                        xs: "0.3rem",
                                        sm: "0.35rem",
                                        md: "0.4rem",
                                        lg: "0.45rem",
                                        xl: "0.5rem",
                                      },
                                      borderRadius: "20px",
                                      color: "#ffffff",
                                    }}
                                    onClick={() =>
                                      handleUpdateStatus(order.id, "Done")
                                    }
                                  >
                                    Done
                                  </Button>
                                </TableCell>
                              )}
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
                          padding: "5px 10px",
                          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
                          width: "auto",
                          minWidth: `${Math.min(300, pageCount * 50)}px`,
                        },
                        "& .MuiPaginationItem-root": {
                          color: "#666666",
                          fontSize: {
                            xs: "0.25rem",
                            sm: "0.3rem",
                            md: "0.35rem",
                            lg: "0.4rem",
                          },
                          minWidth: {
                            xs: "18px",
                            sm: "20px",
                            md: "22px",
                            lg: "26px",
                          },
                          height: {
                            xs: "18px",
                            sm: "20px",
                            md: "22px",
                            lg: "26px",
                          },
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
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.6rem",
                            md: "0.65rem",
                            lg: "0.7rem",
                          },
                        },
                      }}
                    />
                  </Box>
                </Box>
              )}
            </TableContainer>
          </Grid>
        )}

        {/* Todo List Section */}
        {authEmployee?.employeeRole.isManager && (
          <Grid item xs={12} md={4}>
            <Typography
              variant="h5"
              sx={{
                mb: 2,
                color: "#663399",
                fontWeight: "bold",
                fontSize: {
                  xs: "1.2rem",
                  sm: "1.3rem",
                  md: "1.4rem",
                  lg: "1.5rem",
                  xl: "1.6rem",
                },
              }}
            >
              Todo List
            </Typography>
            <Card
              elevation={3}
              sx={{
                borderRadius: 4,
                height: {
                  xs: "300px",
                  sm: "320px",
                  md: "340px",
                  lg: "360px",
                  xl: "380px",
                },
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
                <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    placeholder="Add new task"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    sx={{ flexGrow: 1 }}
                  />
                  <Button
                    variant="contained"
                    sx={{
                      bgcolor: "#663399",
                      color: "#fff",
                      fontWeight: "bold",
                    }}
                    onClick={handleAddTodo}
                  >
                    Add
                  </Button>
                </Box>

                {[...todos].reverse().map((task: Todo, index: number) => (
                  <Box
                    key={index}
                    sx={{ mb: 3, display: "flex", alignItems: "center" }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: "#ff9800",
                        mr: 2,
                        width: { xs: 15, sm: 16, md: 18, lg: 20 },
                        height: { xs: 15, sm: 16, md: 18, lg: 20 },
                      }}
                    >
                      <ListAltIcon sx={{ color: "#ffffff" }} />
                    </Avatar>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: "bold",
                          color: "#333333",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.6rem",
                            md: "0.65rem",
                            lg: "0.7rem",
                            xl: "0.75rem",
                          },
                        }}
                      >
                        {task.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "#666666",
                          fontSize: {
                            xs: "0.3rem",
                            sm: "0.35rem",
                            md: "0.4rem",
                            lg: "0.45rem",
                            xl: "0.5rem",
                          },
                        }}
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
      <Dialog
        open={openOrderDetails}
        onClose={handleCloseOrderDetails}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            background: "#f3eafe",
            boxShadow: 8,
            p: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            color: "#663399",
            fontWeight: "bold",
            fontSize: { xs: "1.5rem", sm: "2rem" },
            pb: 1,
            borderBottom: "1px solid #e1d5f7",
            background: "#f8f3ff",
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          }}
        >
          Order Details
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {loadingOrderItems ? (
            <Typography color="secondary" sx={{ textAlign: "center", py: 4 }}>
              Loading...
            </Typography>
          ) : orderItems.length === 0 ? (
            <Typography
              color="text.secondary"
              sx={{ textAlign: "center", py: 4 }}
            >
              No order items found.
            </Typography>
          ) : (
            <Box>
              {orderItems.map((item, idx) => (
                <Paper
                  key={item.id}
                  elevation={2}
                  sx={{
                    mb: 3,
                    mt: 3,
                    p: 3,
                    borderRadius: 3,
                    background: "#fff",
                    border: "1px solid #e1d5f7",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    <Typography
                      variant="h6"
                      sx={{ color: "#663399", fontWeight: 600, flexGrow: 1 }}
                    >
                      {item.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#7e57c2",
                        background: "#f3eafe",
                        px: 2,
                        py: 0.5,
                        borderRadius: 2,
                        fontWeight: 500,
                        fontSize: "1rem",
                      }}
                    >
                      x{item.quantity}
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 1 }} />
                  <Typography sx={{ mb: 1 }}>
                    <b>Note:</b>{" "}
                    {item.note ? (
                      item.note
                    ) : (
                      <span style={{ color: "#bbb" }}>None</span>
                    )}
                  </Typography>
                  <Typography sx={{ fontWeight: 500, color: "#663399", mb: 1 }}>
                    Customizations:
                  </Typography>
                  {item.selectedCustomizations.length === 0 ? (
                    <Typography color="text.secondary" sx={{ ml: 2 }}>
                      None
                    </Typography>
                  ) : (
                    <Box component="ul" sx={{ pl: 3, mb: 0 }}>
                      {item.selectedCustomizations.map((sc, scIdx) => (
                        <li key={scIdx} style={{ marginBottom: 4 }}>
                          <Typography variant="body2" sx={{ color: "#7e57c2" }}>
                            <b>{sc.customizationName}:</b>{" "}
                            {sc.customizationOptions
                              .map((opt) => opt.name)
                              .join(", ")}
                          </Typography>
                        </li>
                      ))}
                    </Box>
                  )}
                </Paper>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            background: "#f8f3ff",
            borderBottomRightRadius: 16,
            borderBottomLeftRadius: 16,
          }}
        >
          <Button
            onClick={handleCloseOrderDetails}
            variant="contained"
            color="secondary"
            sx={{
              borderRadius: 3,
              fontWeight: 600,
              px: 4,
              background: "#7e57c2",
              color: "#fff",
              "&:hover": { background: "#663399" },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DashboardPage;
