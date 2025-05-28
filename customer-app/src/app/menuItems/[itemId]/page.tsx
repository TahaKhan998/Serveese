"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Box, Typography, IconButton, FormControlLabel, Radio, Checkbox, Button, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { useCart } from "@/contexts/cartContext";
import useMenuItems from "@/hooks/menuitem/useMenuItems";
import { Customization, CustomizationOption, CustomizationSelection, MenuItem, OrderItem } from "@/types/common";
import useOneMenuItemCustomizations from "@/hooks/customization/useOneMenuItemCustomizations";
import { useTableSession } from "@/contexts/TableSessionContext";
import { useAuth } from "@/contexts/AuthContext";
import useSettings from "@/hooks/settings/useSettings";
import useAverageItemRating from "@/hooks/menuitem/useRating";

const FoodItemPage = () => {
  // Access the dynamic path parameter using usePathname
  const pathname = usePathname();
  const id = decodeURIComponent(pathname.split("/")[2]);

  const [restId, setRestId] = React.useState("")
  const { restaurantId } = useTableSession();
  const getMenuItems = useMenuItems();
  const getOneMenuItemCustomizations = useOneMenuItemCustomizations()
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([])
  const [menuItem, setMenuItem] = React.useState<MenuItem | null>(null)
  const [menuItemCustomizations, setMenuItemCustomizations] = React.useState<Customization[]>([])

  // Dummy data for price, rating, description, and addons
  const [itemCount, setItemCount] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState<CustomizationSelection[]>([]);

  const [note, setNote] = useState("");
  const [totalCalories, setTotalCalories] = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [caloriesColor, setCaloriesColor] = useState("");
  const cart = useCart()
  const { user } = useAuth();

  const { averageRating } = useAverageItemRating(id);

  // Track scroll position for sticky behavior
  const [isSticky, setIsSticky] = useState(false);
  const [priceBoxTop, setPriceBoxTop] = useState(0);

  const fetchSettings = useSettings();
  const [showCalories, setShowCalories] = React.useState(false);

  React.useEffect(() => {
    const loadSettings = async () => {
      const settings = await fetchSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2");
      if (settings) {
        setShowCalories(settings.showCalories);
      }
    };

    loadSettings();
  }, []);

  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  React.useEffect(() => {
    const fetchMenuItems = async () => {
      if (restId) {
        const menuitems = await getMenuItems(restId);
        if (menuitems)
          setMenuItems(menuitems);
      }
    };
    fetchMenuItems();
  }, [restId])

  React.useEffect(() => {
    if (menuItems) {
      const menuItem = menuItems.find(item => item.id === id);
      if (menuItem)
        setMenuItem(menuItem)
    }
  }, [menuItems])

  React.useEffect(() => {
    const fetchCustomizations = async () => {
      if (menuItem && restId) {
        const customizations = await getOneMenuItemCustomizations(restId, menuItem);
        if (customizations)
          setMenuItemCustomizations(customizations);
      }
    };
    fetchCustomizations();
  }, [menuItem])


  useEffect(() => {
    if (menuItem) {
      setTotalPrice(menuItem.price)
      setTotalCalories(0)
    }
  }, [menuItem])


  const handleAddCart = () => {
    if (menuItem) {
      const cartItem: OrderItem = {
        id: cart.cart.length.toString(),
        name: menuItem.name,
        price: totalPrice,
        calories: totalCalories,
        selectedCustomizations: selectedCustomizations,
        quantity: itemCount,
        note: note,
      };
      if(cartItem){
        console.log("cartItem", cartItem)
        cart.addToCart(cartItem);
      }
    }
  };

  
  const calculateTotalPrice = () => {
    if (menuItem) {
      // Calculate total price and total calories
      let totalCustomizationsPrice = 0.0
      selectedCustomizations.map((c) => {
        c.customizationOptions.map((o) => {
          totalCustomizationsPrice += o.price
        })
      })

      setTotalPrice(menuItem.price + totalCustomizationsPrice);
    }
  }

  // Total calories computation
  const calculateTotalCalories = () => {
    if (menuItem) {
      // Calculate total price and total calories
      let totalCustomizationsCalories = menuItem.calories;
      selectedCustomizations.map((c) => {
        c.customizationOptions.map((o) => {
          totalCustomizationsCalories += o.extraCalories
        })
      })
      setTotalCalories(totalCustomizationsCalories);
      setCaloriesColor(updateCaloriesColor(totalCustomizationsCalories));
    }
  };


  // Update total calories and color
  useEffect(() => {
    calculateTotalCalories();
    calculateTotalPrice();
  }, [selectedCustomizations])

  useEffect(() => {
    setCaloriesColor(updateCaloriesColor(totalCalories)); // Runs initially on mount
  }, []);
  useEffect(() => {
    if (menuItemCustomizations && menuItemCustomizations.length > 0) {
      const initialSelections = menuItemCustomizations
        .filter((customization) => customization.isMandatory) // Only mandatory customizations
        .map((customization) => ({
          customizationName: customization.name,
          customizationOptions: [customization.options[0]], // Select the first option
        }));

      setSelectedCustomizations(initialSelections);
    }
  }, [menuItemCustomizations]);


  // Function to calculate gradient color based on calorie range
  const updateCaloriesColor = (calories: number) => {
    if (calories < 500) return "#00cb12";
    else if (calories >= 500 && calories < 700) return "#fbeb00";
    else if (calories >= 700) return "#eb7200";
    return "#000";
  };


  // Handle item count change
  const handleIncrement = () => setItemCount(itemCount + 1);
  const handleDecrement = () => setItemCount(itemCount > 1 ? itemCount - 1 : 1);

  useEffect(() => {
    const updatePriceBoxTop = () => {
      const priceBoxElement = document.querySelector("#price-box");
      if (priceBoxElement) {
        setPriceBoxTop(priceBoxElement.getBoundingClientRect().top + window.scrollY);
      }
    };

    updatePriceBoxTop(); // Initial calculation

    // Update on window resize (to adapt for layout changes)
    window.addEventListener("resize", updatePriceBoxTop);

    // Clean up event listener
    return () => {
      window.removeEventListener("resize", updatePriceBoxTop);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > priceBoxTop) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    // Clean up scroll listener
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [priceBoxTop]);


  const handleOptionSelection = (customization: Customization, option: CustomizationOption) => {
    const existingCustomizationIdx = selectedCustomizations.findIndex((c) => c.customizationName == customization.name)
    // customization already exists in selection
    if (existingCustomizationIdx !== -1) {
      const updatedSelectedCustomizations = [...selectedCustomizations]
      const existingCustomization = {
        ...updatedSelectedCustomizations[existingCustomizationIdx],
        customizationOptions: [...updatedSelectedCustomizations[existingCustomizationIdx].customizationOptions]
      };
      if (customization.isMandatory) {
        // must have one option
        existingCustomization.customizationOptions = [option]
      }
      else {
        const optionIndex = existingCustomization.customizationOptions.findIndex(
          (o) => o.id === option.id
        );
        if (optionIndex !== -1) {
          // option already selected, remove it
          existingCustomization.customizationOptions = existingCustomization.customizationOptions.filter(
            (o) => o.id !== option.id
          );
        } else {
          // option not selected, add it
          existingCustomization.customizationOptions = [
            ...existingCustomization.customizationOptions,
            option,
          ];
        }
      }
      updatedSelectedCustomizations[existingCustomizationIdx] = existingCustomization;
      setSelectedCustomizations(updatedSelectedCustomizations);
    }
    // need to create new customizationSelection
    else {
      const updatedSelectedCustomizations = [
        ...selectedCustomizations,
        {
          customizationName: customization.name,
          customizationOptions: [option],
        },
      ];
      setSelectedCustomizations(updatedSelectedCustomizations);
    }

  }

  if (menuItem) {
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
            src={menuItem.imageURL}
            alt={menuItem.name}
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
      sx={{
        backgroundColor: "#462B9C",
        borderRadius: 20,
        padding: "4px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 2,
      }}
    >
      <Typography variant="h6" sx={{ color: "white", fontWeight: "bold" }}>
        {averageRating !== null ? (
          <>
            {averageRating}{" "}
            <span
              style={{
                color: "#EEA734",
                fontWeight: "bold",
                fontSize: "1.4rem",
              }}
            >
              ★
            </span>
          </>
        ) : (
          "No ratings yet"
        )}
      </Typography>
    </Box>
            <Box
              sx={{
                backgroundColor: "transparent",
                padding: "10px 20px",
                borderRadius: "0px",
                position: "static",
                top: "auto",
                zIndex: 1,
                width: "auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition: "all 0.3s ease",
              }}>
              <Typography sx={{ fontWeight: "bold", fontSize: "1.4rem", color: "#EEA734" }}>
                {user ? `$ ${(totalPrice).toFixed(2)}` : ""}
              </Typography>
            </Box>
            {isSticky && (<Box
              id="price-box"
              sx={{
                backgroundColor: "white",
                padding: "16px 10px",
                borderRadius: "0px",
                position: "fixed",
                top: "50px",
                zIndex: 1,
                boxShadow: "0 0 15px 5px rgba(50, 43, 50, 0.7)",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition: "all 0.3s ease",
              }}
            >
              <Typography sx={{ fontWeight: "bold", fontSize: "1.4rem", color: "#EEA734" }}>
                {user ? `$ ${(totalPrice).toFixed(2)}` : ""}
              </Typography>
              <Typography
                sx={{
                  fontWeight: "bold",
                  fontSize: "1.4rem",
                  letterSpacing: 3,
                  color: caloriesColor,
                  marginLeft: "20px",
                  textShadow:
                    "0.5px 0.5px 0px black, -0.5px -0.5px 0px black, 0.5px -0.5px 0px black, -0.5px 0.5px 0px black",
                }}
              >
                {showCalories &&`${totalCalories} kCal`}
              </Typography>
            </Box>
            )}
          </Box>

          <Box sx={{ padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
              <Typography variant="h4">{menuItem.name}</Typography>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <IconButton onClick={handleDecrement} disabled={itemCount === 1 || !user}>
                  <RemoveIcon />
                </IconButton>
                <Typography sx={{ margin: "0 10px" }} variant="h6">
                  {itemCount}
                </Typography>
                <IconButton onClick={handleIncrement} disabled={!user}>
                  <AddIcon />
                </IconButton>
              </Box>
            </Box>

            <Typography variant="body1" sx={{ marginBottom: 1 }}>
              {menuItem.description}
            </Typography>
            {showCalories && <Typography variant="body1" sx={{ marginBottom: 1 }}>
              Base Calories: {menuItem.calories} kCal
            </Typography>}
            <Typography variant="body1" sx={{ marginBottom: 2 }}>
              Best paired with Chianti and Garlic Bread
            </Typography>
            {menuItemCustomizations.length > 0 && (<>
              <Typography variant="h4" sx={{ marginBottom: 1 }}>Add-ons</Typography>


              {menuItemCustomizations
                .map((customization) => ({
                  ...customization,
                  // Sort options by price for each customization
                  options: customization.options.sort((a, b) => a.price - b.price),
                }))
                // Sort menuItemCustomizations by the lowest price of its options
                .sort((a, b) => {
                  // Find the minimum price in each customization's options
                  const minPriceA = Math.min(...a.options.map((option) => option.price));
                  const minPriceB = Math.min(...b.options.map((option) => option.price));
                  return minPriceA - minPriceB; // Sort by the lowest price
                })
                .map((customization) => (
                  <Box key={customization.id} sx={{ marginBottom: 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        width: "80%",
                        marginBottom: 1,
                        borderBottomWidth: 1,
                        borderBottomColor: "rgba(0,0,0,0.2)",
                      }}
                    >
                      {customization.name}
                    </Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", marginLeft: 4 }}>
                      {customization.isMandatory
                        ? customization.options.map((option) => (
                          <FormControlLabel
                            key={option.id}
                            control={
                              <Radio
                                disabled={!user}
                                checked={selectedCustomizations.some(
                                  (c) =>
                                    c.customizationName === customization.name &&
                                    c.customizationOptions.some((o) => o.id === option.id)
                                )}
                                onChange={() => handleOptionSelection(customization, option)}
                                value={option.name}
                                sx={{ color: "#462B9C" }}
                              />
                            }
                            label={
                              option.price > 0
                                ? `${option.name} (+ $${option.price.toFixed(2)})`
                                : `${option.name}`
                            }
                          />
                        ))
                        : customization.options.map((option) => (
                          <FormControlLabel
                            key={option.id}
                            control={
                              <Checkbox
                                disabled={!user}
                                checked={selectedCustomizations.some(
                                  (c) =>
                                    c.customizationName === customization.name &&
                                    c.customizationOptions.some((o) => o.id === option.id)
                                )}
                                onChange={() => handleOptionSelection(customization, option)}
                                name={option.name}
                                sx={{ color: "#462B9C" }}
                              />
                            }
                            label={
                              option.price > 0
                                ? `${option.name} (+ $${option.price.toFixed(2)})`
                                : `${option.name}`
                            }
                          />
                        ))}
                    </Box>
                  </Box>
                ))}</>)}

          </Box>
          {user && (<>
          <Box sx={{ padding: 2 }}>
            {/* Notes Section */}
            <TextField
              multiline
              rows={3}
              placeholder="Do you have a note for your order?"
              fullWidth
              variant="outlined"
              sx={{
                backgroundColor: "#F9F9F9",
                borderRadius: "8px",
                "& .MuiOutlinedInput-root": {
                  "& fieldset": {
                    borderColor: "#462B9C",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#462B9C",
                    borderWidth: "2px",
                  },
                },
              }}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Box>
          
          <Box sx={{ padding: 2 }}>
            <Button onClick={() => handleAddCart()} sx={{ width: '100%', paddingLeft: 2, paddingRight: 2, backgroundColor: "#462B9C", color: 'white' }}>
              Add to Cart
            </Button>
          </Box></>)}
        </Box>


      </div>
    )
  };
};

export default FoodItemPage;
