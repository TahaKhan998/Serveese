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
} from "@mui/material";
import { useRouter } from "next/navigation";
import { styled } from "@mui/system";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { Order } from "@/types/common";
import useOrders from "@/hooks/order/useOrders";
import { Timestamp } from "firebase/firestore";
import useAddOrder from "@/hooks/order/useAddOrder";
import useUpdateOrder from "@/hooks/order/useUpdateOrder";

const OrderListPage: React.FC = () => {
  const router = useRouter();
  const getOrders = useOrders();
  const addOrder = useAddOrder();
  const updateOrderStatus = useUpdateOrder();
  const [orders, setOrders] = React.useState<Order[]>([]);

  React.useEffect(() => {
    const fetchOrders = async () => {
      const orders = await getOrders("rest001", "customer123");
      if (orders) setOrders(orders);
    };
    fetchOrders();

  }, [])

  const formatDate = (time: Date | Timestamp): string => {
    const date = time instanceof Date ? time : time.toDate();
    return date.toLocaleDateString('en-GB');
  };

  return (
    <Box sx={{ padding: 2 }}>
      <Typography variant="h4" gutterBottom>
        Order List
      </Typography>
      <Grid container spacing={2}>
        {orders
          .map((order: Order) => (
            <Grid item xs={12} sm={6} md={4} key={order.id}>
              <Card>
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography variant="h6" gutterBottom>
                      <CalendarMonthIcon /> {formatDate(order.receivedTime)}
                    </Typography>
                    <Chip
                      label={order.status}
                      sx={{
                        backgroundColor: getStatusChipColor(order.status),
                        color: "white",
                      }}
                      variant="outlined"
                    />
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
                      <Typography variant="body1" gutterBottom>
                        Total Price: ${order.totalPrice.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      {order.status !== 'Done' ? (
                        <Button
                          onClick={() => router.push(`/myorders/${order.id}`)}
                          variant="contained"
                        >
                          Track Order
                        </Button>
                      ) : order.isRated ? (
                        <Button
                          onClick={() => router.push(`/myorders/${order.id}`)}
                          variant="contained"
                        >
                          Details
                        </Button>
                      ) : (
                        <Button
                          onClick={() => router.push(`/myorders/${order.id}`)}
                          sx={{
                            background:
                              'linear-gradient(-30deg, #FFD700 50%, #FFC107 50%)',
                            fontSize: '14px',
                            color: '#000',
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
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

      </Grid>
    </Box>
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
