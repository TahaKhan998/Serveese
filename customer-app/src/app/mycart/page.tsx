"use client";
import React, { useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Button,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import ClearIcon from "@mui/icons-material/Clear";
import AddIcon from "@mui/icons-material/Add";
import { useCart } from "../contexts/cartContext";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Cart from "../../../public/lotties/Cart.json";
import { ChevronRight } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";

const CartOptions = {
  animationData: Cart,
  loop: true,
  autoplay: true,
};

// Define CartItem type
interface CartItem {
  id: number;
  name: string;
  imgSrc: string;
  price: number;
  quantity: number;
}

type Received = {
  name: "Received";
  timestamp: Timestamp;
};

type Preparing = {
  name: "Preparing";
  timestamp: Timestamp;
};

type Ready = {
  name: "Ready";
  timestamp: Timestamp;
};

type Served = {
  name: "Served";
  timestamp: Timestamp;
};

type Done = {
  name: "Done";
  timestamp: Timestamp;
};

export interface Order {
  id: string;
  customerId: string;
  sessionId: string;
  orderItemIds: string[];
  totalPrice: number;
  isPaid: boolean;
  paymentMethod: "Cash" | "Card";
  status: Received | Preparing | Ready | Served | Done;
  orderRating: number;
  isRated: boolean;
}

const CartPage: React.FC = () => {
  const router = useRouter();
  const { cart, removeFromCart, updateCartItemQuantity, clearCart } = useCart();

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("Cash");
  const [openDialog, setOpenDialog] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null);
  const [paymentResult, setPaymentResult] = useState(true);

  // Calculate the total price including service fee
  const calculateTotal = () => {
    const totalPrice = cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    return totalPrice;
  };

  const calculateServiceFee = () => {
    const totalPrice = cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    const serviceFee = 0.05 * totalPrice;
    return serviceFee;
  };

  // Handle quantity change
  const handleQuantityChange = (item: CartItem, change: number) => {
    if (item.quantity + change === 0) {
      setItemToRemove(item);
      setOpenDialog(true);
    } else {
      updateCartItemQuantity(item.id, item.quantity + change);
    }
  };

  const handleDelete = (itemId: number) => {
    removeFromCart(itemId);
  };

  // Handle item removal from cart
  const handleRemoveFromCart = () => {
    if (itemToRemove) {
      removeFromCart(itemToRemove.id);
    }
    setOpenDialog(false);
  };

  // Close dialog without removing item
  const handleCancelRemove = () => {
    setOpenDialog(false);
  };

  // Place order function
  const handlePlaceOrder = () => {
    const newOrder: Order = {
      id: `order_${new Date().getTime()}`,
      customerId: "customer123",
      sessionId: "session123",
      orderItemIds: cart.map(item => item.id.toString()),
      totalPrice: calculateTotal() + calculateServiceFee(),
      isPaid: false, 
      paymentMethod: selectedPaymentMethod as "Cash" | "Card",
      status: { name: "Received", timestamp: Timestamp.now() },
      orderRating: 0,
      isRated: false,
    };
    if (paymentResult) {
        router.push(`/orderresult/success`)
    }else{
        router.push(`/orderresult/failed`)
    }
  };

  if (cart.length) {
    return (
      <Box sx={{ padding: 3 }}>
        {/* Cart Title */}
        <Typography variant="h4" gutterBottom>
          Your Cart
        </Typography>

        <List sx={{ marginBottom: 2 }}>
          {cart.map((item) => (
            <ListItem
              key={item.id}
              sx={{
                backgroundColor: "white",
                borderRadius: 2,
                boxShadow: 1,
                marginBottom: 2,
                padding: 2,
                display: "flex",
                alignItems: "center",
                position: "relative",
              }}
            >
              {/* Cart Item Image */}
              <Box sx={{ marginRight: 2 }}>
                <img
                  src={item.imgSrc}
                  alt={item.name}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 5,
                    objectFit: "cover",
                  }}
                />
              </Box>

              {/* Cart Item Details */}
              <Box sx={{ flex: 1 }}>
                <ListItemText
                  primary={item.name}
                  secondary={`$${item.price.toFixed(2)} x ${item.quantity}`}
                />
              </Box>

              {/* Quantity Selector */}
              <Box sx={{ display: "flex", alignItems: "center", marginTop: 4 }}>
                <IconButton
                  onClick={() => handleQuantityChange(item, -1)}
                  disabled={item.quantity === 1}
                >
                  <RemoveIcon />
                </IconButton>
                <Typography variant="body1" sx={{ marginX: 1 }}>
                  {item.quantity}
                </Typography>
                <IconButton onClick={() => handleQuantityChange(item, 1)}>
                  <AddIcon />
                </IconButton>
              </Box>

              {/* Delete Icon (Top-right corner) */}
              <IconButton
                onClick={() => handleDelete(item.id)}
                sx={{
                  position: "absolute",
                  top: 5,
                  right: 5,
                  color: "#462B9C",
                  padding: 0,
                }}
              >
                <ClearIcon
                  sx={{
                    backgroundColor: "rgba(70, 43, 156, 0.1)",
                    borderRadius: 100,
                    padding: "4px",
                  }}
                />
              </IconButton>
            </ListItem>
          ))}
        </List>

        {/* Payment Method Selection */}
        {selectedPaymentMethod.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 3,
              borderRadius: 7,
              backgroundColor: "#eee",
              padding: 5,
            }}
          >
            <Typography>Select Payment Method</Typography>
            <ChevronRight />
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 3,
              borderRadius: 7,
              backgroundColor: "#eee",
              padding: 5,
            }}
          >
            <Typography>{selectedPaymentMethod}</Typography>
            <ChevronRight />
          </Box>
        )}

        {/* Order Summary */}
        <Divider sx={{ marginBottom: 3 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
          <Typography variant="h6">Total Price:</Typography>
          <Typography variant="h6">${(calculateTotal() + calculateServiceFee()).toFixed(2)}</Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
          <Typography variant="body1">Service Fee (5%)</Typography>
          <Typography variant="body1">${calculateServiceFee().toFixed(2)}</Typography>
        </Box>

        {/* Place Order Button */}
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handlePlaceOrder}
          sx={{ backgroundColor: "#462B9C" }}
        >
          Place Order
        </Button>

        {/* Confirmation Dialog */}
        <Dialog open={openDialog} onClose={handleCancelRemove}>
          <DialogTitle>Remove Item</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to remove this item from your cart?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancelRemove} color="primary">
              Cancel
            </Button>
            <Button onClick={handleRemoveFromCart} color="error">
              Remove
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  } else {
    return (
      <Box
        sx={{
          padding: 2,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            fontFamily: "Saira, sans-serif",
            color: "black",
            textAlign: "center",
          }}
          variant="h6"
        >
          As of Now,
        </Typography>
        <Typography
          sx={{
            fontFamily: "Saira, sans-serif",
            color: "black",
            textAlign: "center",
          }}
          variant="h6"
        >
          There is Nothing on your plate!
        </Typography>
        <Lottie
          animationData={CartOptions.animationData}
          loop={CartOptions.loop}
          autoplay={CartOptions.autoplay}
          style={{ width: 350, height: 350 }}
        />
        <Button variant="contained" color="primary" fullWidth sx={{ backgroundColor: "#462B9C" }}>
          Choose From Menu
        </Button>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          sx={{ backgroundColor: "#462B9C", marginTop: 2 }}
        >
          Peek others 🫣
        </Button>
      </Box>
    );
  }
};

export default CartPage;
