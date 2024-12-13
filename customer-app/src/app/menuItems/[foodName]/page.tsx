"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Box, Typography, IconButton, FormControlLabel, Radio, Checkbox, FormGroup, Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { menuItems } from "@/app/data";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "@mui/icons-material";
import { CartItem, useCart } from "@/app/contexts/cartContext";


type MenuItem = {
  id: number;
  name: string;
  imgSrc: string;
  price: number;
  calories: number;
};

const FoodItemPage = () => {
  // Access the dynamic path parameter using usePathname
  const pathname = usePathname();
  const router = useRouter();
  
  // Extract foodName from pathname
  const foodName = decodeURIComponent(pathname.split("/")[2]); // Decode the URL-encoded food name
  
  // Dummy data for price, rating, description, and addons
  const [itemCount, setItemCount] = useState(1);
  const [selectedMeatSize, setSelectedMeatSize] = useState("140gr");
  const [selectedSauce, setSelectedSauce] = useState("Napoliten");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [caloriesColor, setCaloriesColor] = useState("");
  const [menuItem, setMenuItem] = useState<MenuItem | undefined>(menuItems.find(item => item.name === foodName));
  const [totalCalories, setTotalCalories] = useState<number | undefined>(menuItem?.calories);

  const cart = useCart()
  

  const handleAddCart = () => {
    if (menuItem) {
      const cartItem: CartItem = {
        ...menuItem,
        quantity: itemCount,
        calories: totalCalories ?? 0,
      };
      cart.addToCart(cartItem);
    }
  };

  // Addons data with prices and calories as floats
  const addons = {
    meatSize: [
      { id: 1, name: "140gr", price: 0, calories: 250 },
      { id: 2, name: "180gr", price: 2.0, calories: 350 },
      { id: 3, name: "280gr", price: 4.0, calories: 450 },
    ],
    sauce: [
      { id: 1, name: "Napoliten", price: 0, calories: 100 },
      { id: 2, name: "Alfredo", price: 1.5, calories: 150 },
      { id: 3, name: "Mushroom", price: 1.0, calories: 120 },
    ],
    extras: [
      { id: 1, name: "Jalapeno", price: 0.5, calories: 30 },
      { id: 2, name: "Corn", price: 0.75, calories: 50 },
      { id: 3, name: "Onion", price: 0.25, calories: 20 },
      { id: 4, name: "Parmesan", price: 1.0, calories: 80 },
      { id: 5, name: "Kalamar", price: 2.5, calories: 200 },
      { id: 6, name: "Shrimp", price: 3.0, calories: 150 },
    ],
  };
  let totalPrice = 0
  const rating = 4.8;
  if(menuItem){
  // Calculate total price and total calories
  const totalAddonsPrice =
    (addons.meatSize.find((addon) => addon.name === selectedMeatSize)?.price || 0) +
    (addons.sauce.find((addon) => addon.name === selectedSauce)?.price || 0) +
    selectedExtras.reduce(
      (total, extra) => total + (addons.extras.find((addon) => addon.name === extra)?.price || 0),
      0
    );
  
    totalPrice = (menuItem.price + totalAddonsPrice);
  }
  // Total calories computation
  const calculateTotalCalories = () => {
    if(menuItem){
      const calories =
        (addons.meatSize.find((addon) => addon.name === selectedMeatSize)?.calories || 0) +
        (addons.sauce.find((addon) => addon.name === selectedSauce)?.calories || 0) +
        selectedExtras.reduce(
          (total, extra) => total + (addons.extras.find((addon) => addon.name === extra)?.calories || 0),
          0
        ) + menuItem.calories;

      return calories;
    }
  };
  

  // Update total calories and color
  useEffect(() => {
    const calories: number | undefined = calculateTotalCalories();
    setTotalCalories(calories); // Update totalCalories state
    setCaloriesColor(updateCaloriesColor(calories)); // Update color based on calories
  }, [selectedMeatSize, selectedSauce, selectedExtras])

  // Function to calculate gradient color based on calorie range
  const updateCaloriesColor = (calories: any) => {
    if (calories < 500) return "#00cb12";
    else if (calories >= 500 && calories < 700) return "#fbeb00";
    else if (calories >= 700) return "#eb7200";
    return "#000";
  };
  useEffect(() => {
    setCaloriesColor(updateCaloriesColor(totalCalories)); // Runs initially on mount and when `totalCalories` changes
  }, [totalCalories]);

  // Handle item count change
  const handleIncrement = () => setItemCount(itemCount + 1);
  const handleDecrement = () => setItemCount(itemCount > 1 ? itemCount - 1 : 1);

  // Handle selecting meat size
  const handleMeatSizeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMeatSize(event.target.value);
  };

  // Handle selecting sauce
  const handleSauceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedSauce(event.target.value);
  };

  // Handle selecting extras
  const handleExtrasChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedExtrasList = event.target.checked
      ? [...selectedExtras, event.target.name]
      : selectedExtras.filter((item) => item !== event.target.name);
    setSelectedExtras(selectedExtrasList);
  };

  // Track scroll position for sticky behavior
  const [isSticky, setIsSticky] = useState(false);
  const [priceBoxTop, setPriceBoxTop] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > priceBoxTop) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    const priceBoxElement = document.getElementById("price-box");
    if (priceBoxElement) {
      setPriceBoxTop(priceBoxElement.offsetTop);
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [priceBoxTop]);
  if(menuItem && totalPrice){
  return (
    <div>
      <Box
        sx={{
          backgroundColor: "#462B9C",
          height: "40vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          borderBottomLeftRadius: 50,
          borderBottomRightRadius: 50,
          boxShadow: "0 0 15px 5px rgba(70, 43, 156, 0.7)",
        }}
      >
        <img
          src={menuItem?.imgSrc} 
          alt={foodName}
          style={{
            objectFit: "cover",
            width: "80%",
            boxShadow: "0 0 20px 5px rgba(200, 200, 200, 0.2)",
            height: "80%",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            borderBottomLeftRadius: 50,
            borderBottomRightRadius: 50,
          }}
        />
      </Box>

      {/* Food Info */}
      <Box sx={{ paddingTop: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 2,
          }}
        >
          <Box
            id="price-box"
            sx={{
              backgroundColor: isSticky ? "white" : "transparent",
              padding: isSticky ? "16px 10px" : "10px 20px",
              borderRadius: "0px",
              position: isSticky ? "fixed" : "static",
              top: isSticky ? "50px" : "auto",
              zIndex: 1,
              boxShadow: isSticky ? "0 0 15px 5px rgba(50, 43, 50, 0.7)" : "",
              width: isSticky ? "100%" : "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography sx={{ fontWeight: "bold", fontSize: "1.4rem", color: "#EEA734" }}>
              {`$ ${(totalPrice).toFixed(2)}`}
            </Typography>

            {isSticky && (
              <Typography
              sx={{
                fontWeight: "bold",
                fontSize: "1.4rem",
                letterSpacing: 3,
                color: caloriesColor,
                marginLeft: "20px",
                textShadow: '0.5px 0.5px 0px black, -0.5px -0.5px 0px black, 0.5px -0.5px 0px black, -0.5px 0.5px 0px black',
              }}
            >
              {`${totalCalories} kCal`}
            </Typography>
            )}
          </Box>

          <Box
            sx={{
              backgroundColor: "#462B9C",
              borderRadius: 20,
              padding: "4px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography variant="h6" sx={{ color: "white", fontWeight: "bold" }}>
              {rating}{" "}
              <span
                style={{
                  color: "#EEA734",
                  fontWeight: "bold",
                  fontSize: "1.4rem",
                }}
              >
                ★
              </span>
            </Typography>
          </Box>
        </Box>

        <Box sx={{ padding: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
            <Typography variant="h4">{foodName}</Typography>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton onClick={handleDecrement} disabled={itemCount === 1}>
                <RemoveIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px" }} variant="h6">
                {itemCount}
              </Typography>
              <IconButton onClick={handleIncrement}>
                <AddIcon />
              </IconButton>
            </Box>
          </Box>

          <Typography variant="body1" sx={{ marginBottom: 1 }}>
            A delicious pasta with juicy sauce, fresh veggies, and special ingredient.
          </Typography>
          <Typography variant="body1" sx={{ marginBottom: 1 }}>
            Base Calories: {menuItem.calories} kCal
          </Typography>
          <Typography variant="body1" sx={{ marginBottom: 2}}>
             Best paired with Chianti and Garlic Bread
          </Typography>

          <Typography variant="h4" sx={{ marginBottom: 1 }}>Add-ons</Typography>

          {/* Meat Size */}
          <Box sx={{ marginBottom: 2 }}>
            <Typography variant="h6" sx={{width: '80%', marginBottom: 1, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.2)'}}>Meat Size</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", marginLeft: 4 }}>
              {addons.meatSize.map((addon) => (
                <FormControlLabel
                  key={addon.id}
                  control={
                    <Radio
                      checked={selectedMeatSize === addon.name}
                      onChange={handleMeatSizeChange}
                      value={addon.name}
                      name="meatSize"
                      sx={{ color: "#462B9C" }}
                    />
                  }
                  label={ addon.price > 0 ? `${addon.name} ($${addon.price.toFixed(2)})` : `${addon.name}`}
                />
              ))}
            </Box>
          </Box>

          {/* Sauce */}
          <Box sx={{ marginBottom: 2 }}>
            <Typography variant="h6" sx={{width: '80%', marginBottom: 1, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.2)'}}>Sauce</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", marginLeft: 4 }}>
            {addons.sauce.map((addon) => (
              <FormControlLabel
                key={addon.id}
                control={
                  <Radio
                    checked={selectedSauce === addon.name}
                    onChange={handleSauceChange}
                    value={addon.name}
                    name="sauce"
                    sx={{ color: "#462B9C" }}
                  />
                }
                label={ addon.price > 0 ? `${addon.name} ($${addon.price.toFixed(2)})` : `${addon.name}`}
              />
            ))}
          </Box>
          </Box>

          {/* Extras */}
          <Box sx={{ marginBottom: 2 }}>
            <Typography variant="h6" sx={{width: '80%', marginBottom: 1, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.2)'}}>Extras</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", marginLeft: 4 }}>
            <FormGroup>
              {addons.extras.map((addon) => (
                <FormControlLabel
                  key={addon.id}
                  control={
                    <Checkbox
                      checked={selectedExtras.includes(addon.name)}
                      onChange={handleExtrasChange}
                      name={addon.name}
                      sx={{ color: "#462B9C" }}
                    />
                  }
                  label={ addon.price > 0 ? `${addon.name} ($${addon.price.toFixed(2)})` : `${addon.name}`}
                />
              ))}
            </FormGroup>
            </Box>
          </Box>
        </Box>
        <Box sx={{ padding: 2 }}>
          <Button onClick={() => handleAddCart()} sx={{width: '100%' ,paddingLeft: 2, paddingRight: 2, backgroundColor: "#462B9C", color: 'white'}}>
              Add to Cart
          </Button>
        </Box>
      </Box>
    </div>
  )};
};

export default FoodItemPage;
