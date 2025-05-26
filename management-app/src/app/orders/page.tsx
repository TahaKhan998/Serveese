"use client";
import React, { useState } from "react";
import {
  tableContainerResponsiveHeight,
  tableHeaderCellStyles,
  tableBodyCellStyles,
  tableButtonStyles,
  assigneeSelectStyles,
  selectMenuItemStyles,
  paginationContainerStyles,
  paginationComponentStyles,
  MuiBoxScrollbarStyles
} from '@/styles/tableStyles';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from "@mui/material";
import { SystemStyleObject } from "@mui/system";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useUserAuth } from "@/contexts/UserAuthContext";
import { ordersData } from "../data";
import { Employee, Order } from "@/types/common";
import useOrders from "@/hooks/order/useOrders";
import HelpBubble from "@/components/HelpBubble";
import { useTables } from "@/hooks/table/useTables";
import { and } from "firebase/firestore";
import useUser from "@/hooks/user/useUser";
import useUpdateOrder from "@/hooks/order/useUpdateOrder";
import useOrderItem from "@/hooks/orderitem/useOrderItem";
import { OrderItem } from "@/types/common";
import useTableSession from "@/hooks/tableSession/useTableSession";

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
  const [employeeOrders, setEmployeeOrders] = useState<OrderExtended[]>([])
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
  const getTableSessionByID = useTableSession(); 
  const { tables, loading, error } = useTables();
  const getOrders = useOrders()
  const getUserByID = useUser();
  const updateOrderStatus = useUpdateOrder();

  const [openOrderDetails, setOpenOrderDetails] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loadingOrderItems, setLoadingOrderItems] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderExtended | null>(null);

  const getOrderItem = useOrderItem();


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
  
  React.useEffect(() => {
  const fetchEmployeeOrders = async () => {
    if (!authEmployee) return;
    const assignedTables = tables.filter(
      (table) => table.assignedEmployeeId === authEmployee.employeeID
    );
    let employeeOrders: OrderExtended[] = [];

    for (const table of assignedTables) {
      const session = await getTableSessionByID(table.currentTableSessionId || "");
      if (session && session.orders && session.orders.length > 0 && session.isActive) {
        const tempOrders = await getOrders(authEmployee.restaurantId);
        if (tempOrders) {
          const sessionOrders = tempOrders.filter((order) =>
            session.orders.includes(order.id)
          );

          const extendedOrders = await Promise.all(
            sessionOrders.map(async (order) => ({
              ...order,
              customer: (await getUserByID(order.customerId)) ?? "Wade Warren",
              tableNo: table.number ? `Table ${table.number}` : table.name,
              assignee: table.assignedEmployeeId || "Assign Self",
            }))
          );

          employeeOrders = [...employeeOrders, ...extendedOrders];
        }
      }
    }
    setEmployeeOrders(employeeOrders);
  };

  fetchEmployeeOrders();
}, [authEmployee, tables]);

  // Update page count when orders change
  React.useEffect(() => {
    const ordersAssignedToEmployee = employeeOrders.filter(order => order.status !== "Done");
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
  }, [orders, pageMy, pageUn, pageCo, pageAc, authEmployee, employeeOrders]);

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

  const ordersAssignedToEmployee = employeeOrders.filter(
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
      // Update the assignee to the logged-in user
      if (orderToUpdate?.assignee === "Assign Self") {
        updatedOrders[orderIndex] = {
          ...orderToUpdate, // Spread to retain other properties
          assignee: authEmployee?.employeeID || "Employee4", // Assign to logged-in employee or default
        };
      }
      return updatedOrders; // Return the updated orders array
    });
  };

  const handleUpdateStatus = async (orderid: string, status: Exclude<Order["status"], "Received">) => {
      const restId = authEmployee?.restaurantId;
      if (!restId) return;
      await updateOrderStatus(restId, orderid, status);
      setEmployeeOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderid ? { ...order, status: status } : order
        )
      );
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
                  fontSize: {
                    xs: "1.6rem", 
                    sm: "1.9rem", 
                    md: "2.1rem", 
                    lg: "2.3rem", 
                    xl: "2.6rem", 
                  },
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
                      ...tableContainerResponsiveHeight
                    }}
                  >
                    <Box sx={{ overflowY: "auto", flexGrow: 1, ...MuiBoxScrollbarStyles }}>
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
                                  sx={tableBodyCellStyles}
                                >
                                  {order.customer}
                                </TableCell>
                                <TableCell
                                  sx={tableBodyCellStyles}
                                >
                                  {order.tableNo}
                                </TableCell>
                                <TableCell
                                  sx={tableBodyCellStyles}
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
                                    sx={{...tableButtonStyles, color: "#ffffff"}}
                                    onClick={() => handleOpenOrderDetails(order)}
                                  >
                                    Details
                                  </Button>
                                </TableCell>
                                {order.status === "Received" && (
                                  <TableCell sx={{ textAlign: "center", py: { xs: 0.5, sm: 1, md: 1.25 } }}>
                                    <Button
                                      variant="contained"
                                      color="secondary"
                                      sx={tableButtonStyles}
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
                                      sx={tableButtonStyles}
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
                                      sx={tableButtonStyles}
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
                                      sx={tableButtonStyles}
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
                    <Box sx={paginationContainerStyles}>
                      <Pagination
                        count={pageMyCount}
                        page={pageMy}
                        onChange={handlePageChangeMy}
                        sx={paginationComponentStyles}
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
                  fontSize: {
                    xs: "1.6rem",  
                    sm: "1.9rem", 
                    md: "2.1rem",  
                    lg: "2.3rem", 
                    xl: "2.6rem",  
                  },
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
                    ...tableContainerResponsiveHeight
                  }}
                >
                  <Box sx={{ overflowY: "auto", flexGrow: 1, ...MuiBoxScrollbarStyles }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Customer
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Table No
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Assignee
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Order Time
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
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
                                sx={tableBodyCellStyles}
                              >
                                {order.customer}
                              </TableCell>
                              <TableCell
                                sx={tableBodyCellStyles}
                              >
                                {order.tableNo}
                              </TableCell>
                              <TableCell sx={{ textAlign: "center" }}>
                                {order.assignee === "Assign Self" ? (
                                  <FormControl fullWidth size="small"
                                  sx={assigneeSelectStyles}>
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
                                      MenuProps={{ 
                                            PaperProps: {
                                              sx: {
                                                '& .MuiMenuItem-root': selectMenuItemStyles as SystemStyleObject,
                                              },
                                            },
                                          }}
                                    >
                                      {employeeList && employeeList.length > 0 ? (
                                        employeeList.map((employee: any) => (
                                          <MenuItem key={employee.employeeID} value={employee.employeeID} sx={selectMenuItemStyles}>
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
                                sx={tableBodyCellStyles}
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
                                  sx={{...tableButtonStyles, color: "#ffffff"}}
                                  onClick={() => handleOpenOrderDetails(order)}
                                >
                                  Details
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </Box>
                  <Box sx={paginationContainerStyles}>
                    <Pagination
                      count={pageUnCount}
                      page={pageUn}
                      onChange={handlePageChangeUn}
                      sx={paginationComponentStyles}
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
                  fontSize: {
                    xs: "1.6rem", 
                    sm: "1.9rem", 
                    md: "2.1rem",  
                    lg: "2.3rem", 
                    xl: "2.6rem",  
                  },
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
                    ...tableContainerResponsiveHeight
                  }}
                >
                  <Box sx={{ overflowY: "auto", flexGrow: 1, ...MuiBoxScrollbarStyles }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Customer
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Table No
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Assignee
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Order Time
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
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
                                sx={tableBodyCellStyles}
                              >
                                {order.customer}
                              </TableCell>
                              <TableCell
                                sx={tableBodyCellStyles}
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
                                    sx={tableButtonStyles}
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
                                sx={tableBodyCellStyles}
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
                                  sx={{...tableButtonStyles, color: "#ffffff"}}
                                  onClick={() => handleOpenOrderDetails(order)}
                                >
                                  Details
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </Box>
                  <Box sx={paginationContainerStyles}>
                    <Pagination
                      count={pageAcCount}
                      page={pageAc}
                      onChange={handlePageChangeAc}
                      sx={paginationComponentStyles}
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
                  fontSize: {
                    xs: "1.6rem",  
                    sm: "1.9rem",  
                    md: "2.1rem",
                    lg: "2.3rem",  
                    xl: "2.6rem", 
                  },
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
                    ...tableContainerResponsiveHeight
                  }}
                >
                  <Box sx={{ overflowY: "auto", flexGrow: 1, ...MuiBoxScrollbarStyles }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Customer
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Table No
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
                          >
                            Assignee
                          </TableCell>
                          <TableCell
                            sx={tableHeaderCellStyles}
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
                                sx={tableBodyCellStyles}
                              >
                                {order.customer}
                              </TableCell>
                              <TableCell
                                sx={tableBodyCellStyles}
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
                                    sx={tableButtonStyles}
                                  >
                                    {order.assignee}
                                  </Button>
                                ) : (
                                  <Button
                                    variant="outlined"
                                    sx={{ borderRadius: "20px", fontSize: "0.6rem" }}
                                  >
                                    {order.assignee}
                                  </Button>
                                )}
                              </TableCell>
                              <TableCell
                                sx={tableBodyCellStyles}
                              >
                                {order.receivedTime instanceof Date
                                  ? order.receivedTime.toLocaleString()
                                  : order.receivedTime.toDate().toLocaleString()}
                              </TableCell>
                              <TableCell sx={{ textAlign: "center" }}>
                                <Button
                                  variant="contained"
                                  color="secondary"
                                  sx={{...tableButtonStyles, color: "#ffffff"}}
                                >
                                  Details
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </Box>
                  <Box sx={paginationContainerStyles}>
                    <Pagination
                      count={pageCoCount}
                      page={pageCo}
                      onChange={handlePageChangeCo}
                      sx={paginationComponentStyles}
                    />
                  </Box>
                </TableContainer>
              </Box>
            </AccordionDetails>
          </Accordion>
        </Box>)}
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
            <Typography color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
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
                    <b>Note:</b> {item.note ? item.note : <span style={{ color: "#bbb" }}>None</span>}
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
                            {sc.customizationOptions.map(opt => opt.name).join(", ")}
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
        <DialogActions sx={{ background: "#f8f3ff", borderBottomRightRadius: 16, borderBottomLeftRadius: 16 }}>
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