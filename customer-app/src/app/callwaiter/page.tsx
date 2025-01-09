"use client";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Typography, Button } from "@mui/material";
import { useSearchParams, useRouter } from "next/navigation";

// Dynamically import Lottie
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

// Import your animation file and waiter SVG
import callPayment from "./../../../public/lotties/call_payment.json";
import waiterSvg from "./../../../public/waiter.svg";

export default function CallWaiterPage() {
  const searchParams = useSearchParams();
  const orderid = searchParams.get("orderid");
  const router = useRouter();

  // 2-minute (120s) countdown timer
  const [countdown, setCountdown] = useState(120);
  const [showButton, setShowButton] = useState(false);

  // Decrement timer every second
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    } else {
      setShowButton(true);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [countdown]);

  // "Recall Waiter" -> resets to 2 minutes
  const handleRecallWaiter = () => {
    setCountdown(120);
    setShowButton(false);
  };

  // Helper: format mm:ss
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "start", // Align items to the top
        height: "100vh",
        backgroundColor: "#f9f9f9",
        textAlign: "center",
        padding: 1,
        paddingTop: 4, // Add padding to push content up
        gap: 2, // Reduce spacing between elements
      }}
    >
      {/* Header Text */}
      <Typography
        variant="h4"
        sx={{
          fontWeight: "bold",
          marginBottom: 1, // Reduce spacing
        }}
      >
        <span
          style={{
            background: "linear-gradient(90deg, #8E2DE2, #4A00E0)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          The waiter is on their way!
        </span>
      </Typography>

      {/* Waiter Illustration */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 250,
          marginBottom: 1, // Adjust spacing
        }}
      >
        <Image
          src={waiterSvg}
          alt="Waiter Illustration"
          layout="responsive"
          width={150}
          height={150}
        />
      </Box>

      {/* Waiting Time Text */}
      <Typography
        variant="h2"
        sx={{
          fontWeight: "500",
          color: "#5E35B1",
          fontStyle: "italic",
          fontSize: "1.7rem", // Slightly smaller font size
          marginBottom: 0.5, // Reduce spacing
          marginTop: 0.5, // Reduce spacing
        }}
      >
        Waiting time
      </Typography>

      {/* Timer */}
      <Typography
        variant="h4"
        sx={{
          fontWeight: "bold",
          color: countdown > 10 ? "#5E35B1" : "#D32F2F",
          marginBottom: 0.5, // Reduce spacing
        }}
      >
        {formatTime(countdown)}
      </Typography>

      {/* Call Payment Animation */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 400, // Reduce animation size
          marginBottom: 1, // Adjust spacing
        }}
      >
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
          marginTop: 1, // Reduce margin
        }}
      >
        {/* Go Back Button */}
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

        {/* Recall Waiter Button */}
        <Button
          variant="contained"
          onClick={handleRecallWaiter}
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
      </Box>
    </Box>
  );
}
