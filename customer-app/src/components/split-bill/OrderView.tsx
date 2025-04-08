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
  Box,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

export interface Order {
  id: string;
  customerId: string;
  orderItemIds: string[];
}

interface OrderViewProps {
  restaurantId: string;
  orderId: string;
}

export const OrderView: React.FC<OrderViewProps> = ({
  restaurantId,
  orderId,
}) => {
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
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        sx={{ height: "100px" }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!order) {
    return (
      <Typography align="center" color="textSecondary" sx={{ mt: 3 }}>
        Order not found.
      </Typography>
    );
  }

  const isCurrentUser = user?.uid === order.customerId;

  return (
    <Card
      sx={{
        maxWidth: 600,
        mx: "auto",
        my: 2,
        px: 2,
        py: 1,
        borderRadius: 3,
        boxShadow: 4,
        background: (theme) =>
          `linear-gradient(135deg, ${theme.palette.background.paper} 0%, #fafafa 100%)`,
      }}
    >
      <CardContent sx={{ pb: 0 }}>
        {/* "Ordered by" Section */}
        <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
          <PersonOutlineIcon fontSize="small" color="action" />
          <Typography variant="subtitle2" color="textSecondary">
            Ordered by:{" "}
            <strong style={{ color: isCurrentUser ? "#1976d2" : "inherit" }}>
              {order.customerId} {isCurrentUser && "(You)"}
            </strong>
          </Typography>
        </Box>

        {/* Accordion for Order Items */}
        <Accordion
          sx={{
            borderRadius: 2,
            boxShadow: "none",
            mb: 1,
            "&::before": { display: "none" },
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            sx={{
              backgroundColor: "#f5f5f5",
              borderRadius: 2,
              px: 2,
              py: 1,
            }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <ShoppingCartIcon fontSize="small" />
              <Typography variant="subtitle1" fontWeight="bold">
                Order Items ({order.orderItemIds.length})
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 2 }}>
            <List disablePadding>
              {order.orderItemIds.map((orderItemId) => (
                <ListItem
                  key={orderItemId}
                  disableGutters
                  sx={{
                    py: 1.5,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <OrderItemView
                    restaurantId={restaurantId}
                    orderItemId={orderItemId}
                  />
                </ListItem>
              ))}
            </List>
          </AccordionDetails>
        </Accordion>
      </CardContent>
    </Card>
  );
};
