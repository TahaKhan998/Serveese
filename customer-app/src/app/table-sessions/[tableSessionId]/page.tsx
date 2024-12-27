"use client";

import { use, useEffect, useState } from "react";
import { db } from "@/app/firebase/config";
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth } from '@/app/firebase/config';
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { CircularProgress, Box, Container, Typography, Button, List, ListItem, Divider, Alert } from "@mui/material";
import { useTableSession } from "@/contexts/TableSessionContext";
import CenteredCircularProgress from "@/components/CenteredCircularProgress"
import theme from "@/app/theme"
import entrance from "../../../../public/lotties/entrance.json";
import Lottie from "lottie-react";

interface Customer {
  userId: string;
  name: string;
}


interface TableSessionData {
  id: string;
  restaurantId: string;
  restaurantName: string;
  tableId: string;
  tableName: string;
  tableNumber: number;
  isActive: boolean;
  startedAt?: { seconds: number };
  completedAt?: { seconds: number };
  customers: Customer[];
  orders: string[];
}

const TableSessionPage = ({ params }: { params: Promise<{ tableSessionId: string }> }) => {
  const { tableSessionId } = use(params);
  const { user } = useAuth();
  const { setTableSessionId, setRestaurantId } = useTableSession();
  const [TableSessionData, setTableSessionData] = useState<TableSessionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Authenticate user anonymously if not signed in
  useEffect(() => {
    const loginAnonymously = async () => {
      try {
        if (!user) {
          await signInAnonymously(auth);
          console.log("User logged in anonymously");
        } else {
          console.log("User already logged in:", user.uid);
        }
      } catch (error) {
        console.error("Error logging in anonymously:", error);
      }
    };

    loginAnonymously();
  }, []);


  useEffect(() => {
    const sessionRef = doc(db, "tableSessions", tableSessionId);

    const unsubscribe = onSnapshot(
      sessionRef,
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const TableSessionData = { id: docSnapshot.id, ...docSnapshot.data() } as TableSessionData;
          setTableSessionData(TableSessionData);
          setTableSessionId(tableSessionId);
          setRestaurantId(TableSessionData.restaurantId);
        } else {
          setError("Table session not found");
        }
      },
      (err) => {
        console.error("Error fetching table session data:", err);
        setError("Failed to fetch table session data.");
      }
    );

    return () => unsubscribe();
  }, [tableSessionId]);


  const handleJoinTableSession = async () => {
    if (!user || !tableSessionId) return;

    setLoading(true);

    try {
      const sessionRef = doc(db, "tableSessions", tableSessionId);
      const customerData = { userId: user.uid, name: user.displayName || "guest customer" };
      await updateDoc(sessionRef, {
        customers: arrayUnion(customerData),
      });
      router.push("/home")
    } catch (error) {
      console.error("Error joining table session:", error);
      setError("Error joining table session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTableSession = async () => {
    if (!user || !tableSessionId) return;

    setLoading(true);

    try {
      const sessionRef = doc(db, "tableSessions", tableSessionId);
      const customerData = { userId: user.uid, name: user.displayName || "guest customer" };
      await updateDoc(sessionRef, {
        customers: arrayRemove(customerData),
      });
    } catch (error) {
      console.error("Error leaving session:", error);
      setError("Error leaving session. Please try again.");
    } finally {
      setLoading(false);
    }
  };



  if (error) return <Alert severity="error">{error}</Alert>;
  if (!TableSessionData || !user)
    return <CenteredCircularProgress />

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        height: "100vh",
        padding: "2rem",
        boxSizing: "border-box",
        overflowY: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          height: "100%",
          maxHeight: "600px",
          backgroundColor: "rgba(190, 178, 236, 0.1)",
          borderRadius: "12px",
          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
          padding: "2rem",
        }}
      >
        <Box sx={{ marginBottom: "1.5rem" }}>
          <Typography
            variant="body1"
            color="text.secondary"
          >
            You’re about to {TableSessionData?.isActive ? "join" : "start"} a session at{" "}
            <strong>{TableSessionData?.restaurantName || "Restaurant"}</strong>.
          </Typography>
        </Box>

        <Box
          sx={{
            padding: "1rem",
            backgroundColor: "rgba(212, 204, 245, 0.2)",
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ marginBottom: "0.5rem", fontSize: "14px" }}
          >
            <strong>There are</strong> <strong style={{ color: `${theme.palette.primary.light}` }}>{TableSessionData?.customers?.length || 0}</strong><strong> sessionmates browsing the menu...</strong>
          </Typography>
        </Box>
        <Lottie
          animationData={entrance}
          loop
          autoplay
          style={{ width: 200 }}
        />

        {!TableSessionData.customers?.some((customer) => customer.userId === user?.uid) ? (
          <Button
            variant="contained"
            color="primary"
            onClick={handleJoinTableSession}
            disabled={loading}
            sx={{
              padding: "0.75rem",
              width: "100%",
              borderRadius: "8px",
              fontSize: "1rem",
              textTransform: "none",
              boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.15)",
              backgroundColor: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: theme.palette.primary.dark,
              },
            }}
          >
            {loading ? "Joining..." : "Join Session"}
          </Button>
        ) : (
          <Button
            variant="contained"
            color="error"
            onClick={handleLeaveTableSession}
            disabled={loading}
            sx={{
              padding: "0.75rem",
              width: "100%",
              borderRadius: "8px",
              fontSize: "1rem",
              textTransform: "none",
              boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.15)",
            }}
          >
            {loading ? "Leaving..." : "Leave Session"}
          </Button>
        )}
      </Box>

      {!user && (
        <Alert severity="info" sx={{ marginTop: "1.5rem", maxWidth: "600px" }}>
          Please log in to join or leave a session.
        </Alert>
      )}
    </div>
  );

};

export default TableSessionPage;