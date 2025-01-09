"use client";
import * as React from "react";
import Box from "@mui/material/Box";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import StepContent from "@mui/material/StepContent";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import walking_order from "../../../../public/lotties/walking_order.json";
import preparing from "../../../../public/lotties/preparing.json";
import receivedorder from "../../../../public/lotties/receivedorder.json";
import payment from "../../../../public/lotties/payment.json";
import done_fr from "../../../../public/lotties/done_fr.json";
import { usePathname, useRouter } from "next/navigation";
import {
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Box as MUIBox,
} from "@mui/material";
import RatingComponent from "@/components/rating";
import { Order, OrderItem } from "@/types/common";
import useOrder from "@/hooks/order/useOrder";
import useOrderItem from "@/hooks/orderitem/useOrderItem";
import useRateOrder from "@/hooks/order/useRateOrder";
import { useTableSession } from "@/contexts/TableSessionContext";

// Order and Item Interfaces

// Example static list of order items
// const orderItems: OrderItem[] = [
//   { id: "28", name: 'Margherita Pizza', imgURL: 'https://images.unsplash.com/photo-1600028068383-ea11a7a101f3?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 12.99, calories: 350, quantity: 2 },
//   { id: "35", name: 'Alfredo Pasta', imgURL: 'https://images.unsplash.com/photo-1662197480393-2a82030b7b83?q=80&w=2576&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 12.49, calories: 380, quantity: 1 },
//   { id: "50", name: 'Corona 33CL', imgURL: 'https://images.unsplash.com/photo-1600213903598-25be92abde40?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.79, calories: 160, quantity: 3 }
// ];

const steps = [
  {
    label: "Received",
    description: `Your order has been received and is being processed.`,
  },
  {
    label: "Preparing",
    description: "Your order is being prepared by the kitchen.",
  },
  {
    label: "Serving",
    description: `Your order has been served. Enjoy your meal!`,
  },
  {
    label: "Payment",
    description: `Please proceed with payment to complete the order.`,
  },
  {
    label: "Done",
    description: `We hope you enjoyed your meal. Please rate your order! 😊`,
  },
];

const getAnimationOptions = (status: number) => {
  switch (status) {
    case 0:
      return (
        <Lottie
          animationData={receivedorder}
          loop
          autoplay
          style={{ width: 350, height: 250 }}
        />
      );
    case 1:
      return (
        <Lottie
          animationData={walking_order}
          loop
          autoplay
          style={{ width: 350, height: 250 }}
        />
      );
    case 2:
      return (
        <Lottie
          animationData={preparing}
          loop
          autoplay
          style={{ width: 350, height: 250 }}
        />
      );
    case 3:
      return (
        <Lottie
          animationData={payment}
          loop
          autoplay
          style={{ width: 350, height: 250 }}
        />
      );
    default:
      return (
        <Lottie
          animationData={done_fr}
          loop={false}
          autoplay
          style={{ width: 350, height: 350 }}
        />
      );
  }
};

const getStepIndexForStatus = (status: string): number => {
  switch (status) {
    case "Received":
      return 0;
    case "Preparing":
      return 1;
    case "Serving":
      return 2;
    case "Payment":
      return 3;
    case "Done":
      return 4;
    default:
      return 0;
  }
};

