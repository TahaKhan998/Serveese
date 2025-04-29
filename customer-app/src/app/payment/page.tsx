"use client";

import React, { useState, useEffect } from "react";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";

import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Appearance } from "@stripe/stripe-js";

import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  Grid,
  CircularProgress,
  Box,
  Button,
  Snackbar,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useUpdateSessionStatus } from "@/hooks/session/useUpdateSessionStatus";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);
const appearance: Appearance = { theme: "stripe" };

export default function PaymentPage() {
  const params = useSearchParams();
  const tableSessionId = params.get("tableSessionId");
  const restaurantId = params.get("restaurantId");
  const { user } = useAuth();
  const router = useRouter();

  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [clientSecret, setCS] = useState<string | null>(null);
  const [loadingItems, setLoading] = useState(true);

  // 1) Load the split-bill items & compute total
  useEffect(() => {
    if (!tableSessionId || !restaurantId || !user) return;

    (async () => {
      // a) Load the session document
      const tsSnap = await getDoc(doc(db, "tableSessions", tableSessionId));
      if (!tsSnap.exists()) {
        setLoading(false);
        return;
      }
      const tsData = tsSnap.data() as any;

      // b) Load all orders in this session
      const ordersSnap = await getDocs(
        query(
          collection(db, `restaurant/${restaurantId}/orders`),
          where("__name__", "in", tsData.orders)
        )
      );
      const orders = ordersSnap.docs.map((d) => d.data() as any);

      // c) Load each orderItem, filter by this user
      let fetched: any[] = [];
      for (let o of orders) {
        if (!o.orderItemIds?.length) continue;
        const itemsSnap = await getDocs(
          query(
            collection(db, `restaurant/${restaurantId}/orderItems`),
            where("__name__", "in", o.orderItemIds)
          )
        );
        itemsSnap.docs.forEach((d) => {
          const it = { id: d.id, ...d.data() } as any;
          if (it.selectedBy?.userId === user.uid) fetched.push(it);
        });
      }

      setItems(fetched);
      setTotal(fetched.reduce((sum, i) => sum + i.price * i.quantity, 0));
      setLoading(false);
    })();
  }, [tableSessionId, restaurantId, user]);

  // 2) Once total is known, create a PaymentIntent
  useEffect(() => {
    if (total <= 0) return;
    (async () => {
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.round(total * 100) }),
      });
      const { clientSecret } = await res.json();
      setCS(clientSecret);
    })();
  }, [total]);

  if (loadingItems) {
    return (
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        sx={{ height: "60vh" }}
      >
        <CircularProgress />
      </Grid>
    );
  }

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", p: 2 }}>
      {/* --- Review your items & total --- */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h5">Review your selection</Typography>
          <List>
            {items.map((it) => (
              <ListItem key={it.id}>
                <Grid container>
                  <Grid item xs={6}>
                    {it.name}
                  </Grid>
                  <Grid item xs={2}>
                    x{it.quantity}
                  </Grid>
                  <Grid item xs={2}>
                    ${it.price.toFixed(2)}
                  </Grid>
                  <Grid item xs={2}>
                    ${(it.price * it.quantity).toFixed(2)}
                  </Grid>
                </Grid>
              </ListItem>
            ))}
          </List>
          <Typography variant="h6" align="right">
            Total: ${total.toFixed(2)}
          </Typography>
        </CardContent>
      </Card>

      {/* --- Stripe Form --- */}
      {clientSecret && (
        <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
          <CheckoutForm
            restaurantId={restaurantId!}
            orderItemIds={items.map((i) => i.id)}
            tableSessionId={tableSessionId}
          />
        </Elements>
      )}
    </Box>
  );
}

function CheckoutForm({
  restaurantId,
  orderItemIds,
  tableSessionId,
}: {
  restaurantId: string;
  orderItemIds: string[];
  tableSessionId: string | null;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [processing, setProcessing] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    if (!tableSessionId) return;

    setProcessing(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });
    setProcessing(false);

    if (error) {
      setErr(error.message || "Payment failed");
      return;
    }
    if (paymentIntent?.status === "succeeded") {
      try {
        const batch = writeBatch(db);

        orderItemIds.forEach((itemId) => {
          // ← LOG THE ID HERE

          const ref = doc(db, "restaurant", restaurantId, "orderItems", itemId);
          batch.update(ref, { isPaid: true });
        });

        await batch.commit();
        await useUpdateSessionStatus(tableSessionId);
        router.push("/myorders");
      } catch (batchErr) {
        console.error("Batch update failed:", batchErr);
        setErr("Failed to mark items as paid");
      }
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
        <PaymentElement />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={processing}
          sx={{ mt: 2, py: 1.5 }}
        >
          {processing ? "Processing…" : "Pay"}
        </Button>
      </form>

      <Snackbar
        open={!!err}
        message={err}
        onClose={() => setErr(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        action={
          <IconButton size="small" onClick={() => setErr(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      />
    </>
  );
}
