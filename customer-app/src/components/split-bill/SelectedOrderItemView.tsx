"use client";
import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";
import splitBillPay from "@/assets/lotties/splitbillpay.json";

import {
  Button,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  CircularProgress,
  Grid,
  Box,
  Container,
} from "@mui/material";
import { TableSessionData } from "@/types/common";
import { Order } from "@/components/split-bill/OrderView";
import { OrderItem } from "@/components/split-bill/OrderItemView";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

interface TableSessionViewProps {
  tableSessionId: string;
}

export const SelectedOrderItemView: React.FC<TableSessionViewProps> = ({
  tableSessionId,
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const [tableSession, setTableSession] = useState<TableSessionData | null>(
    null
  );
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const tsRef = doc(db, "tableSessions", tableSessionId);
      const tsSnap = await getDoc(tsRef);
      if (!tsSnap.exists()) return setLoading(false);

      const tsData = { id: tsSnap.id, ...tsSnap.data() } as TableSessionData;
      setTableSession(tsData);

      const ordersRef = collection(
        db,
        `restaurant/${tsData.restaurantId}/orders`
      );
      const ordersQ = query(ordersRef, where("__name__", "in", tsData.orders));
      const ordersSnap = await getDocs(ordersQ);
      const orders = ordersSnap.docs.map((d) => ({
        id: d.id,
        customerId: d.data().customerId,
        orderItemIds: d.data().orderItemIds,
      })) as Order[];

      const itemsRef = collection(
        db,
        `restaurant/${tsData.restaurantId}/orderItems`
      );
      let filtered: OrderItem[] = [];
      for (let o of orders) {
        const itemsQ = query(itemsRef, where("__name__", "in", o.orderItemIds));
        const itemsSnap = await getDocs(itemsQ);
        const items = itemsSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as OrderItem[];
        filtered.push(
          ...items.filter((i) => i.selectedBy?.userId === user?.uid)
        );
      }
      setOrderItems(filtered);
      setLoading(false);
    };
    fetchData();
  }, [tableSessionId, user?.uid]);

  useEffect(() => {
    setTotal(orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0));
  }, [orderItems]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container sx={{ pb: 10, px: 2, pt: 2 }}>
      <Card sx={{ mb: 3, p: 2, borderRadius: 2, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h4" align="center" gutterBottom>
            Total: ${total.toFixed(2)}
          </Typography>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3, borderRadius: 2, boxShadow: 2 }}>
        <CardContent>
          <Typography variant="h5" align="center" gutterBottom>
            Your Selected Items
          </Typography>
          <List>
            {orderItems.map((item) => (
              <ListItem key={item.id} sx={{ py: 1 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" noWrap>
                      {item.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={2}>
                    <Typography>${item.price.toFixed(2)}</Typography>
                  </Grid>
                  <Grid item xs={2}>
                    <Typography>x {item.quantity}</Typography>
                  </Grid>
                  <Grid item xs={2}>
                    <Typography fontWeight="bold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </Typography>
                  </Grid>
                </Grid>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      <Box
        sx={{
          textAlign: "center",
          mb: 3,
        }}
      >
        <Lottie
          animationData={splitBillPay}
          loop
          autoplay
          style={{ width: 200, height: 200, margin: "0 auto" }}
        />
        <Typography
          variant="subtitle2"
          sx={{
            mt: 2,
            mb: 1,
            color: "text.secondary",
            letterSpacing: 0.5,
            fontStyle: "italic",
            opacity: 0.85,
          }}
        >
          Almost there — let’s wrap up your payment!
        </Typography>
      </Box>

      <Button
        variant="contained"
        fullWidth
        sx={{
          py: 1.5,
          fontSize: "18px",
          fontWeight: "bold",
          borderRadius: 2,
          boxShadow: 3,
          backgroundColor: "#462B9C",
          "&:hover": { backgroundColor: "#36207E", transform: "scale(1.03)" },
          transition: "all 0.3s",
        }}
        onClick={() =>
          router.replace(
            `/payment?tableSessionId=${tableSessionId}&restaurantId=${
              tableSession!.restaurantId
            }`
          )
        }
      >
        Proceed to Payment
      </Button>
    </Container>
  );
};
