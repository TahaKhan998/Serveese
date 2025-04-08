"use client";
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { TableSessionData } from "@/types/common";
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
  Paper,
} from "@mui/material";
import { useRouter } from "next/navigation";
import PaymentIcon from "@mui/icons-material/Payment";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

interface TableSessionViewProps {
  tableSessionId: string;
}

export const TableSessionView: React.FC<TableSessionViewProps> = ({
  tableSessionId,
}) => {
  const router = useRouter();
  const [tableSession, setTableSession] = useState<TableSessionData | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tableSessionRef = doc(db, "tableSessions", tableSessionId);
    const unsubscribe = onSnapshot(tableSessionRef, (snapshot) => {
      if (snapshot.exists()) {
        const tableSessionData = {
          id: snapshot.id,
          ...snapshot.data(),
        } as TableSessionData;
        setTableSession(tableSessionData);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tableSessionId]);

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
        {/* Header Card */}
        <Grid item xs={12}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: 4,
              background: (theme) =>
                `linear-gradient(135deg, ${theme.palette.background.paper} 0%, #f9f9f9 100%)`,
            }}
          >
            <CardContent
              sx={{
                py: 4,
                textAlign: "center",
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
                {tableSession.restaurantName}
              </Typography>
              <Typography variant="h6" color="textSecondary">
                Table: {tableSession.tableName}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Orders Section Header */}
        {/* Orders Section Header */}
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

        {/* Orders List */}
        <Grid item xs={12}>
          {tableSession.orders.length > 0 ? (
            tableSession.orders.map((orderId) => (
              <OrderView
                key={orderId}
                restaurantId={tableSession.restaurantId}
                orderId={orderId}
              />
            ))
          ) : (
            <Typography variant="body1" color="textSecondary">
              No orders found.
            </Typography>
          )}
        </Grid>

        {/* Enhanced Action Button */}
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
