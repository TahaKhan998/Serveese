import { useEffect, useState } from "react";
import { doc, onSnapshot, getDoc } from "firebase/firestore";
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
  Avatar,
  Tooltip,
  Chip,
  Grow,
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
  const [customerName, setCustomerName] = useState<string | null>(null);
  const [orderTotal, setOrderTotal] = useState<number | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const orderRef = doc(db, `restaurant/${restaurantId}/orders`, orderId);
    const unsubscribe = onSnapshot(orderRef, async (snapshot) => {
      if (snapshot.exists()) {
        const orderData = { id: snapshot.id, ...snapshot.data() } as Order;
        setOrder(orderData);

        try {
          const customerRef = doc(db, "users", orderData.customerId);
          const customerSnap = await getDoc(customerRef);
          if (customerSnap.exists()) {
            const customerData = customerSnap.data();
            setCustomerName(customerData.name || "Anonymous");
          } else {
            setCustomerName("Anonymous");
          }
        } catch (err) {
          console.error("Failed to fetch customer name:", err);
          setCustomerName("Anonymous");
        }

        try {
          let total = 0;
          for (const itemId of orderData.orderItemIds) {
            const itemRef = doc(
              db,
              `restaurant/${restaurantId}/orderItems`,
              itemId
            );
            const itemSnap = await getDoc(itemRef);
            if (itemSnap.exists()) {
              const itemData = itemSnap.data();
              total += itemData.price || 0;
            }
          }
          setOrderTotal(total);
        } catch (err) {
          console.error("Failed to calculate order total:", err);
        }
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
        sx={{ height: 150 }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (!order) {
    return (
      <Typography align="center" color="text.secondary" sx={{ mt: 4 }}>
        Order not found.
      </Typography>
    );
  }

  const isCurrentUser = user?.uid === order.customerId;
  const avatarColor = `hsl(${Math.floor(Math.random() * 360)}, 60%, 75%)`;

  return (
    <Grow in timeout={500}>
      <Card
        sx={{
          maxWidth: 640,
          mx: "auto",
          my: 4,
          borderRadius: 4,
          boxShadow: 6,
          overflow: "hidden",
        }}
      >
        {/* Header Section */}
        <Box
          sx={{
            background: "linear-gradient(to right, #7e57c2, #673ab7)",
            color: "white",
            px: 4,
            py: 3,
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Avatar sx={{ bgcolor: avatarColor, width: 48, height: 48 }}>
            <PersonOutlineIcon />
          </Avatar>
          <Box>
            <Typography fontSize={18}>
              Ordered by:{" "}
              <Tooltip title={order.customerId}>
                <strong style={{ color: "#ffffff", fontWeight: 600 }}>
                  {customerName} {isCurrentUser && "(You)"}
                </strong>
              </Tooltip>
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: "bold",
                mt: 0.5,
                color: "#fff",
              }}
            >
              Total: {orderTotal?.toFixed(2) || "0.00"}₺
            </Typography>
          </Box>
        </Box>

        {/* Main Content */}
        <CardContent sx={{ backgroundColor: "#fdfbff", p: 3 }}>
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{
              mb: 2,
              color: "#444",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <ShoppingCartIcon fontSize="small" />
            Items in this order
          </Typography>

          {order.orderItemIds.length === 0 ? (
            <Typography color="text.secondary" align="center">
              No items found for this order.
            </Typography>
          ) : (
            <Accordion
              defaultExpanded={isCurrentUser}
              sx={{
                backgroundColor: "#fff",
                borderRadius: 2,
                boxShadow: "none",
                border: "1px solid #ddd",
                "&::before": { display: "none" },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                  px: 2,
                  py: 1.5,
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                {order.orderItemIds.length} item(s)
              </AccordionSummary>
              <AccordionDetails>
                <List disablePadding>
                  {order.orderItemIds.map((orderItemId) => (
                    <ListItem
                      key={orderItemId}
                      sx={{
                        p: 1.5,
                        borderBottom: "1px solid #eee",
                        "&:hover": {
                          backgroundColor: "#f7f5fd",
                        },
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
          )}
        </CardContent>
      </Card>
    </Grow>
  );
};
