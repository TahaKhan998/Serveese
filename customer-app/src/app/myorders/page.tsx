"use client";
import * as React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useRouter } from "next/navigation";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { Order, OrderItem } from "@/types/common";
import useOrders from "@/hooks/order/useOrders";
import { Timestamp } from "firebase/firestore";
import theme from "@/app/theme";
import useOrder from "@/hooks/order/useOrder";
import useOrderItem from "@/hooks/orderitem/useOrderItem";
import { useCart } from "@/contexts/cartContext";
import SearchIcon from '@mui/icons-material/Search';
import { useTableSession } from "@/contexts/TableSessionContext";
import { useAuth } from "@/contexts/AuthContext";

const OrderListPage: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const getOrders = useOrders();
  const getOrderById = useOrder()
  const getOrderItem = useOrderItem()
  const cart = useCart()
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedOrderId, setSelectedOrderId] = React.useState<string | null>(null);
  const [restId, setRestId] = React.useState("")
  const { tableSessionId, restaurantId } = useTableSession();


  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  React.useEffect(() => {
    const fetchOrders = async () => {
      if (restId && user) {
        const orders = await getOrders(restId, user.uid);
        if (orders)
          setOrders(orders);
      }
    }
    fetchOrders();

  }, [restId, user])

  const handleDialogOpen = (orderId: string) => {
    setSelectedOrderId(orderId);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedOrderId(null);
  };

  const handleConfirmRepeatOrder = async () => {
    if (selectedOrderId && restId) {
      const order = await getOrderById(restId, selectedOrderId)
      if (order) {
        const orderItems: OrderItem[] = []
        await Promise.all(
          order.orderItemIds.map(async (id) => {
            try {
              const orderItem = await getOrderItem(restId, id);
              if (orderItem)
                orderItems.push(orderItem);
              else
                throw Error(`No item with ID: ${id}`)
            } catch (error) {
              console.error(error);
            }
          })
        )
        cart.setCart(orderItems);
      }
    }

    handleDialogClose();
    router.push("/mycart")
  };

  const formatDate = (time: Date | Timestamp): string => {
    const date = time instanceof Date ? time : time.toDate();
    return date.toLocaleDateString('en-GB');
  };

  const formatTime = (time: Date | Timestamp): string => {
    const date = time instanceof Date ? time : time.toDate();

    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  return (
    <Box sx={{ padding: 0 }}>
      <Typography sx={{ textAlign: 'center', color: "black", backgroundColor: '#eee', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, borderBottomWidth: '6px', borderBottomColor: '#462B9C', width: '100%', padding: 2, paddingLeft: 2, fontWeight: 'bold' }} variant="h5">
        My Orders
      </Typography>
      {orders.length === 0 ? (
        <Box sx={{ textAlign: 'center', padding: 2, marginTop: 2 }}>
          <Typography variant="h6" sx={{color: 'black'}}>
            No orders yet for {restId} 🥲
            <Box sx={{display: 'flex', flexDirection: 'column',}}>
              <Button onClick={() => router.push("/mycart")} sx={{backgroundColor: '#462B9C', color: '#fff', marginTop: 4, padding: 2, borderRadius: 5}}>
                Go to My Cart 🛒
              </Button>
              <Button onClick={() => router.push("/home")} sx={{backgroundColor: '#462B9C', color: '#fff', marginTop: 4, padding: 2, borderRadius: 5}}>
                Back to Home ⬅️
              </Button>
            </Box>
          </Typography>
        </Box>
      ) : (
      <Grid container spacing={2} sx={{ padding: 2 }}>
        {orders
          .map((order: Order, index) => (
            <Grid item xs={12} sm={6} md={4} key={order.id}>
              <Card>
                <CardContent sx={{ background: `linear-gradient(${index % 2 === 0 ? "75deg" : "105deg"},${theme.palette.primary.main} 50%, #fff 50%)`, color: '#fff' }}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',

                    }}
                  >
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        <CalendarMonthIcon /> {formatDate(order.receivedTime)}
                      </Typography>
                      <Typography variant="body2" color="white">
                        Received Time: {formatTime(order.receivedTime)}
                      </Typography>
                    </Box>
                    <div style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
                      {order.status === "Done" &&
                        <>
                          <Chip
                            component="button"
                            onClick={() => handleDialogOpen(order.id)}
                            label="Re-order"
                            sx={{
                              backgroundColor: "transparent",
                              color: "#462B9C",
                            }}
                            variant="outlined"
                          />
                          {/*
                          <Button
                            sx={{
                              color: "#462B9C",
                              padding: "2px",
                              borderRadius: 5,
                            }}
                            variant="outlined"
                            onClick={() => handleDialogOpen(order.id)}
                          >
                            <Typography variant="subtitle1">
                              Re-order
                              
                            </Typography>
                            <ReplayIcon
                                sx={{
                                  backgroundColor: "rgba(70, 43, 156, 0.1)",
                                  borderRadius: 100,
                                  padding: "3px",
                                  marginLeft: '10px'
                                }}
                                
                              /> 
                            
                            
                          </Button>*/}
                          {/* Dialog for  repeat confirmation */}
                          <Dialog
                            open={dialogOpen}
                            onClose={handleDialogClose}
                            sx={{
                              "& .MuiDialog-paper": {
                                boxShadow: "none",
                              },
                            }}
                            slotProps={{
                              backdrop: {
                                sx: {
                                  backgroundColor: "rgba(0, 0, 0, 0.2)",
                                },
                              },
                            }}>
                            <DialogTitle>Repeat Order</DialogTitle>
                            <DialogContent>
                              Are you sure you want to repeat this order?
                            </DialogContent>
                            <DialogActions>
                              <Button onClick={handleDialogClose} color="secondary">
                                Cancel
                              </Button>
                              <Button onClick={handleConfirmRepeatOrder} color="primary">
                                Yes, Repeat
                              </Button>
                            </DialogActions>
                          </Dialog>
                        </>
                      }
                      {order.status !== "Done" && (
                        <Chip
                          label={order.status}
                          sx={{
                            backgroundColor: getStatusChipColor(order.status),
                            color: "white",
                          }}
                          variant="outlined"
                        />)}</div>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography sx={{ marginTop: 3 }} variant="body1" gutterBottom>
                        Total Price: ${order.totalPrice.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      {order.status !== 'Done' ? (
                        <Button
                          onClick={() => router.push(`/myorders/${order.id}`)}
                          sx={{
                            width: "115px",
                            background:
                              `linear-gradient(90deg,${theme.palette.primary.main}, ${theme.palette.primary.light})`,
                            fontSize: '14px',
                            color: '#fff',
                            fontWeight: 'bolder',
                            boxShadow: '0 5px 10px rgba(0, 0, 0, 0.3)',
                          }}
                          variant="contained"
                        >
                          Track <SearchIcon sx={{ marginLeft: 2 }} />
                        </Button>
                      ) : (
                        <>
                          {order.isRated &&
                            <Button
                              sx={{
                                width: '115px',
                                background:
                                  `transparent`,
                                fontSize: '14px',
                                color: '#462B9C',
                                boxShadow: '0 5px 10px rgba(0, 0, 0, 0.3)',
                              }}
                              onClick={() => router.push(`/myorders/${order.id}`)}
                              variant="outlined"
                            >
                              Details
                            </Button>
                          }
                          {!order.isRated &&
                            <Button
                              onClick={() => router.push(`/myorders/${order.id}`)}
                              sx={{
                                width: "115px",
                                background:
                                  `linear-gradient(-30deg,${theme.palette.primary.main} 50%, ${theme.palette.primary.light} 50%)`,
                                fontSize: '14px',
                                color: '#fff',
                                boxShadow: '0 5px 10px rgba(0, 0, 0, 0.3)',
                              }}
                              className="border-button-animation"
                            >
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              Rate Order
                            </Button>
                          }

                        </>)}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

      </Grid>)}
    </Box >
  );
};

const getStatusChipColor = (status: string) => {
  switch (status) {
    case "Received":
      return "#05b733";
    case "Preparing":
      return "#5f47ff";
    case "Serving":
      return "#df9800";
    case "Payment":
      return "#103ff0";
    case "Done":
      return "#9e9e9e";
    default:
      return "#9e9e9e";
  }
};

export default OrderListPage;
