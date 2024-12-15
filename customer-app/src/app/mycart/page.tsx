"use client";
import React, { useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Button,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormLabel,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import { useCart } from "../contexts/cartContext";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Cart from '../../../public/lotties/Cart.json'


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

const CartPage: React.FC = () => {
  // Access cart and removeFromCart from context
  const { cart, removeFromCart, updateCartItemQuantity } = useCart();

  // State for selected payment method
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("credit-card");

  // State for confirmation dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null);

  // Handle payment method change
  const handlePaymentMethodChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSelectedPaymentMethod((event.target as HTMLInputElement).value);
  };

  // Calculate the total price including service fee
  const calculateTotal = () => {
    const totalPrice = cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    const serviceFee = 5.0; // Flat service fee
    return totalPrice + serviceFee;
  };

  // Handle quantity change
  const handleQuantityChange = (item: CartItem, change: number) => {
    if (item.quantity + change === 0) {
      // If quantity is 1 and user clicks - we ask for confirmation
      setItemToRemove(item);
      setOpenDialog(true);
    } else {
      updateCartItemQuantity(item.id, item.quantity + change);
    }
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

  if(cart.length){
    return (
        <Box sx={{ padding: 3 }}>
        {/* Cart Title */}
        <Typography variant="h4" gutterBottom>
            Your Cart
        </Typography>

        {/* Cart Items List */}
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
                }}
            >
                {/* Cart Item Image */}
                <Box sx={{ marginRight: 2 }}>
                <img
                    src={item.imgSrc}
                    alt={item.name}
                    style={{ width: 60, height: 60, objectFit: "cover" }}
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
                <Box sx={{ display: "flex", alignItems: "center", marginRight: 2 }}>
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

                {/* Delete Button */}
                <ListItemSecondaryAction>
                <IconButton
                    edge="end"
                    onClick={() => removeFromCart(item.id)}
                >
                    <DeleteIcon color="error" />
                </IconButton>
                </ListItemSecondaryAction>
            </ListItem>
            ))}
        </List>

        {/* Payment Method Selection */}
        <Box sx={{ marginBottom: 3 }}>
            <FormControl component="fieldset">
            <FormLabel component="legend">Payment Method</FormLabel>
            <RadioGroup
                value={selectedPaymentMethod}
                onChange={handlePaymentMethodChange}
                row
            >
                <FormControlLabel
                value="credit-card"
                control={<Radio />}
                label="Credit Card"
                />
                <FormControlLabel
                value="paypal"
                control={<Radio />}
                label="PayPal"
                />
                <FormControlLabel
                value="stripe"
                control={<Radio />}
                label="Stripe"
                />
            </RadioGroup>
            </FormControl>
        </Box>

        {/* Order Summary */}
        <Divider sx={{ marginBottom: 3 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <Typography variant="h6">Total Price:</Typography>
            <Typography variant="h6">${calculateTotal().toFixed(2)}</Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <Typography variant="body1">Service Fee:</Typography>
            <Typography variant="body1">$5.00</Typography>
        </Box>

        {/* Place Order Button */}
        <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={() => alert("Order placed!")}
            sx={{backgroundColor: '#462B9C'}}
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
    );}
    else{
        return (
            <Box sx={{ padding: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{backgroundColor: '#462B9C'}}
                >
                    Choose From Menu
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{backgroundColor: '#462B9C', marginTop: 2}}
                >
                   Peek others 🫣
                </Button>
            </Box>
        )
    }
};

export default CartPage;
