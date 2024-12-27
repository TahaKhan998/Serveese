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
    <Container
      maxWidth="md"
      sx={{
        marginTop: "2rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <Typography variant="h4" gutterBottom>
        Session for {TableSessionData.tableName}
      </Typography>
      <Typography variant="body1">
        <strong>Restaurant Name:</strong> {TableSessionData.restaurantName}
      </Typography>
      <Typography variant="body1">
        <strong>Table Number:</strong> {TableSessionData.tableNumber}
      </Typography>
      <Typography variant="body1">
        <strong>Started At:</strong> {TableSessionData.startedAt ? new Date(TableSessionData.startedAt.seconds * 1000).toLocaleString() : "N/A"}
      </Typography>
      <Typography variant="body1">
        <strong>Completed At:</strong> {TableSessionData.completedAt ? new Date(TableSessionData.completedAt.seconds * 1000).toLocaleString() : "N/A"}
      </Typography>
      <Typography variant="body1">
        <strong>Is Active:</strong> {TableSessionData.isActive ? "Yes" : "No"}
      </Typography>

      <Divider style={{ margin: "1rem 0" }} />

      <Typography variant="h6">Customers:</Typography>
      <List>
        {TableSessionData.customers && TableSessionData.customers.length > 0 ? (
          TableSessionData.customers.map((customer) => (
            <ListItem key={customer.userId}>{customer.name} (User ID: {customer.userId})</ListItem>
          ))
        ) : (
          <Typography>No customers have joined yet.</Typography>
        )}
      </List>

      <Typography variant="h6">Orders:</Typography>
      <List>
        {TableSessionData.orders && TableSessionData.orders.length > 0 ? (
          TableSessionData.orders.map((order, index) => (
            <ListItem key={index}>{order}</ListItem>
          ))
        ) : (
          <Typography>No orders placed yet.</Typography>
        )}
      </List>

      {user && TableSessionData.isActive && (
        <>
          {!TableSessionData.customers?.some((customer) => customer.userId === user.uid) ? (
            <Button
              variant="contained"
              color="primary"
              onClick={handleJoinTableSession}
              disabled={loading}
              style={{ marginTop: "1rem" }}
            >
              {loading ? "Joining..." : "Join Session"}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="secondary"
              onClick={handleLeaveTableSession}
              disabled={loading}
              style={{ marginTop: "1rem" }}
            >
              {loading ? "Leaving..." : "Leave Session"}
            </Button>
          )}
        </>
      )}

      {!user && (
        <Alert severity="info" style={{ marginTop: "1rem" }}>
          Please log in to join a session.
        </Alert>
      )}
    </Container>
  );
};

export default TableSessionPage;