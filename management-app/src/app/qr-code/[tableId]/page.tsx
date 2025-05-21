"use client";
import { use, useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { createTableSession } from "@/hooks/session/useCreateTableSession";
import { db } from "@/app/firebase/config";
import { QRCode } from 'react-qrcode-logo';
import { Box, Typography, Button, Paper, CircularProgress } from '@mui/material';
import { useRouter } from "next/navigation";
import { Table } from '@/types/common';

const QRCodePage = ({ params }: { params: Promise<{ tableId: string }> }) => {
  const router = useRouter();
  const { tableId } = use(params);
  const [qrCodeURL, setQRCodeURL] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [hasActiveSession, setHasActiveSession] = useState<boolean>(false);
  const [tableData, setTableData] = useState<Table | null>(null);

  useEffect(() => {
    const tableRef = doc(db, "tables", tableId);

    // Listen for real-time updates
    const unsubscribe = onSnapshot(tableRef, (snapshot) => {
      if (snapshot.exists()) {
        const tableData = { id: snapshot.id, ...snapshot.data() } as Table;
        setTableData(tableData);

        if (tableData.currentTableSessionId) {
          setHasActiveSession(true);
          const sessionURL = `${process.env.NEXT_PUBLIC_CUSTOMER_APP_URL}/table-sessions/${tableData.currentTableSessionId}`;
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
          Table {tableData?.number} QR Code
        </Typography>

        {hasActiveSession ? (
          <>
          <Box sx={{ position: 'relative', width: 300, height: 300 }}>
            <QRCode 
              value={qrCodeURL} 
              fgColor="#462B9C" 
              size={300}
              logoImage={'/logo-purple-transparent.png'}
              logoPaddingStyle='circle'
              logoPadding={5}
              qrStyle='dots'
              eyeRadius={50}
            />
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
