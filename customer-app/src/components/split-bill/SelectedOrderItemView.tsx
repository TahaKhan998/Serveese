'use client';
import { useEffect, useState } from "react";
import { doc, getDoc, getDocs, collection, query, where } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Button, Card, CardContent, Typography, List, ListItem, CircularProgress, Grid, Box } from '@mui/material';
import { TableSessionData } from "@/types/common";
import { Order } from "@/components/split-bill/OrderView";
import { OrderItem } from "@/components/split-bill/OrderItemView";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface TableSessionViewProps {
  tableSessionId: string;
}

export const SelectedOrderItemView: React.FC<TableSessionViewProps> = ({ tableSessionId }) => {
  const router = useRouter();
  const [tableSession, setTableSession] = useState<TableSessionData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    const fetchTableSessionData = async () => {
      setLoading(true);
      try {
        const tableSessionRef = doc(db, "tableSessions", tableSessionId);
        const tableSessionDoc = await getDoc(tableSessionRef);
  
        if (tableSessionDoc.exists()) {
          const tableSessionData = { id: tableSessionDoc.id, ...tableSessionDoc.data() } as TableSessionData;
          setTableSession(tableSessionData);
  
          // Make sure tableSession exists before continuing
          if (!tableSessionData || !tableSessionData.restaurantId || !tableSessionData.orders) {
            console.log("Table session data is incomplete");
            return;
          }
  
          const ordersRef = collection(db, `restaurant/${tableSessionData.restaurantId}/orders`);
          const ordersQuery = query(ordersRef, where("__name__", "in", tableSessionData.orders));
          const ordersSnapshot = await getDocs(ordersQuery);
  
          const ordersData = ordersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Order[];
  
          setOrders(ordersData);
  
          const orderItemsRef = collection(db, `restaurant/${tableSessionData.restaurantId}/orderItems`);
          let allFilteredOrderItems = []; // To accumulate the filtered order items
  
          // Collect all filtered order items from the orders
          for (const order of ordersData) {
            const orderItemsQuery = query(
              orderItemsRef,
              where("__name__", "in", order.orderItemIds)
            );
            const orderItemsSnapshot = await getDocs(orderItemsQuery);
            const orderItems = orderItemsSnapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            })) as OrderItem[];
  
            const filteredOrderItems = orderItems.filter((item) => item.selectedBy?.userId === user?.uid);
  
            // Add the filtered order items to the accumulator
            allFilteredOrderItems = [...allFilteredOrderItems, ...filteredOrderItems];
          }
  
          // After accumulating all filtered items, update the state once
          setOrderItems(allFilteredOrderItems);
  
        } else {
          console.log("Table session not found");
        }
      } catch (error) {
        console.error("Error fetching table session data:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchTableSessionData();
  }, [tableSessionId, user?.uid]); 
  
  useEffect(() => {
    let total = 0;
    orderItems.forEach((item) => {
      total += item.price * item.quantity;
    });
    setTotal(total);
  }, [orderItems]); 

  if (loading) {
    return (
        <CircularProgress />
    );
  }

  return (
    <Box sx={{ paddingBottom: '80px', paddingX: 2 }}>
      {/* Total Section */}
      <Card sx={{ marginBottom: 3, padding: 2 }}>
        <CardContent>
          <Typography variant="h4" gutterBottom align="center">
            Total: ${total.toFixed(2)}
          </Typography>
        </CardContent>
      </Card>

      {/* Order Items List */}
      <Card sx={{ marginBottom: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom align="center">
            Order Items:
          </Typography>
          <List>
            {orderItems.map((orderItem) => (
              <ListItem key={orderItem.id} sx={{ paddingBottom: 2 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={6} sm={4}>
                    <Typography variant="h6" noWrap>
                      {orderItem.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={2} sm={2}>
                    <Typography variant="body1">${orderItem.price.toFixed(2)}</Typography>
                  </Grid>
                  <Grid item xs={2} sm={2}>
                    <Typography variant="body1">x {orderItem.quantity}</Typography>
                  </Grid>
                  <Grid item xs={2} sm={2}>
                    <Typography variant="body1" fontWeight="bold">
                      ${(orderItem.price * orderItem.quantity).toFixed(2)}
                    </Typography>
                  </Grid>
                </Grid>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
      <Button
        variant="contained"
        color="primary"
        fullWidth
        sx={{
          padding: '12px',
          fontSize: '18px',
          fontWeight: 'bold',
        }}
        onClick={()=> router.replace(`/payment`)}
      >
        Pay
      </Button>
    </Box>
  );
};
