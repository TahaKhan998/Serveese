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
import Cart from "../../../public/lotties/cart.json";
import { ChevronRight } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { Earned, Earning, Order, OrderItem, Restaurant, Rewarded } from "@/types/common";
import useAddOrderItem from "@/hooks/orderitem/useAddOrderItem";
import useAddOrder from "@/hooks/order/useAddOrder";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import { useTableSession } from "@/contexts/TableSessionContext"
import { useAuth } from "@/contexts/AuthContext";
import useUpdateSessionOrder from "@/hooks/session/useUpdateSessionOrder";
import useEarning from "@/hooks/loyalty/earn/useEarning";
import useCustomerEarned from "@/hooks/loyalty/earn/useCustomerEarned";
import useOrderItemName from "@/hooks/orderitem/useOrderItemName";
import useAddEarned from "@/hooks/loyalty/earn/useAddEarned";
import useAddOrUpdateLoyalty from "@/hooks/loyalty/useAddOrUpdateLoyalty";
import useCustomerRewarded from "@/hooks/loyalty/reward/useCustomerRewarded";
import useUpdateRewarded from "@/hooks/loyalty/reward/useUpdateRewarded";

const CartOptions = {
  animationData: Cart,
  loop: true,
  autoplay: true,
};


const CartPage: React.FC = () => {
  const router = useRouter();
  const { cart, removeFromCart, updateCartItemQuantity, clearCart } = useCart();

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("Cash");
  const [openDialog, setOpenDialog] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<OrderItem | null>(null);
  const [paymentResult, setPaymentResult] = useState(true);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [sessionId, setSessionId] = useState("")
  const [restId, setRestId] = useState("")
  const [customerId, setCustomerId] = useState<string | null>(null)
  const addOrderItem = useAddOrderItem()
  const addOrder = useAddOrder()
  const { tableSessionId, restaurantId, setSessionOrders } = useTableSession();
  const { user } = useAuth();
  const [earnings, setEarnings] = React.useState<Earning[]>([]);
  const [customerEarned, setCustomerEarned] = React.useState<Earned[]>([]);
  const [customerRewarded, setCustomerRewarded] = React.useState<Rewarded[]>([]);
  const [discount, setDiscount] = React.useState(0);
  const [rewardsToUpdate, setRewardsToUpdate] = React.useState<Rewarded[]>([]);
  const updateSessionOrder = useUpdateSessionOrder();
  const getEarnings = useEarning();
  const getCustomerEarned = useCustomerEarned();
  const addEarned = useAddEarned();
  const addOrUpdateLoyalty = useAddOrUpdateLoyalty();
  const getCustomerRewarded = useCustomerRewarded();
  const updateRewarded = useUpdateRewarded();

  React.useEffect(() => {
    if (customerRewarded)
      addAvailableRewards(cart)
  }, [customerRewarded])

  React.useEffect(() => {
    if (restId) {
      const fetchCustomerRewarded = async () => {
        const fetchedRewarded = await getCustomerRewarded("M3E7fZ8LhWZIL4uhb8msP58qq7V2",restId);
        if (fetchedRewarded)
          setCustomerRewarded(fetchedRewarded);
      };
      fetchCustomerRewarded();
      const fetchEarnings = async () => {
        const fetchedEarnings = await getEarnings(restId);
        if (fetchedEarnings)
          setEarnings(fetchedEarnings);
      };
      fetchEarnings();
      const fetchCustomerEarned = async () => {
        const fetchedEarned = await getCustomerEarned("M3E7fZ8LhWZIL4uhb8msP58qq7V2",restId);
        if (fetchedEarned)
          setCustomerEarned(fetchedEarned);
      };
      fetchCustomerEarned();
    }
    
  }, [restId]);

  React.useEffect(() => {
    if (tableSessionId)
      setSessionId(tableSessionId);
  }, [tableSessionId])

  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  React.useEffect(() => {
    if (user)
      setCustomerId(user.uid);
    else
      setCustomerId(null)
  }, [user])

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => setDialogOpen(false);

  // Handle selection of a payment method
  const handleSelectMethod = (method: "Card" | "Cash") => {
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

  const addAvailableEarnings = (cart: OrderItem[], totalPrice: number) => {
    let points = 0;
    const filteredEarnings = earnings.filter(
      (earning) => !customerEarned.some((earned) => earning.id === earned.earningId)
    );
    filteredEarnings.map((earning) => {
      if (earning.type === "min order" && earning.minOrderAmount && totalPrice > earning.minOrderAmount) {
        addEarned("M3E7fZ8LhWZIL4uhb8msP58qq7V2", earning, restId);
        points += earning.points;
      }
      if (earning.type === "menu item" && earning.menuItemName) {
        if (cart.some(item => item.name.includes(earning.menuItemName ?? "null"))) {
          addEarned("M3E7fZ8LhWZIL4uhb8msP58qq7V2", earning, restId);
          points += earning.points;
        }        

      }
    })
    return points;
  }

  const addAvailableRewards = (cart: OrderItem[]) => {
    let _discount = 0;
    let remainingItems = [...cart]
    customerRewarded.forEach((reward) => {
      const matchIdx = remainingItems.findIndex((item) => 
        item.name.includes(reward.menuItemName)
      )
      if (matchIdx !== -1) {
        _discount += cart[matchIdx].price;
        setRewardsToUpdate([...rewardsToUpdate, reward])
        remainingItems.splice(matchIdx, 1);
      }
    })
    setDiscount(_discount);
  }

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
          const orderItemId = await addOrderItem(restId, item);
          orderItemIds.push(orderItemId);
        } catch (error) {
          console.error(error);
        }
      })
    )
    let method: "Cash" | "Card" = "Cash"
    if (selectedPaymentMethod === "Card") {
      method = "Card"
    }
    const totalPrice = Number((calculateTotal() + calculateServiceFee() - discount).toFixed(2));
    const tempOrder: Partial<Order> = {
      // need to get customerId & sessionId from context
      customerId: customerId,
      sessionId: sessionId,
      orderItemIds: orderItemIds,
      totalPrice: totalPrice,
      isPaid: false,
      paymentMethod: method,
      status: "Received",
      receivedTime: Timestamp.now(),
      preparingTime: null,
      servingTime: null,
      paymentTime: null,
      doneTime: null,
      orderRating: 0,
      isRated: false,
    }

    const points = await addAvailableEarnings(cart, totalPrice);
    if (rewardsToUpdate) {
      rewardsToUpdate.map((r) => {
        updateRewarded("M3E7fZ8LhWZIL4uhb8msP58qq7V2", r.id);
      })
    }
    if (points)
      await addOrUpdateLoyalty("M3E7fZ8LhWZIL4uhb8msP58qq7V2", points, restId)

    if (paymentResult) {
      const orderId = await addOrder(restId, tempOrder);
      await updateSessionOrder(sessionId, orderId);
      setSessionOrders((prev) => [...prev, orderId])

      router.push(`/orderresult/success`)
    } else {
      router.push(`/orderresult/failed`)
    }
  };

  if (cart.length) {
    return (
      <Box>
        <Typography sx={{ textAlign: 'center', color: "black", backgroundColor: '#eee', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, borderBottomWidth: '6px', borderBottomColor: '#462B9C', width: '100%', padding: 2, paddingLeft: 2, fontWeight: 'bold' }} variant="h5">
          {restId}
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
                              display: 'block',
                            }}
                          >
                            ${(item.price * item.quantity).toFixed(2)}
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
                                display: 'block',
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
                                display: 'block',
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
            <Typography variant="body1">Discount</Typography>
            <Typography variant="body1">- ${discount}</Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <Typography variant="h6">Total:</Typography>
            <Typography variant="h6">${(calculateTotal() + calculateServiceFee() - discount).toFixed(2)}</Typography>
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
        <Button onClick={() => router.push('/home')} variant="contained" color="primary" fullWidth sx={{ backgroundColor: "#462B9C" }}>
          Order with ServAI from Home 🤖
        </Button>
        <Button onClick={() => router.push('/categories')} variant="contained" color="primary" fullWidth sx={{ backgroundColor: "#462B9C", marginTop: 2 }}>
          Choose From Menu 📖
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

