import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/app/firebase/config";
import { OrderItemView } from "@/components/split-bill/OrderItemView";
import {
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

export interface Order {
  id: string;
  customerId: string;
  orderItemIds: string[];
}

interface OrderViewProps {
  restaurantId: string;
  orderId: string;
}

export const OrderView: React.FC<OrderViewProps> = ({ restaurantId, orderId }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const orderRef = doc(db, `restaurant/${restaurantId}/orders`, orderId);

    const unsubscribe = onSnapshot(orderRef, (snapshot) => {
      if (snapshot.exists()) {
        setOrder({ id: snapshot.id, ...snapshot.data() } as Order);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId, orderId]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <CircularProgress />
      </div>
    );
  }

  return (
    order ? (
      <Card sx={{ maxWidth: 500, mx: "auto", mt: 1, p: 1, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" color="textSecondary">
            Ordered by customer: <strong>{order.customerId} {user?.uid === order.customerId && "(You)"}</strong> 
          </Typography>

          <Accordion sx={{ mt: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography fontWeight="medium">Order Items ({order.orderItemIds.length})</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {order.orderItemIds.map((orderItemId) => (
                  <ListItem key={orderItemId}>
                    <OrderItemView restaurantId={restaurantId} orderItemId={orderItemId} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        </CardContent>
      </Card>
    ) : (
      <Typography align="center" color="textSecondary" sx={{ mt: 3 }}>
        Order not found.
      </Typography>
    )
  );
};
