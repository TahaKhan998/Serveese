"use client";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Typography, Button } from "@mui/material";
import { useRouter } from "next/navigation";
import { db } from "@/app/firebase/config";
import { doc, getDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";

// Dynamically import Lottie
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

// Import your animation file and waiter SVG
import callPayment from "./../../../public/lotties/call_payment.json";
import waiterSvg from "./../../../public/waiter.svg";
import { useTableSession } from "@/contexts/TableSessionContext";
import { TableSessionData } from "@/types/common";

export default function CallWaiterPage() {
  const router = useRouter();
  const { tableSessionId } = useTableSession();

  const [countdown, setCountdown] = useState(120);
  const [showButton, setShowButton] = useState(false);
  const [hasCalled, setHasCalled] = useState(false);

  // Decrement timer every second
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (hasCalled && countdown > 0) {
      timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    } else if (hasCalled && countdown <= 0) {
      setShowButton(true);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [countdown, hasCalled]);

  // Helper: format mm:ss
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const sendCallNotification = async () => {
    if (!tableSessionId) return ;

    const tsRef = doc(db, 'tableSessions', tableSessionId);
    const tsSnap = await getDoc(tsRef);
    const session: TableSessionData = { id: tsSnap.id, ...tsSnap.data() } as TableSessionData;
    const restaurantId = session.restaurantId;
    const tableNumber = session.tableNumber;
    const assignedEmployeeId = session.assignedEmployeeId;

    if (!tableNumber || !restaurantId) return;

    const title = "Customer Request";
    const description = `Customer at table ${tableNumber} has requested assistance.`;

    try {
      const notification = await addDoc(collection(db, "notifications"), {
        restaurantId,
        toEmployeeId: assignedEmployeeId,
        isCustomerCall: true,
        title,
        description,
        timestamp: serverTimestamp(),
        read: false,
      });
      console.log(notification);
    } catch (error) {
      console.error("Failed to send notification:", error);
    }
  };

  const handleCallWaiter = async () => {
    await sendCallNotification();
    setHasCalled(true);
    setCountdown(120);
    setShowButton(false);
  };


  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "start",
        height: "100vh",
        backgroundColor: "#f9f9f9",
        textAlign: "center",
        padding: 1,
        paddingTop: 4,
        gap: 2,
      }}
    >
      <Typography variant="h4" sx={{ fontWeight: "bold", marginBottom: 1 }}>
        <span
          style={{
            background: "linear-gradient(90deg, #8E2DE2, #4A00E0)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {hasCalled? 'The waiter is on their way!' : 'Click button to call waiter'}
        </span>
      </Typography>

      <Box sx={{ width: "100%", maxWidth: 250, marginBottom: 1 }}>
        <Image
          src={waiterSvg}
          alt="Waiter Illustration"
          layout="responsive"
          width={150}
          height={150}
        />
      </Box>

      
      
      {hasCalled && 
      <>
        <Typography
        variant="h2"
        sx={{
          fontWeight: "500",
          color: "#5E35B1",
          fontStyle: "italic",
          fontSize: "1.7rem",
          marginBottom: 0.5,
          marginTop: 0.5,
        }}
      >
        Waiting time
      </Typography>
      <Typography
        variant="h4"
        sx={{
          fontWeight: "bold",
          color: countdown > 10 ? "#5E35B1" : "#D32F2F",
          marginBottom: 0.5,
        }}
      >
        {formatTime(countdown)}
      </Typography>
      </>
      }
      

      <Box sx={{ width: "100%", maxWidth: 400, marginBottom: 1 }}>
        <Lottie
          animationData={callPayment}
          loop
          autoplay
          style={{ width: "100%" }}
        />
      </Box>

      {/* Action Buttons */}
      <Box
        sx={{
          display: "flex",
          gap: 1,
          justifyContent: "center",
          marginTop: 1,
        }}
      >
        <Button
          variant="contained"
          onClick={() => router.back()}
          sx={{
            backgroundColor: "#5E35B1",
            color: "#fff",
            paddingX: 3,
            paddingY: 1,
            fontSize: "1.2rem",
            fontWeight: "bold",
            borderRadius: "8px",
            textTransform: "none",
            width: "160px",
          }}
        >
          Go Back
        </Button>

        {!hasCalled ? (
          <Button
            variant="contained"
            onClick={handleCallWaiter}
            sx={{
              backgroundColor: "#5E35B1",
              color: "#fff",
              paddingX: 3,
              paddingY: 1,
              fontSize: "1.2rem",
              fontWeight: "bold",
              borderRadius: "8px",
              textTransform: "none",
              width: "160px",
            }}
          >
            Call Waiter
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleCallWaiter}
            disabled={!showButton}
            sx={{
              backgroundColor: showButton ? "#5E35B1" : "#CCC",
              color: showButton ? "#fff" : "#666",
              paddingX: 3,
              paddingY: 1,
              fontSize: "1.2rem",
              fontWeight: "bold",
              borderRadius: "8px",
              textTransform: "none",
              width: "160px",
            }}
          >
            Recall Waiter
          </Button>
        )}
      </Box>
    </Box>
  );
}
