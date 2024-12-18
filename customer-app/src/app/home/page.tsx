"use client";
import React from "react";
import { Box, Typography, IconButton, Grid, Container, Button, Chip } from "@mui/material";
import MicIcon from '@mui/icons-material/Mic';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Link from "next/link";
import "./promotion.css";
import { categories, categoryItems, menuItems } from "../data";
import { useRouter } from "next/navigation";
import useMenuItems from "@/hooks/useMenuItems";
import useMenuItemCustomizations from "@/hooks/useMenuItemCustomizations";
import { Order } from "@/types/common";

const promotion: any = {
  "Onion Burger": "https://foodish-api.com/images/burger/burger21.jpg"
};

export interface semiOrder {
  id: string;
  customerId: string;
  sessionId: string;
  orderItemIds: string[];
  totalPrice: number;
  isPaid: boolean;
  paymentMethod: "Cash" | "Card";
  status: "Received" | "Preparing" | "Served" | "Payment" | "Done";
  orderRating: number;
  isRated: boolean;
}

const orders: semiOrder[] = [
  {
    id: '1',
    customerId: 'C123',
    sessionId: 'S001',
    orderItemIds: ["28"],
    totalPrice: 45.5,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Received',
    orderRating: 4.5,
    isRated: false,
  },
  {
    id: '2',
    customerId: 'C123',
    sessionId: 'S002',
    orderItemIds: ['35', '50'],
    totalPrice: 30.0,
    isPaid: false,
    paymentMethod: 'Cash',
    status: 'Preparing',
    orderRating: 5,
    isRated: true,
  },
  {
    id: '3',
    customerId: 'C123',
    sessionId: 'S003',
    orderItemIds: ['28', '50'],
    totalPrice: 38.0,
    isPaid: false,
    paymentMethod: 'Cash',
    status: 'Served',
    orderRating: 5,
    isRated: true,
  },
  {
    id: '4',
    customerId: 'C123',
    sessionId: 'S004',
    orderItemIds: ['28', '35', "50"],
    totalPrice: 60.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Payment',
    orderRating: 3,
    isRated: true,
  },
  {
    id: '5',
    customerId: 'C123',
    sessionId: 'S005',
    orderItemIds: ['50'],
    totalPrice: 19.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Done',
    orderRating: 4.8,
    isRated: false,
  },
  {
    id: '6',
    customerId: 'C123',
    sessionId: 'S006',
    orderItemIds: ['28', '50'],
    totalPrice: 19.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Done',
    orderRating: 4.8,
    isRated: true,
  },
];

const getStatusChipColor = (status: string) => {
  switch (status) {
    case 'Received':
      return '#05b733';
    case 'Preparing':
      return '#5f47ff';
    case 'Served':
      return '#df9800';
    case 'Payment':
      return '#103ff0';
    case 'Done':
      return '#9e9e9e';
    default:
      return '#9e9e9e';
  }
};

