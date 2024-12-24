"use client";
import { Box, Typography, Autocomplete, TextField, Button } from "@mui/material";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "next/navigation"; // Import useRouter from next/navigation
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import welcome from './../../public/lotties/welcome.json'

const welcomeOptions = {
  animationData: welcome,
  loop: true,
  autoplay: true,
};

const restaurantList = [
  "Aspava (Beytepe)",       
  "Köşem Restaurant",        
  "Mutlu Lokantası",
  "Gözdem Piknik",
  "Müslüm Kebap",
  "Bayram Usta Yaprak Kebap",
  "Uludağ Kebapçısı",
  "Düveroğlu",      
];

export default function Main() {
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const router = useRouter(); 

  const handleRestaurantChange = (
    event: React.ChangeEvent<{}>, 
    newValue: string | null  
  ) => {
    setSelectedRestaurant(newValue || ""); 
    if (newValue === "Aspava (Beytepe)") {
      router.push("/home"); 
    }
  };

  return (
    <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding : 2}}>
      <Typography variant="h6" sx={{ fontWeight: "bolder", textAlign: 'center', fontSize: "24px", marginBottom: 2 }}>
        Welcome to <span style={{ color: "#5E2DBF" }}>ServEase 😊</span>
      </Typography>

      <Typography sx={{ fontWeight: "", textAlign: 'center', fontSize: "22px" }}>
        Please scan Table QR code to start your lovely dining session
      </Typography>
      <Lottie
        animationData={welcomeOptions.animationData}
        loop={welcomeOptions.loop}
        autoplay={welcomeOptions.autoplay}
        style={{ width: 350, height: 350 }}
      />
      <Typography sx={{ fontWeight: "", textAlign: 'center', fontSize: "16px", marginTop: 2,  }}>
        or you can browse menu of desired restaurant 
      </Typography>
      <Typography sx={{ fontWeight: "", textAlign: 'center', fontSize: "16px",  marginBottom: 2 }}>
        to begin choose one
      </Typography>
      <Autocomplete
        id="restaurant-autocomplete"
        options={restaurantList}
        value={selectedRestaurant} 
        onChange={handleRestaurantChange} 
        renderInput={(params) => (
          <TextField {...params} label="Select a Restaurant" variant="outlined" />
        )}
        sx={{ width: "100%", maxWidth: 400 }}
      />

      {/* Buttons and OR separator */}
      <Box sx={{ marginTop: 4, textAlign: 'center', display: 'flex', flexDirection :'row', alignItems: 'center', justifyContent: 'center' }}>
        <Button variant="contained" onClick={() => router.push("/signup")} sx={{ marginRight: 2, width: '150px', flex: 3, background: '#462B9C'}}>Sign Up</Button>
        <Typography component="span" sx={{ fontSize: '28px', marginRight: 2, flex: 1 }}>OR</Typography>
        <Button variant="contained" onClick={() => router.push("/login")} sx={{width: '150px', flex: 3, background: '#462B9C'}}>Login</Button>
      </Box>
    </Box>
  );
}
