
'use client';
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import loading from "../../../public/lotties/loading.json"
import { Box } from "@mui/material";

const AccountsPage = () => {
  return (
    <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '80vh', // Full viewport height
          width: '100%', // Full width
        }}
      >
        <Lottie
          animationData={loading}
          loop
          autoplay
          style={{ width: 250, height: 250 }}
        />
      </Box>
  );
};

export default AccountsPage;
