"use client";
import { use, useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { createTableSession } from "@/app/table-sessions/utils";
import { db } from "@/app/firebase/config";
import { QRCodeSVG } from 'qrcode.react';
import { Box, Typography, Button, Paper, CircularProgress } from '@mui/material';
import { useRouter } from "next/navigation";

interface TableData {
  id: string;
  name: string;
  number: number;
  restaurantId: string;
  restaurantName: string;
  currentTableSessionId?: string;
}

const QRCodePage = ({ params }: { params: Promise<{ tableId: string }> }) => {
  const router = useRouter();
  const { tableId } = use(params);
  const [qrCodeURL, setQRCodeURL] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [hasActiveSession, setHasActiveSession] = useState<boolean>(false);
  const [tableData, setTableData] = useState<TableData | null>(null);

  useEffect(() => {
    const tableRef = doc(db, "tables", tableId);

    // Listen for real-time updates
    const unsubscribe = onSnapshot(tableRef, (snapshot) => {
      if (snapshot.exists()) {
        const tableData = { id: snapshot.id, ...snapshot.data() } as TableData;
        setTableData(tableData);

        if (tableData.currentTableSessionId) {
          setHasActiveSession(true);
          const sessionURL = `http://localhost:3000/table-sessions/${tableData.currentTableSessionId}`;
          setQRCodeURL(sessionURL);
        } else {
          setHasActiveSession(false);
          setQRCodeURL('');
        }
      } else {
        console.error("Table not found");
      }
      setLoading(false);
    });

    // Cleanup the listener on unmount
    return () => unsubscribe();
  }, [tableId]);

  const handleCreateTableSession = async () => {
    if (tableData) {
      try {
        const sessionId = await createTableSession(tableData);
        const tableRef = doc(db, "tables", tableId);
        await updateDoc(tableRef, { currentTableSessionId: sessionId });
      } catch (error) {
        console.error("Error creating table session:", error);
      }
    }
  };

  const handleTableSessionComplete = async () => {
    if (tableData?.currentTableSessionId) {
      try {
        const sesRef = doc(db, "tableSessions", tableData.currentTableSessionId);
        await updateDoc(sesRef, { currentTableSessionId: null });
        const tableRef = doc(db, "tables", tableId);
        await updateDoc(tableRef, { currentTableSessionId: null });
      } catch (error) {
        console.error("Error completing table session:", error);
      }
    }
  };

  const handleJoinTableSession = () => {
    if (qrCodeURL) {
      router.push(qrCodeURL);
    }
  };

  if (loading) {
    return <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
        >
          <CircularProgress />
        </Box>;
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      sx={{ padding: 4 }}
    >
      <Paper sx={{ padding: 3, textAlign: 'center', boxShadow: 3 }}>
        <Typography variant="h4" sx={{ marginBottom: 2 }}>
          Table QR Code
        </Typography>

        {hasActiveSession ? (
          <>
            <QRCodeSVG value={qrCodeURL} fgColor="#462B9C" size={256} />
            <Box mt={2}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleJoinTableSession}
                sx={{ marginTop: 2 }}
              >
                Join Session
              </Button>
            </Box>
            <Box mt={2}>
              <Button
                variant="contained"
                color="secondary"
                onClick={handleTableSessionComplete}
                sx={{ marginTop: 2 }}
              >
                Complete 
              </Button>
            </Box>
          </>
        ) : (
          <>
            <Typography variant="body1" color="textSecondary" sx={{ marginBottom: 2 }}>
              No active session
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={handleCreateTableSession}
              sx={{ marginTop: 2 }}
            >
              Create Session
            </Button>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default QRCodePage;