const Home = () => {
  const router = useRouter()
  const menuItems = useMenuItems("rest001")
  const menuItemCustomizations = useMenuItemCustomizations("rest001", menuItems)
  const menuItemCategories = useMenuItemCustomizations("rest001", menuItems)

  return (
    <Box sx={{ display: "flex", flexDirection: "column" }}>

      {/* Menu Section */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0' }}>
        <Typography sx={{ color: "black" }} variant="h5">
          IF Sokak (Tepe Prime)
        </Typography>
        <IconButton size="large" sx={{ color: "black" }}>
          <MicIcon />
        </IconButton>
      </Box>
      {orders.length > 0 && (() => {
        const lastPendingOrder = [...orders]
          .reverse()
          .find(order => order.status !== "Done");
        return lastPendingOrder ? (
          <Button onClick={() => router.push(`/myorders/${lastPendingOrder.id}`)} variant="outlined" sx={{borderWidth: '2px', borderColor: '#0066c4', display: 'flex', color: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', margin: 2, background: "linear-gradient(-30deg, #8ce0ff 40%, #8cc8ff 60%)", padding: 2.5, borderRadius: 2}}>
            <Typography
              sx={{
                fontWeight: '',
                fontSize: 18,
              }}
            >
              Order #{lastPendingOrder.id} On-going
            </Typography>
            <Chip label={lastPendingOrder.status} sx={{backgroundColor: getStatusChipColor(lastPendingOrder.status), color: 'white'}} variant="outlined" />
            <ChevronRightIcon />
          </Button>
        ) : null;
      })()}

      {/* Categories Section */}
      <Container>
        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" sx={{ marginTop: 1 }}>
            Categories
          </Typography>
          <Button sx={{ paddingTop: 2 }} onClick={() => router.push("/categories")}>
            <Typography
              variant="subtitle2"
              sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            >
              See All <ChevronRightIcon sx={{ paddingTop: 1, marginBottom: '12px' }} />
            </Typography>
          </Button>
        </Box>
      </Container>

      {/* Scrollable Images Section for Categories */}
      <div style={{
        display: 'flex',
        overflowX: 'scroll',
        flexDirection: 'row',
        paddingLeft: '16px',
        paddingRight: '16px',
        paddingTop: '6px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        width: '100%'
      }}>
        {categories.map((category) => (
          <div key={category.name} style={{
            textAlign: 'center',
            margin: '5px',
            width: '80px',
            flexShrink: 0
          }}>
            <img
              src={category.imgSrc}
              alt={category.name}
              style={{
                width: '80px',
                height: '80px',
                objectFit: 'cover',
                borderRadius: '8px',
              }}
            />
            <div style={{ fontSize: '0.75rem', color: '#000' }}>{category.name}</div>  {/* Typography equivalent */}
          </div>
        ))}
      </div>
      {/* Promotions Section */}
      <Container sx={{ marginTop: 2, marginBottom: 2 }}>
        <Box className="promotions-box">
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Typography sx={{ marginBottom: 1 }} variant="h6">
              Onion Burger Special
            </Typography>
            <Typography sx={{ fontWeight: "bolder", marginBottom: "7px", marginLeft: 2 }} variant="body1">
              Free Can of Soda
            </Typography>
            <Typography sx={{ marginLeft: 2 }} variant="body2">
              Just for $19.99
            </Typography>
          </Box>
          <img
            src={promotion["Onion Burger"]}
            alt="Onion Burger"
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "8px",
            }}
          />
        </Box>
      </Container>


      {/* Popular Items Section */}
      <Container>
        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" sx={{ paddingTop: 1 }}>Popular</Typography>
          <Button sx={{ paddingTop: 2 }} onClick={() => router.push("/popular")}>
            <Typography
              variant="subtitle2"
              sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            >
              See All <ChevronRightIcon sx={{ paddingTop: 1, marginBottom: '12px' }} />
            </Typography>
          </Button>
        </Box>
      </Container>

      {/* Scrollable Images Section for Popular Items */}
      <div style={{
        display: 'flex',
        overflowX: 'scroll',
        flexDirection: 'row',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        padding: '16px',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        {menuItems
          .map((item) => {
            return (
              <Box key={item.id} onClick={() => router.push(`/menuItems/${item.id}`)}>
                <div
                  style={{
                    textAlign: 'center',
                    marginRight: '20px',
                    width: '170px',
                    flexShrink: 0,
                    position: 'relative',
                  }}
                >
                  <img
                    src={item.imageURL}
                    alt={item.name}
                    style={{
                      width: '170px',
                      height: '170px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                    }}
                  />

                  {/* Add to Cart Button */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      right: '10px',
                      backgroundColor: 'white',
                      color: '#462B9C',
                      borderRadius: '50%',
                      padding: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <AddShoppingCartIcon />
                  </div>
                </div>
                <Typography sx={{ textAlign: 'center' }}>{item.name}</Typography>
              </Box>
            );
          }
          )
          .filter(Boolean)}
      </div>
    </Box>
  );
};

export default Home;
