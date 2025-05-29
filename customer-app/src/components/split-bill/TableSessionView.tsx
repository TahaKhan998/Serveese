"use client";
import { useEffect, useState } from "react";
import { doc, onSnapshot, getDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderView } from "@/components/split-bill/OrderView";
import {
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Grid,
  Button,
  Box,
  Container,
  Chip,
  Grow,
} from "@mui/material";
import { useRouter } from "next/navigation";
import PaymentIcon from "@mui/icons-material/Payment";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { useSpring, animated } from "@react-spring/web";

interface TableSessionData {
  id: string;
  restaurantId: string;
  restaurantName: string;
  tableName: string;
  orders: string[];
}

interface Order {
  id: string;
  customerId: string;
  orderItemIds: string[];
}

interface OrderItem {
  price: number;
  isPaid?: boolean;
}

interface Contribution {
  customerName: string;
  total: number;
}

export const TableSessionView: React.FC<{ tableSessionId: string }> = ({
  tableSessionId,
}) => {
  const router = useRouter();
  const [tableSession, setTableSession] = useState<TableSessionData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [grandTotal, setGrandTotal] = useState<number>(0); // unpaid
  const [grandTotalFixed, setGrandTotalFixed] = useState<number>(0); // all

  const [animatedTotal, setAnimatedTotal] = useSpring(() => ({
    value: 0,
    config: { tension: 180, friction: 26 },
  }));

  useEffect(() => {
    const tableSessionRef = doc(db, "tableSessions", tableSessionId);
    const unsubscribe = onSnapshot(tableSessionRef, async (snapshot) => {
      if (snapshot.exists()) {
        const sessionData = {
          id: snapshot.id,
          ...snapshot.data(),
        } as TableSessionData;
        setTableSession(sessionData);
        setLoading(false);

        const newContributions: Contribution[] = [];
        let totalUnpaid = 0;
        let totalAll = 0;

        for (const orderId of sessionData.orders) {
          const orderRef = doc(
            db,
            `restaurant/${sessionData.restaurantId}/orders`,
            orderId
          );
          const orderSnap = await getDoc(orderRef);
          if (!orderSnap.exists()) continue;

          const orderData = { id: orderSnap.id, ...orderSnap.data() } as Order;

          let customerName = "Anonymous";
          try {
            const customerRef = doc(db, "users", orderData.customerId);
            const customerSnap = await getDoc(customerRef);
            if (customerSnap.exists()) {
              customerName = customerSnap.data().name || "Anonymous";
            }
          } catch {
            customerName = "Anonymous";
          }

          let userTotal = 0;
          for (const itemId of orderData.orderItemIds) {
            try {
              const itemRef = doc(
                db,
                `restaurant/${sessionData.restaurantId}/orderItems`,
                itemId
              );
              const itemSnap = await getDoc(itemRef);
              if (itemSnap.exists()) {
                const item = itemSnap.data() as OrderItem;
                totalAll += item.price || 0;
                if (item.isPaid !== true) {
                  userTotal += item.price || 0;
                  totalUnpaid += item.price || 0;
                }
              }
            } catch {
              continue;
            }
          }

          newContributions.push({ customerName, total: userTotal });
        }

        setContributions(newContributions);
        setGrandTotal(totalUnpaid);
        setGrandTotalFixed(totalAll);
        setAnimatedTotal.start({ value: totalUnpaid });
      } else {
        setTableSession(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [tableSessionId, setAnimatedTotal]);

  if (loading) {
    return (
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        sx={{ height: "100vh" }}
      >
        <CircularProgress />
      </Grid>
    );
  }

  return tableSession ? (
    <Container sx={{ py: 3, minHeight: "100vh" }}>
      <Grid container spacing={4}>
        {/* Header */}
        <Grid item xs={12}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: 4,
              background: (theme) =>
                `linear-gradient(135deg, ${theme.palette.background.paper} 0%, #f9f9f9 100%)`,
            }}
          >
            <CardContent sx={{ py: 4, textAlign: "center" }}>
              <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
                {tableSession.restaurantName}
              </Typography>
              <Typography variant="h6" color="textSecondary">
                Table: {tableSession.tableName}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Remaining + Grand Total Card */}
        <Grid item xs={12}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: 2,
              backgroundColor: "#462B9C",
              color: "#fff",
              textAlign: "center",
              py: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: "bold", fontSize: "1.2rem" }}
            >
              Remaining Total
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
              <animated.span>
                {animatedTotal.value.to((val) => `${val.toFixed(2)}₺`)}
              </animated.span>
            </Typography>
            <Typography variant="body2" sx={{ color: "#d1c4e9", mt: 0.5 }}>
              Grand Total: {grandTotalFixed.toFixed(2)}₺
            </Typography>
          </Card>
        </Grid>

        {/* Section Header */}
        <Grid item xs={12}>
          <Box
            sx={{
              position: "relative",
              textAlign: "center",
              my: 2,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "50%",
                borderTop: "1px solid",
                borderColor: "divider",
                zIndex: 1,
              }}
            />
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                position: "relative",
                zIndex: 2,
                px: 2,
                bgcolor: "background.paper",
              }}
            >
              <ShoppingCartIcon
                sx={{ fontSize: 28, color: "#462B9C", mr: 1 }}
              />
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", color: "#462B9C" }}
              >
                Your Orders
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Orders */}
        <Grid item xs={12}>
          {tableSession.orders.length > 0 ? (
            <>
              {tableSession.orders.map((orderId) => (
                <Grow in key={orderId} timeout={400}>
                  <div>
                    <OrderView
                      restaurantId={tableSession.restaurantId}
                      orderId={orderId}
                    />
                  </div>
                </Grow>
              ))}
            </>
          ) : (
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: 2,
                backgroundColor: "#fff3e0",
                textAlign: "center",
                p: 4,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                No orders found.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Looks like no one has ordered yet.
              </Typography>
            </Card>
          )}
        </Grid>

        {/* Summary of Contributions */}
        {contributions.length > 0 && (
          <Grid item xs={12}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: 2,
                backgroundColor: "#f4f6f8",
                p: 3,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                Summary of Contributions
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                  gap: 2,
                }}
              >
                {contributions.map((c, i) => (
                  <Chip
                    key={i}
                    icon={<PersonOutlineIcon />}
                    label={`${c.customerName} • ${c.total.toFixed(2)}₺`}
                    color="primary"
                    variant="outlined"
                    sx={{ fontSize: 14 }}
                  />
                ))}
              </Box>
            </Card>
          </Grid>
        )}

        {/* Continue Button */}
        <Grid item xs={12}>
          <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
            <Button
              variant="contained"
              endIcon={<PaymentIcon />}
              sx={{
                backgroundColor: "#462B9C",
                color: "#fff",
                px: 6,
                py: 1.5,
                fontSize: "18px",
                fontWeight: "bold",
                borderRadius: 2,
                boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                transition: "all 0.3s ease",
                "&:hover": {
                  backgroundColor: "#36207E",
                  transform: "scale(1.05)",
                  boxShadow: "0 6px 14px rgba(0,0,0,0.3)",
                },
              }}
              onClick={() =>
                router.replace(
                  `/table-sessions/${tableSessionId}/split-bill/pay`
                )
              }
            >
              Continue to Payment
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Container>
  ) : (
    <Typography variant="h6" color="textSecondary" align="center">
      Unable to load session data.
    </Typography>
  );
};