export default function FoodOrderStepper() {
  const pathname = usePathname();
  const router = useRouter();
  const orderid = decodeURIComponent(pathname.split("/")[2]);
  const [order, setOrder] = React.useState<Order | null>(null);
  const [orderDetails, setOrderDetails] = React.useState<OrderItem[]>([]);
  const [activeStep, setActiveStep] = React.useState(0);
  const [rating, setRating] = React.useState<number>(-1);
  const [restId, setRestId] = React.useState("");
  const { tableSessionId, restaurantId } = useTableSession();

  React.useEffect(() => {
    if (restaurantId) setRestId(restaurantId);
  }, [restaurantId]);

  const getOrderByID = useOrder();
  const getOrderItemByID = useOrderItem();
  const rateOrder = useRateOrder();

  const handleRatingChange = (
    event: React.ChangeEvent<{}>,
    newValue: number | null
  ) => {
    setRating(newValue ?? -1);
  };

  React.useEffect(() => {
    const fetchOrder = async () => {
      if (restId) {
        const order = await getOrderByID(restId, orderid);
        if (order) {
          setOrder(order);
          setActiveStep(getStepIndexForStatus(order.status));
        }
      }
    };
    fetchOrder();
  }, [restId]);

  React.useEffect(() => {
    if (rating !== -1 && order && restId) {
      rateOrder(restId, order.id, rating);
    }
  }, [rating]);

  React.useEffect(() => {
    const fetchOrderItem = async (order: Order | null) => {
      const tempOrderDetails: OrderItem[] = [];
      if (order && restId) {
        await Promise.all(
          order.orderItemIds.map(async (id) => {
            const orderItem = await getOrderItemByID(restId, id);
            if (orderItem) {
              tempOrderDetails.push(orderItem);
            }
          })
        );
        setOrderDetails(tempOrderDetails);
      }
    };
    fetchOrderItem(order);
  }, [order]);

  // const orderDetails = order ? order.orderItemIds.map(id => orderItems.find(item => item.id === id)) : [];
  if (order) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 2,
          marginLeft: 4,
          marginRight: 4,
        }}
      >
        <Box sx={{ maxWidth: 400, marginBottom: 1 }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel>{step.label}</StepLabel>
                <StepContent>
                  {activeStep >= 4 && order?.isRated ? (
                    <Typography sx={{ marginTop: 4 }}>
                      Thanks for rating the order! 👋
                    </Typography>
                  ) : (
                    <Typography sx={{ marginTop: 4 }}>
                      {step.description}
                    </Typography>
                  )}
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </Box>
        <Box>
          {activeStep === 3 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                marginTop: 1,
                marginBottom: 1,
              }}
            >
              <Button
                onClick={() => {
                  if (order?.paymentMethod === "Card") {
                    router.push(`/payment?orderid=${orderid}`);
                  } else {
                    // If it's Cash, go to the call-waiter page
                    router.push(`/callwaiter?orderid=${orderid}`);
                  }
                }}
                sx={{
                  background:
                    "linear-gradient(-30deg, #3d0b0b 50%, #2b0808 50%)",
                  padding: "10px 20px",
                  fontSize: "20px",
                  color: "#fff",
                  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
                }}
                className="border-button-animation"
              >
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                {order?.paymentMethod === "Card"
                  ? "Proceed to checkout"
                  : "Payment Call"}
              </Button>
            </Box>
          )}
          {activeStep < 4 || order?.isRated ? (
            getAnimationOptions(activeStep)
          ) : (
            <RatingComponent value={rating} onChange={handleRatingChange} />
          )}
        </Box>

        <Box sx={{ marginTop: 2, width: "100%" }}>
          <Typography
            variant="h4"
            gutterBottom
            sx={{ borderBottomWidth: "1px", borderBottomColor: "#ddd" }}
          >
            Order Details
          </Typography>
          <List sx={{ marginBottom: 2 }}>
            {orderDetails.map((item) => {
              const customizationsList = item.selectedCustomizations
                .map((customization) =>
                  customization.customizationOptions
                    ? customization.customizationOptions
                        .map((option) => option.name)
                        .join(", ")
                    : null
                )
                .join(", ");

              return (
                <ListItem
                  key={item.id}
                  sx={{
                    backgroundColor: "white",
                    borderBottomWidth: "1px",
                    borderBottomColor: "#ddd",
                    marginBottom: 2,
                    padding: 2,
                    display: "flex",
                    alignItems: "center",
                    position: "relative",
                  }}
                >
                  {/* Cart Item Details */}
                  <Box sx={{ flex: 1 }}>
                    <ListItemText
                      primary={
                        <Typography
                          component="span"
                          sx={{
                            marginTop: 2,
                            color: "black",
                            fontSize: 20,
                            fontWeight: "bolder",
                          }}
                        >
                          {item.name} x {item.quantity}
                        </Typography>
                      }
                      secondary={
                        <>
                          <Typography
                            component="span"
                            sx={{
                              marginTop: 2,
                              color: "purple",
                              fontWeight: "bolder",
                              display: "block",
                            }}
                          >
                            ${(item.price * item.quantity).toFixed(2)}
                          </Typography>

                          {/* Display customizations */}
                          {customizationsList && (
                            <Typography
                              component="span"
                              sx={{
                                marginTop: 0,
                                color: "black",
                                fontWeight: "normal",
                                fontSize: 12,
                                display: "block",
                              }}
                            >
                              {customizationsList}
                            </Typography>
                          )}

                          {/* Display the note if available */}
                          {item.note && (
                            <Typography
                              component="span"
                              sx={{
                                marginTop: 1,
                                color: "gray",
                                fontStyle: "italic",
                                display: "block",
                              }}
                            >
                              Note: {item.note}
                            </Typography>
                          )}
                        </>
                      }
                    />
                  </Box>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Box>
    );
  }
}
