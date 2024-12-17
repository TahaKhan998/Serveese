"use client";

import { use, useEffect, useState } from "react";
import { db } from "@/app/firebase/config";
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { CircularProgress, Container, Typography, Button, List, ListItem, Divider, Alert } from "@mui/material";


interface Customer {
    userId: string;
    email: string;
  }


interface SessionData {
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

const SessionPage = ({ params }: { params: Promise<{ sessionId: string }> }) => {
  const { user } = useAuth();
  const { sessionId } = use(params);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [joining, setJoining] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const sessionRef = doc(db, "tableSessions", sessionId);

    const unsubscribe = onSnapshot(
      sessionRef,
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const sessionData = { id: docSnapshot.id, ...docSnapshot.data() } as SessionData;
          setSessionData(sessionData);
        } else {
          setError("Session not found");
        }
      },
      (err) => {
        console.error("Error fetching session data:", err);
        setError("Failed to fetch session data.");
      }
    );

    return () => unsubscribe();
  }, [sessionId]);

  const handleJoinSession = async () => {
    if (!user || !sessionId) return;

    setJoining(true);

    try {
      const sessionRef = doc(db, "tableSessions", sessionId);
      const customerData = { userId: user.uid, email: user.email || "" };
      await updateDoc(sessionRef, {
        customers: arrayUnion(customerData),
      });
    } catch (error) {
      console.error("Error joining session:", error);
      setError("Error joining session. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveSession = async () => {
    if (!user || !sessionId) return;

    setLoading(true);

    try {
      const sessionRef = doc(db, "tableSessions", sessionId);
      const customerData = { userId: user.uid, email: user.email || "" };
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
  if (!sessionData) return <Container
  maxWidth="md"
  sx={{
      marginTop: "2rem",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
  }}
><CircularProgress /></Container>;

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
        Session for {sessionData.tableName}
      </Typography>
      <Typography variant="body1">
        <strong>Restaurant Name:</strong> {sessionData.restaurantName}
      </Typography>
      <Typography variant="body1">
        <strong>Table Number:</strong> {sessionData.tableNumber}
      </Typography>
      <Typography variant="body1">
        <strong>Started At:</strong> {sessionData.startedAt ? new Date(sessionData.startedAt.seconds * 1000).toLocaleString() : "N/A"}
      </Typography>
      <Typography variant="body1">
        <strong>Completed At:</strong> {sessionData.completedAt ? new Date(sessionData.completedAt.seconds * 1000).toLocaleString() : "N/A"}
      </Typography>
      <Typography variant="body1">
        <strong>Is Active:</strong> {sessionData.isActive ? "Yes" : "No"}
      </Typography>

      <Divider style={{ margin: "1rem 0" }} />

      <Typography variant="h6">Customers:</Typography>
      <List>
        {sessionData.customers && sessionData.customers.length > 0 ? (
          sessionData.customers.map((customer) => (
            <ListItem key={customer.userId}>{customer.email} (User ID: {customer.userId})</ListItem>
          ))
        ) : (
          <Typography>No customers have joined yet.</Typography>
        )}
      </List>

      <Typography variant="h6">Orders:</Typography>
      <List>
        {sessionData.orders && sessionData.orders.length > 0 ? (
          sessionData.orders.map((order, index) => (
            <ListItem key={index}>{order}</ListItem>
          ))
        ) : (
          <Typography>No orders placed yet.</Typography>
        )}
      </List>

      {user && sessionData.isActive && (
        <>
          {!sessionData.customers?.some((customer) => customer.userId === user.uid) ? (
            <Button
              variant="contained"
              color="primary"
              onClick={handleJoinSession}
              disabled={loading}
              style={{ marginTop: "1rem" }}
            >
              {loading ? "Joining..." : "Join Session"}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="secondary"
              onClick={handleLeaveSession}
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

export default SessionPage;