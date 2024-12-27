"use client";

import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

import { useSearchParams, useRouter } from "next/navigation";
import { Snackbar, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import useUpdateOrder from "@/hooks/order/useUpdateOrder";
import { useTableSession } from "@/contexts/TableSessionContext";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

const appearance = {
  theme: "stripe",
  variables: {
    colorPrimary: "#4c1d95",
    colorText: "#333",
    fontFamily: "Arial, sans-serif",
    fontSizeBase: "16px",
    spacingUnit: "4px",
    borderRadius: "6px",
  },
  rules: {
    ".Label": {
      fontWeight: "500",
      fontSize: "14px",
      marginBottom: "8px",
    },
    ".Input": {
      borderColor: "#ccc",
      boxShadow: "none",
      padding: "12px",
    },
    ".Input:focus": {
      borderColor: "#4c1d95",
    },
    ".Tab, .Block": {
      borderRadius: "6px",
      borderColor: "#ccc",
    },
    ".Tab:hover": {
      backgroundColor: "#f7f7f7",
    },
    ".Tab--selected, .Block--highlighted": {
      backgroundColor: "#f0f0f7",
      borderColor: "#4c1d95",
    },
    ".Heading": {
      fontWeight: "600",
      fontSize: "16px",
    },
    ".Text": {
      fontSize: "14px",
    },
  },
};

export default function PaymentPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const orderid = searchParams.get("orderid");

  useEffect(() => {
    const createPaymentIntent = async () => {
      const response = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      setClientSecret(data.clientSecret);
      setLoading(false);
    };

    createPaymentIntent();
  }, []);

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "20px", color: "#4c1d95" }}>
        Complete Your Purchase
      </h1>
      {loading && <div>Loading...</div>}
      {!loading && clientSecret && (
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance,
            fields: {
              billing_details: {
                address: "never",
              },
            },
          }}
        >
          <CheckoutForm orderid={orderid} />
        </Elements>
      )}
    </div>
  );
}

function CheckoutForm({ orderid }: { orderid: string | null }) {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const updateOrderStatus = useUpdateOrder();
  const router = useRouter();

  const [restId, setRestId] = React.useState("")
  const { tableSessionId, restaurantId } = useTableSession();


  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || !orderid || !restId) return;

    setIsProcessing(true);
    setErrorMessage(null);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    setIsProcessing(false);

    if (error) {
      setErrorMessage(error.message || "Something went wrong");
    } else if (paymentIntent?.status === "succeeded") {
      // Payment succeeded, update order status to "Done"
      try {
        await updateOrderStatus(restId, orderid, "Done", true);
        setPaymentCompleted(true);
        // Redirect to that specific order page
        router.push(`/myorders/${orderid}`);
      } catch (err) {
        console.error("Failed to update order status:", err);
        setErrorMessage("Failed to update order status");
      }
    }
  };

  const handleCloseSnackbar = () => {
    setErrorMessage(null);
  };

  if (paymentCompleted) {
    // We won't show this message for long, as we are redirecting the user.
    return (
      <div style={{ marginTop: "20px", color: "#4c1d95", fontWeight: "600" }}>
        Payment Succeeded! Redirecting...
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
        <PaymentElement />
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            backgroundColor: isProcessing ? "#ccc" : "#4c1d95",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: isProcessing ? "default" : "pointer",
          }}
        >
          {isProcessing ? "Processing…" : "Pay"}
        </button>
      </form>

      <Snackbar
        open={Boolean(errorMessage)}
        message={errorMessage}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={handleCloseSnackbar}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      />
    </>
  );
}
