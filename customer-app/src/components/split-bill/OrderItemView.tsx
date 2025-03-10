import { useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardActions, Typography, Checkbox, Box, Grid } from "@mui/material";

export interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    selectedBy?: {
      userId: string;
      name: string;
    };
    paidBy?: string;
    paidAt?: Timestamp;
}

interface OrderItemViewProps {
  restaurantId: string;
  orderItemId: string;
}

export const OrderItemView: React.FC<OrderItemViewProps> = ({ restaurantId, orderItemId }) => {
  const [orderItem, setOrderItem] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const orderItemRef = doc(db, `restaurant/${restaurantId}/orderItems`, orderItemId);
    const unsubscribe = onSnapshot(orderItemRef, (snapshot) => {
      if (snapshot.exists()) {
        const orderItemData = { id: snapshot.id, ...snapshot.data() } as OrderItem;
        setOrderItem(orderItemData);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [restaurantId, orderItemId]);

  const handleSelection = async () => {
    if (!orderItem || !user) return;
    const orderItemRef = doc(db, `restaurant/${restaurantId}/orderItems`, orderItemId);
    await updateDoc(orderItemRef, { 
      selectedBy: orderItem.selectedBy ? null : { userId: user.uid, name: user.displayName || "Guest" }
    });
  };

  if (loading) return <Typography variant="h6">Getting order item...</Typography>;

  return (
    orderItem && (
      <Card sx={{ width: '100%' }}>
        <CardHeader title={orderItem.name} />
        <CardContent>
          <Grid container alignItems="center" spacing={1}>
            <Grid item xs={8}>
              <Typography variant="body1">Price: ${orderItem.price.toFixed(2)}</Typography>
              <Typography variant="body1">Quantity: {orderItem.quantity}</Typography>
              <Typography variant="body1">Subtotal: ${(orderItem.price * orderItem.quantity).toFixed(2)}</Typography>
              <Typography variant="body2" color="textSecondary">Selected by: {orderItem.selectedBy?.name || "None"} {user?.uid === orderItem.selectedBy?.userId && "(You)"}</Typography>
              <Typography variant="body2" color="textSecondary">{orderItem.paidBy ? `Paid by: ${orderItem.paidBy}` : "Not paid yet"}</Typography>
            </Grid>
            <Grid item xs={4} display="flex" justifyContent="flex-end">
              <Checkbox checked={!!orderItem.selectedBy} onChange={handleSelection} sx={{ transform: "scale(1.5)" }} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    )
  );
};
