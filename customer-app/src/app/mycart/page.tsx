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
  ListItemButton,
  ListItemIcon,
} from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import ClearIcon from "@mui/icons-material/Clear";
import AddIcon from "@mui/icons-material/Add";
import { useCart } from "../../contexts/cartContext";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Cart from "../../../public/lotties/Cart.json";
import { ChevronRight } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { Order, OrderItem } from "@/types/common";
import useAddOrderItem from "@/hooks/orderitem/useAddOrderItem";
import useAddOrder from "@/hooks/order/useAddOrder";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CreditCardIcon from "@mui/icons-material/CreditCard";

const CartOptions = {
  animationData: Cart,
  loop: true,
  autoplay: true,
};


const CartPage: React.FC = () => {
  const router = useRouter();
  const { cart, removeFromCart, updateCartItemQuantity, clearCart } = useCart();
  console.log(cart)

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("Cash");
  const [openDialog, setOpenDialog] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<OrderItem | null>(null);
  const [paymentResult, setPaymentResult] = useState(true);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const addOrderItem = useAddOrderItem()
  const addOrder = useAddOrder()

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => setDialogOpen(false);

  // Handle selection of a payment method
  const handleSelectMethod = (method: string) => {
    setSelectedPaymentMethod(method);
    setDialogOpen(false); // Close the dialog after selection
  };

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
  const handleQuantityChange = (item: OrderItem, change: number) => {
    if (item.quantity + change === 0) {
      setItemToRemove(item);
      setOpenDialog(true);
    } else {
      updateCartItemQuantity(item.id, item.quantity + change);
    }
  };

  const handleDelete = (itemId: string) => {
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
  const handlePlaceOrder = async () => {
    const orderItemIds: string[] = []
    await Promise.all(
      cart.map(async (item) => {
        try {
          const orderItemId = await addOrderItem("rest001", item);
          orderItemIds.push(orderItemId);
        } catch (error) {
          console.error(error);
        }
      })
    )
    const tempOrder: Partial<Order> = {
      // need to get some of these from context
      customerId: "customer123",
      sessionId: "session123",
      orderItemIds: orderItemIds,
      totalPrice: Number((calculateTotal() + calculateServiceFee()).toFixed(2)),
      isPaid: false,
      paymentMethod: "Cash",
      status: "Received",
      receivedTime: Timestamp.now(),
      preparingTime: null,
      readyTime: null,
      servedTime: null,
      paymentTime: null,
      doneTime: null,
      orderRating: 0,
      isRated: false,
    }
    const orderId = addOrder("rest001", tempOrder)
    if (paymentResult) {
      router.push(`/orderresult/success`)
    } else {
      router.push(`/orderresult/failed`)
    }
  };

  if (cart.length) {
    return (
      <Box>
        <Typography sx={{ color: "black", backgroundColor: '#eee', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, borderBottomWidth: '6px', borderBottomColor: '#462B9C', width: '100%', padding: 2, paddingLeft: 4, fontWeight: 'bold' }} variant="h5">
          IF Sokak (Tepe Prime)
        </Typography>
        <Box sx={{ paddingLeft: 3, paddingRight: 3, paddingBottom: 2 }}>
          <List sx={{ marginBottom: 2 }}>
            {cart.map((item) => {
              const customizationsList = item.selectedCustomizations
                .map((customization) =>
                  customization.customizationOptions
                    .map((option) => option.name)
                    .join(", ")
                )
                .join(", ");

            return (
              <ListItem
                key={item.id}
                sx={{
                  backgroundColor: "white",
                  borderBottomWidth: '1px',
                  borderBottomColor: '#ddd',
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
                        component="span" // Changed to "div" to avoid nested <p> issue
                        sx={{
                          marginTop: 2,
                          color: 'black',
                          fontSize: 20,
                          fontWeight: 'bolder',
                        }}
                      >
                        {item.name}
                      </Typography>
                    }
                    secondary={
                      <>
                        <Typography
                          component="span" // Changed to "div" to avoid nested <p> issue
                          sx={{
                            marginTop: 2,
                            color: 'purple',
                            fontWeight: 'bolder',
                          }}
                        >
                          ${ (item.price * item.quantity).toFixed(2) }
                        </Typography>

                        {/* Display customizations */}
                        {customizationsList && (
                          <Typography
                            component="span" // Changed to "div" to avoid nested <p> issue
                            sx={{
                              marginTop: 0,
                              color: 'black',
                              fontWeight: 'normal',
                              fontSize: 12,
                            }}
                          >
                            {customizationsList}
                          </Typography>
                        )}

                        {/* Display the note if available */}
                        {item.note && (
                          <Typography
                            component="span" // Changed to "div" to avoid nested <p> issue
                            sx={{
                              marginTop: 1,
                              color: 'gray',
                              fontStyle: 'italic',
                            }}
                          >
                            Note: {item.note}
                          </Typography>
                        )}
                      </>
                    }
                  />
                </Box>


                {/* Quantity Selector */}
                <Box sx={{ display: "flex", borderRadius: 15, borderWidth: '1px', borderColor: '#ddd', alignItems: "center", marginTop: 4 }}>
                  <IconButton
                    onClick={() => handleQuantityChange(item, -1)}
                    disabled={item.quantity === 1}
                  >
                    <RemoveIcon />
                  </IconButton>
                  <Box
                    sx={{
                      backgroundColor: '#eee',
                      borderRadius: '50%', 
                      display: 'flex',     
                      justifyContent: 'center', 
                      alignItems: 'center',
                      width: 40,      
                      height: 40,   
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {item.quantity}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => handleQuantityChange(item, 1)}>
                    <AddIcon />
                  </IconButton>
                </Box>

                {/* Delete Icon (Top-right corner) */}
                <IconButton
                  onClick={() => handleDelete(item.id)}
                  sx={{
                    backgroundColor: "white",
                    borderBottomWidth: '1px',
                    borderBottomColor: '#ddd',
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
                          sx={{
                            marginTop: 2,
                            color: 'black',
                            fontSize: 20,
                            fontWeight: 'bolder',
                          }}
                        >
                          {item.name}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography
                            sx={{
                              marginTop: 2,
                              color: 'purple',
                              fontWeight: 'bolder',
                            }}
                          >
                            ${(item.price * item.quantity).toFixed(2)}
                          </Typography>

                          {/* Display customizations */}
                          {customizationsList && (
                            <Typography
                              sx={{
                                marginTop: 0,
                                color: 'black',
                                fontWeight: 'normal',
                                fontSize: 12
                              }}
                            >
                              {customizationsList}
                            </Typography>
                          )}

                          {/* Display the note if available */}
                          {item.note && (
                            <Typography
                              sx={{
                                marginTop: 1,
                                color: 'gray',
                                fontStyle: 'italic',
                              }}
                            >
                              Note: {item.note}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </Box>

                  {/* Quantity Selector */}
                  <Box sx={{ display: "flex", borderRadius: 15, borderWidth: '1px', borderColor: '#ddd', alignItems: "center", marginTop: 4 }}>
                    <IconButton
                      onClick={() => handleQuantityChange(item, -1)}
                      disabled={item.quantity === 1}
                    >
                      <RemoveIcon />
                    </IconButton>
                    <Box
                      sx={{
                        backgroundColor: '#eee',
                        borderRadius: '50%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: 40,
                        height: 40,
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {item.quantity}
                      </Typography>
                    </Box>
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
              );
            })}
          </List>


          {/* Payment Method Selection */}
          <Box
            onClick={handleOpenDialog}
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 3,
              borderRadius: 7,
              backgroundColor: "#eee",
              padding: 5,
              cursor: "pointer",
            }}
          >
            <Typography sx={{ fontSize: 18, fontWeight: 'bold' }}>
              {selectedPaymentMethod === ""
                ? "Choose Payment Method"
                : selectedPaymentMethod.toLowerCase() === "cash"
                  ? <>
                    <AttachMoneyIcon color="primary" sx={{ marginRight: 2 }} />
                    Cash
                  </>
                  : <>
                    <CreditCardIcon color="primary" sx={{ marginRight: 2 }} />
                    Card
                  </>}
            </Typography>
            <ChevronRight />
          </Box>

          {/* Popup Dialog for Payment Method Selection */}
          <Dialog open={isDialogOpen} onClose={handleCloseDialog}>
            <DialogTitle>Choose Payment Method</DialogTitle>
            <DialogContent>
              <List>
                {/* Cash Option */}
                <ListItemButton
                  selected={selectedPaymentMethod === "Cash"}
                  onClick={() => handleSelectMethod("Cash")}
                  sx={{
                    borderRadius: 2,
                    mb: 1,
                    backgroundColor:
                      selectedPaymentMethod === "Cash" ? "#f0f8ff" : "transparent",
                  }}
                >
                  <ListItemIcon>
                    <AttachMoneyIcon color="success" />
                  </ListItemIcon>
                  <ListItemText primary="Cash" />
                </ListItemButton>

                {/* Card Option */}
                <ListItemButton
                  selected={selectedPaymentMethod === "Card"}
                  onClick={() => handleSelectMethod("Card")}
                  sx={{
                    borderRadius: 2,
                    backgroundColor:
                      selectedPaymentMethod === "Card" ? "#f0f8ff" : "transparent",
                  }}
                >
                  <ListItemIcon>
                    <CreditCardIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="Card" />
                </ListItemButton>
              </List>
            </DialogContent>

            {/* Cancel Button */}
            <DialogActions>
              <Button onClick={handleCloseDialog} color="error">
                Cancel
              </Button>
            </DialogActions>
          </Dialog>

          {/* Order Summary */}
          <Divider sx={{ marginBottom: 3 }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <Typography variant="body1">Service Fee (5%)</Typography>
            <Typography variant="body1">${calculateServiceFee().toFixed(2)}</Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <Typography variant="h6">Total Price:</Typography>
            <Typography variant="h6">${(calculateTotal() + calculateServiceFee()).toFixed(2)}</Typography>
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
