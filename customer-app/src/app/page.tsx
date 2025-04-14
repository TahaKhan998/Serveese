"use client";
import { Box, Typography, Autocomplete, TextField, Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from "@mui/material";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "next/navigation";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import welcome from './../../public/lotties/welcome.json'
import { useAuth } from "@/contexts/AuthContext";
import { useTableSession } from "@/contexts/TableSessionContext";

const welcomeOptions = {
  animationData: welcome,
  loop: true,
  autoplay: true,
};

const restaurantList = [
  "rest001"  
];

export default function Main() {
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const router = useRouter(); 
  const { user } = useAuth();
  const { restaurantId, setRestaurantId } = useTableSession();
  const [respDialog, setRespDialog] = useState(true);
  

  const handleRestaurantChange = (
    event: React.ChangeEvent<{}>, 
    newValue: string | null  
  ) => {
    setSelectedRestaurant(newValue || ""); 
    if(!user){
      setRestaurantId(newValue || "");
    }
    router.push("/home"); 
  };
  return (
    <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding : 2}}>
      <Typography variant="h6" sx={{ fontWeight: "bolder", textAlign: 'center', fontSize: "24px", marginBottom: 2 }}>
        Welcome to <span style={{ color: "#5E2DBF" }}>SERVEESE 😊</span>
      </Typography>
      <Typography sx={{ fontWeight: "bolder",textAlign: 'center', color:'white', backgroundColor:'red', borderRadius:'5%', fontSize: "22px" }}>
        Please use demo Account in login page to use all demo features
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
      {!user && (
      <Box sx={{ marginTop: 4, textAlign: 'center', display: 'flex', flexDirection :'row', alignItems: 'center', justifyContent: 'center' }}>
        <Button variant="contained" onClick={() => router.push("/signup-email")} sx={{ marginRight: 2, width: '150px', flex: 3, background: '#462B9C'}}>Sign Up</Button>
        <Typography component="span" sx={{ fontSize: '28px', marginRight: 2, flex: 1 }}>OR</Typography>
        <Button variant="contained" onClick={() => router.push("/login")} sx={{width: '150px', flex: 3, background: '#462B9C'}}>Login</Button>
      </Box>)}
      <Dialog
        open={respDialog}
        onClose={() => setRespDialog(false)}
        aria-labelledby="responsive-dialog-title"
        sx={{ zIndex: 9999 }}
      >
        <DialogTitle id="responsive-dialog-title">{"Responsive Design"}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please set the screen size to mobile size via developer tools of your browser or visit this in a mobile device.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRespDialog(false)} autoFocus>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
