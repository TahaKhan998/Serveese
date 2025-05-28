"use client";
import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Box,
  Button,
  Typography,
  Stack,
  CircularProgress,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import { useRouter } from "next/navigation";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { useTableSession } from "@/contexts/TableSessionContext";
import { TableSessionData } from "@/types/common";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import waiter from "./../../../public/lotties/waiter.json";

/* ---------- helpers ---------- */
const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(
    2,
    "0"
  )}`;

const ringColor = (s: number) => {
  const pct = s / 120;
  if (pct > 0.66) return "#7E57C2";
  if (pct > 0.33) return "#FFB74D";
  return "#E53935";
};

/* ---------- (optional) theme — only palette, no ripple override ---------- */
const theme = createTheme({
  palette: {
    primary: { main: "#5E35B1" },
  },
});

/* ---------- button ---------- */
function StyledButton({
  label,
  onClick,
  disabled,
  aria,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  aria: string;
}) {
  return (
    <Button
      aria-label={aria}
      disabled={disabled}
      onClick={onClick}
      sx={{
        backgroundColor: disabled ? "#dddddd" : "#5E35B1",
        color: disabled ? "#888" : "#fff",
        fontWeight: 600,
        fontSize: "1rem",
        fontFamily: '"Saira", sans-serif',
        px: 3,
        py: 1.2,
        minWidth: 150,
        minHeight: 48,
        borderRadius: "10px",
        boxShadow: disabled ? "none" : "0 4px 12px rgba(94,53,177,0.20)",
        textTransform: "none",
        transition: "all .25s ease",
        "&:hover": {
          backgroundColor: disabled ? "#dddddd" : "#4527A0",
          transform: disabled ? "none" : "translateY(-1px)",
          boxShadow: disabled ? "none" : "0 6px 18px rgba(69,39,160,0.25)",
        },
      }}
    >
      {label}
    </Button>
  );
}

/* ---------- page ---------- */
export default function CallWaiterPage() {
  const router = useRouter();
  const { tableSessionId } = useTableSession();

  const [countdown, setCountdown] = useState(120);
  const [showButton, setShowButton] = useState(false);
  const [hasCalled, setHasCalled] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof window !== "undefined" ? navigator.onLine : true
  );
  const [canGoBack, setCanGoBack] = useState(true);
  const pendingRef = useRef(false);

  /* timer */
  useEffect(() => {
    let t: NodeJS.Timeout | null = null;
    if (hasCalled && countdown > 0) {
      t = setTimeout(() => setCountdown((p) => p - 1), 1000);
    } else if (hasCalled && countdown <= 0) setShowButton(true);
    return () => {
      if (t) clearTimeout(t);
    };
  }, [countdown, hasCalled]);

  /* lock scroll */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev; // <-- returns void
    };
  }, []);

  /* online/offline */
  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      if (pendingRef.current) sendNotification();
      pendingRef.current = false;
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  /* Firestore */
  const sendNotification = async () => {
    if (!tableSessionId) return;
    const snap = await getDoc(doc(db, "tableSessions", tableSessionId));
    const session = { id: snap.id, ...snap.data() } as TableSessionData;
    const { restaurantId, tableName, assignedEmployeeId } = session;
    if (!restaurantId || !tableName) return;
    await addDoc(collection(db, "notifications"), {
      restaurantId,
      toEmployeeId: assignedEmployeeId,
      isCustomerCall: true,
      title: `🛎️ ${tableName}: Customer Request`,
      description: `Customer at table ${tableName} has requested assistance.`,
      timestamp: serverTimestamp(),
      status: "sent",
    });
  };

  const handleCallWaiter = async () => {
    navigator.vibrate?.(80);
    if (isOnline) sendNotification();
    else pendingRef.current = true;
    setHasCalled(true);
    setCountdown(120);
    setShowButton(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          fontFamily: '"Saira", sans-serif',
          height: "calc(100dvh - 56px)",
          overflow: "hidden",
          backgroundImage:
            "linear-gradient(135deg,#faf9ff 25%,#f4f3fe 25%,#f4f3fe 50%,#faf9ff 50%)",
          backgroundSize: "28px 28px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          px: 2,
          pt: 4,
        }}
      >
        {!isOnline && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              bgcolor: "#FFF3CD",
              color: "#856404",
              px: 2,
              py: 1,
              borderRadius: 2,
              mb: 1.5,
            }}
          >
            <WifiOffIcon fontSize="small" />
            <Typography fontSize=".9rem">Offline – request queued.</Typography>
          </Stack>
        )}

        {/* header */}
        <Box
          sx={{
            minHeight: { xs: 64, sm: 70 },
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: 2,
            mb: 2,
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              fontSize: "1.6rem",
              textAlign: "center",
              lineHeight: 1.3,
              background: "linear-gradient(90deg,#8E2DE2,#4A00E0)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {hasCalled
              ? "The waiter is on their way!"
              : "Need help? Tap to call a waiter"}
          </Typography>
        </Box>

        {/* glass card */}
        <Box
          sx={{
            bgcolor: "rgba(255,255,255,.6)",
            backdropFilter: "blur(12px)",
            borderRadius: 4,
            p: 3,
            mb: 3,
            boxShadow: "0 8px 24px rgba(0,0,0,.08)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* animation */}
          <Box sx={{ width: "100%", maxWidth: 280, height: 200, mb: 2 }}>
            <Lottie
              animationData={waiter}
              loop
              autoplay
              style={{ height: "100%" }}
            />
          </Box>

          {/* timer */}
          <Box sx={{ position: "relative", width: 120, height: 120 }}>
            <CircularProgress
              variant="determinate"
              value={((hasCalled ? countdown : 0) / 120) * 100}
              thickness={5}
              size={120}
              sx={{
                color: ringColor(countdown),
                animation: hasCalled ? "pulse 1.4s infinite" : "none",
                "@keyframes pulse": {
                  "0%": { transform: "scale(1)" },
                  "50%": { transform: "scale(1.05)" },
                  "100%": { transform: "scale(1)" },
                },
              }}
            />
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                sx={{
                  bgcolor: "#EFE8FF",
                  px: 3,
                  py: 0.5,
                  borderRadius: "999px",
                  fontWeight: 600,
                  fontSize: "1.4rem",
                  color: "#5E35B1",
                }}
              >
                {hasCalled ? formatTime(countdown) : "00:00"}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* buttons */}
        <Stack direction="row" spacing={2} mb={3}>
          <StyledButton
            label="Go Back"
            aria="go back"
            onClick={() => {
              if (!canGoBack) return;
              setCanGoBack(false);
              router.back();
              setTimeout(() => setCanGoBack(true), 1000);
            }}
          />
          <StyledButton
            label={hasCalled ? "Recall Waiter" : "Call Waiter"}
            aria={hasCalled ? "recall waiter" : "call waiter"}
            onClick={handleCallWaiter}
            disabled={hasCalled && !showButton}
          />
        </Stack>

        {/* reassurance copy */}
        <Box
          sx={{
            textAlign: "left",
            color: "#555",
            fontSize: ".94rem",
            maxWidth: 300,
          }}
        >
          <Stack spacing={1}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <AccessTimeIcon sx={{ fontSize: 18, color: "#5E35B1" }} />
              <Typography>
                Average response time: <strong>1–2 minutes</strong>
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#5E35B1" }} />
              <Typography>No need to wait at the counter</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#5E35B1" }} />
              <Typography>A team member is on the way</Typography>
            </Stack>
          </Stack>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
