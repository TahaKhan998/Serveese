"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createAvatar } from '@dicebear/core';
import { dylan } from '@dicebear/collection';
import {
  Box,
  Typography,
  Grid,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Checkbox,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import CloseIcon from '@mui/icons-material/Close';
import loneOrder from "../../../../../public/lotties/loneOrder.json";
import { useRouter } from 'next/navigation';
import { useTableSession } from '@/contexts/TableSessionContext';
import useOrder from '@/hooks/order/useOrder';
import { Order, OrderItem, Restaurant, TableSessionData } from '@/types/common';
import useOrderItem from '@/hooks/orderitem/useOrderItem';
import { db } from "@/app/firebase/config";
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '@/contexts/cartContext';


interface OrderWithAvatar extends Order {
  name: string;
  avatar: string;
}
const adjectives = [
  'Happy', 'Bright', 'Brave', 'Cozy', 'Calm',
  'Sweet', 'Gentle', 'Kind', 'Sunny', 'Breezy'
];

const nouns = [
  'Royal', 'Heart', 'Artist', 'Star', 'River',
  'Meadow', 'Sky', 'Cloud', 'Willow', 'Sparrow'
];

const generateFunnyName = () => {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adj} ${noun}`;
};


const FoodOrderPeek: React.FC = () => {
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(true);
  const { tableSessionId } = useTableSession();
  const [orders, setOrders] = useState<OrderWithAvatar[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [TableSessionData, setTableSessionData] = useState<TableSessionData | null>(null);
  const cart = useCart()

  const getOrder = useOrder();
  const getOrderItemByID = useOrderItem();
  const router = useRouter();
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);

  React.useEffect(() => {
    const fetchSessionData = async () => {
      if (!tableSessionId)
        return
      const sessionRef = doc(db, "tableSessions", tableSessionId);
      const sessionSnapshot = await getDoc(sessionRef);
      if (sessionSnapshot.exists()) {
        const TableSessionData = { id: sessionSnapshot.id, ...sessionSnapshot.data() } as TableSessionData;
        setTableSessionData(TableSessionData);
      }
    }
    fetchSessionData()

  }, [tableSessionId])


  React.useEffect(() => {
    const fetchOrders = async () => {
      const tempOrders: OrderWithAvatar[] = [];
      if (TableSessionData?.restaurantId && TableSessionData && TableSessionData.orders.length > 0) {
        await Promise.all(
          TableSessionData.orders.map(async (orderId) => {
            const order = await getOrder(TableSessionData?.restaurantId, orderId);
            if (order) {
              const name = generateFunnyName();
              const avatarResult = createAvatar(dylan, {
                seed: name,
                hair: [
                  'plain', 'wavy', 'shortCurls', 'parting', 'spiky',
                  'roundBob', 'longCurls', 'buns', 'bangs', 'fluffy',
                  'flatTop', 'shaggy',
                ],
                mood: ['hopeful', 'neutral', 'superHappy', 'happy'],
                skinColor: ['c26450', 'ffd6c0'],
                backgroundColor: ['FFDD00', 'FF5733', 'C70039', '900C3F', '581845'],
              });

              const orderWithAvatar: OrderWithAvatar = {
                ...order,
                name: name,
                avatar: `data:image/svg+xml;utf8,${encodeURIComponent(avatarResult.toString())}`,
              };

              tempOrders.push(orderWithAvatar);
            }
          })
        );
        setOrders(tempOrders);
      }
    }
    fetchOrders();
  }, [TableSessionData?.orders, TableSessionData?.restaurantId])

  React.useEffect(() => {
    const fetchOrderItem = async (orderId: string | null) => {
      if (!orderId || !TableSessionData?.restaurantId) return;
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;
      const tempOrderDetails: OrderItem[] = [];
      await Promise.all(
        order.orderItemIds.map(async (id) => {
          const orderItem = await getOrderItemByID(TableSessionData?.restaurantId, id);
          if (orderItem) {
            tempOrderDetails.push(orderItem);
          }
        })
      );
      setOrderItems(tempOrderDetails);
    };
    fetchOrderItem(selectedOrder);
  }, [selectedOrder]);

  const handleOrderSelect = (id: string) => {
    setSelectedOrder(selectedOrder === id ? null : id);
  };

  const handleItemToggle = (item: OrderItem) => {
    setSelectedItems((prev: OrderItem[]) =>
      prev.includes(item) ? prev.filter((i: OrderItem) => i !== item) : [...prev, item]
    );
  };

  const handleAddToCart = () => {
    console.log('Items added to cart:', selectedItems);
    selectedItems.map((item) => {
      cart.addToCart(item);
    })
    setSelectedItems([]);
    setSelectedOrder(null);
  };

  return (
    <Box sx={{ minHeight: '80vh', p: 4, pt: 4, maxWidth: 'md', mx: 'auto' }}>
      {refresh ? (<>
        <Typography sx={{ marginBottom: 4 }} variant="h5" align="center" gutterBottom>
          See what <span className='text-purple-700 font-extrabold'>They</span> Ordered 😉
        </Typography>

        <Grid container spacing={2}>
          {orders.map((order, index) => (
            <Grid item xs={6} key={order.id}>
              <Card
                sx={{
                  display: 'flex',
                  marginTop: index % 2 ? 0 : 0,
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: 'pointer',
                  borderRadius: 100,
                  p: 2,
                  border: selectedOrder === order.id ? '2px solid blue' : '1px solid gray',
                  '&:hover': {
                    borderColor: 'blue',
                  },
                }}
                onClick={() => handleOrderSelect(order.id)}
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Avatar
                    src={order.avatar}
                    alt={order.name}
                    sx={{ width: 64, height: 64, mb: 1 }}
                  />
                </motion.div>
                <Typography variant="subtitle1" align="center" fontWeight="bold">
                  {order.name}
                </Typography>
              </Card>
            </Grid>
          ))}
          <Button
            onClick={() => setRefresh(!refresh)}
            variant="contained"
            color="primary"
            fullWidth
            sx={{ backgroundColor: "#462B9C", marginTop: 2 }}
          >
            Refresh 🔃
          </Button>
        </Grid>

        <Dialog maxWidth="xl" fullWidth open={selectedOrder !== null} onClose={() => setSelectedOrder(null)}>
          {selectedOrder !== null && (
            <>
              <DialogTitle>
                Order Details
                <IconButton
                  aria-label="close"
                  onClick={() => setSelectedOrder(null)}
                  sx={{ position: 'absolute', right: 8, top: 8 }}
                >
                  <CloseIcon />
                </IconButton>
              </DialogTitle>
              <DialogContent>
                {orders
                  .filter((order) => order.id === selectedOrder)
                  .map((order) => (
                    <Box key={order.id}>
                      <Box display="flex" alignItems="center" mb={2}>
                        <Avatar
                          src={order.avatar}
                          alt={order.name}
                          sx={{ width: 48, height: 48, mr: 2 }}
                        />
                        <Box>
                          <Typography variant="h6" fontWeight="bold">
                            {order.name}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            {TableSessionData?.restaurantName}
                          </Typography>
                        </Box>
                      </Box>
                      <List>
                        {orderItems.map((item, index) => (
                          <ListItem key={index} disablePadding>
                            <Checkbox
                              checked={selectedItems.includes(item)}
                              onChange={() => handleItemToggle(item)}
                            />
                            <ListItemText primary={item.name} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  ))}
              </DialogContent>
              <DialogActions>
                <Button
                  variant="contained"
                  onClick={handleAddToCart}
                  color="primary"
                  disabled={selectedItems.length === 0}
                >
                  Add to Cart
                </Button>
                <Button onClick={() => setSelectedOrder(null)} color="primary">
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog></>) :
        <>
          <Typography sx={{ marginBottom: 4 }} variant="h5" align="center" gutterBottom>
            Looks like <span className='text-purple-700 font-extrabold'>You</span> Are the First one to Order 🫥
          </Typography>
          <Lottie
            animationData={loneOrder}
            loop
            autoplay
            style={{ width: 350, height: 350 }}
          />
          <Button onClick={() => router.push('/categories')} variant="contained" color="primary" fullWidth sx={{ backgroundColor: "#462B9C" }}>
            Back to Menu
          </Button>
          <Button
            onClick={() => setRefresh(!refresh)}
            variant="contained"
            color="primary"
            fullWidth
            sx={{ backgroundColor: "#462B9C", marginTop: 2 }}
          >
            Refresh 🔃
          </Button>
        </>}
    </Box>
  );
};

export default FoodOrderPeek;
