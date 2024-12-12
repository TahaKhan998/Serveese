import React from "react";
import { Box, Typography, IconButton, Grid, Container } from "@mui/material";
import MicIcon from '@mui/icons-material/Mic';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Link from "next/link";
import "./promotion.css";
import { categories, categoryItems } from "../data";

const foodImages: any = {
  "Burger": "https://foodish-api.com/images/burger/burger3.jpg",
  "Pasta": "https://foodish-api.com/images/pasta/pasta31.jpg",
  "Pizza": "https://foodish-api.com/images/pizza/pizza34.jpg",
  "Chicken": "https://foodish-api.com/images/butter-chicken/butter-chicken13.jpg",
  "Rice": "https://foodish-api.com/images/rice/rice8.jpg",
  "Dessert": "https://foodish-api.com/images/dessert/dessert1.jpg",
};

const promotion: any = {
  "Onion Burger": "https://foodish-api.com/images/burger/burger21.jpg"
};


const Home = () => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column" }}>

      {/* Menu Section */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0' }}>
        <Typography sx={{ color: "black" }} variant="h5">
          IF Sokak (Tepe Prime)
        </Typography>
        <IconButton size="large" sx={{color: "black" }}>
          <MicIcon />
        </IconButton>
      </Box>

      {/* Categories Section */}
      <Container>
        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" sx={{ marginTop: 2 }}>
            Categories
          </Typography>
          <Link href="/categories" passHref>
            <Typography 
              variant="subtitle1" 
              sx={{ paddingTop: 2, display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            >
              See All <ChevronRightIcon sx={{ paddingTop: 1, marginBottom: '12px' }} />
            </Typography>
          </Link>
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
        scrollbarWidth: 'none',  // Firefox: hides scrollbar without affecting scrolling
        msOverflowStyle: 'none',
        width: '100%'  // Ensure the parent div takes the full width
        }}>
        {categories.map((category) => (
            <div key={category.name} style={{
            textAlign: 'center',
            margin: '5px',
            width: '80px',  // Fixed width for each food item
            flexShrink: 0  // Prevent shrinking
            }}>
            <img
                src={category.imgSrc}
                alt={category.name}
                style={{
                width: '80px',   // Fixed width for Categories
                height: '80px',  // Fixed height for Categories
                objectFit: 'cover',  // Ensures image is cropped and not stretched
                borderRadius: '8px',
                }}
            />
            <div style={{ fontSize: '0.75rem', color: '#000' }}>{category.name}</div>  {/* Typography equivalent */}
            </div>
        ))}
        </div>
      {/* Promotions Section */}
      <Container sx={{ marginTop: 2 }}>
      <Typography variant="h5">Promotions</Typography>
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
          src={promotion["Onion Burger"]} // Replace with the actual path to the promotion image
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
        <Box sx={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
        <Typography variant="h5" sx={{ paddingTop: 4 }}>Popular</Typography>
        <Typography variant="subtitle1" sx={{ paddingTop: 4 }}>
          See All <ChevronRightIcon sx={{paddingTop : 1, marginBottom: '12px'}} />
        </Typography>
        </Box>
      </Container>

      {/* Scrollable Images Section for Popular Items */}
      <div style={{
        display: 'flex',
        overflowX: 'scroll',  // Horizontal scrolling if content exceeds width
        flexDirection: 'row',
        scrollbarWidth: 'none',  // Firefox: hides scrollbar without affecting scrolling
        msOverflowStyle: 'none',
        padding: '16px',  // Equivalent to sx={padding: 2}
        width: '100%',  // Ensure the parent div takes the full width
        boxSizing: 'border-box',  // Include padding in the element's total width calculation
        }}>
        {Object.keys(foodImages).map((food, index) => (
            <Link href={`/menuItems/${food}`}>
            <div key={index} style={{
            textAlign: 'center',
            marginRight: '20px',  // Spacing between items
            width: '170px',  // Fixed width for each food item
            flexShrink: 0,  // Prevent shrinking of items
            position: 'relative',  // Necessary for absolute positioning of the button and price text
            }}>
            <img
                src={foodImages[food]}
                alt={food}
                style={{
                width: '170px',   // Fixed width for images
                height: '170px',  // Fixed height for images
                objectFit: 'cover',  // Ensures image is cropped and not stretched
                borderRadius: '8px',
                }}
            />
            
                {/* Add to Cart Button */}
                <div style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '10px',
                    backgroundColor: 'white',
                    color: '#462B9C',
                    borderRadius: '50%',
                    padding: '8px',
                    cursor: 'pointer',  // Indicates it's clickable
                }}>
                    <AddShoppingCartIcon />
                </div>
                
                {/* Price Text */}
                <div style={{
                    position: 'absolute',
                    bottom: '5px',
                    left: '10px',
                    color: '#EEA734',
                    fontSize: '20px',
                    backgroundColor: 'rgba(255, 255, 255, 1)',  // Black background with 50% opacity
                    border: '2px solid #EEA734',  // Border around the text with the same color as the text
                    padding: '5px',  // Padding around the text inside the background
                    borderRadius: '30px',  // Rounded corners for the background and border
                    textShadow: '2px 2px 4px rgba(255, 255, 255, 0.6)',  // Adds shadow for extra contrast
                    }}>
                    $9,99
                </div>
            </div>
            </Link>
        ))}
        </div>
    </Box>
  );
};

export default Home;
