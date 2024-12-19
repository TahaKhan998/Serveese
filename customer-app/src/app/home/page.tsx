"use client";
import React from "react";
import { Box, Typography, IconButton, Grid, Container, Button } from "@mui/material";
import MicIcon from '@mui/icons-material/Mic';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Link from "next/link";
import "./promotion.css";
import { categories, categoryItems, menuItems } from "../data";
import { useRouter } from "next/navigation";
import useMenuItems from "@/hooks/menuitem/useMenuItems";
import useMenuItemCustomizations from "@/hooks/customization/useMenuItemCustomizations";

const promotion: any = {
  "Onion Burger": "https://foodish-api.com/images/burger/burger21.jpg"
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
