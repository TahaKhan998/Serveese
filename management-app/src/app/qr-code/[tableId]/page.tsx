'use client';
import { use, useEffect, useState } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { createTableSession } from '@/hooks/session/useCreateTableSession';
import { db } from '@/app/firebase/config';
import { QRCode } from 'react-qrcode-logo';
import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { Table } from '@/types/common';

const QRCodePage = ({ params }: { params: Promise<{ tableId: string }> }) => {
  const router = useRouter();
  const { tableId } = use(params);
  const [qrCodeURL, setQRCodeURL] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [hasActiveSession, setHasActiveSession] = useState<boolean>(false);
  const [tableData, setTableData] = useState<Table | null>(null);

  useEffect(() => {
    const tableRef = doc(db, 'tables', tableId);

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
        console.error('Table not found');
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
        const tableRef = doc(db, 'tables', tableId);
        await updateDoc(tableRef, { currentTableSessionId: sessionId });
      } catch (error) {
        console.error('Error creating table session:', error);
      }
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
  display="flex"
  flexDirection="column"
  alignItems="center"
  justifyContent="center"
  sx={{ padding: 4, minHeight: 'calc(100vh - 64px)' }} // Adjust for app bar height
>
  <Paper 
    sx={{ 
      padding: 4, 
      textAlign: 'center', 
      boxShadow: 3,
      borderRadius: 2,
      width: '100%',
      maxWidth: 600
    }}
  >
    <Typography
      variant="h4"
      sx={{ 
        marginBottom: 3,
        fontWeight: 600,
        color: 'primary.main'
      }}
    >
      {tableData?.name}
    </Typography>
    
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        minHeight: 500,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
        p: 3,
        backgroundColor: 'background.paper',
        borderRadius: 1
      }}
    >
      {hasActiveSession ? (
        <QRCode
          value={qrCodeURL}
          fgColor="#462B9C"
          size={400}
          logoImage={'/logo-purple-transparent.png'}
          logoPaddingStyle="circle"
          logoPadding={3}
          qrStyle="dots"
          eyeRadius={50}
        />
      ) : (
        <>
          <Box sx={{ textAlign: 'center' }}>
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              No active session
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Start a new session to generate QR code
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreateTableSession}
            sx={{ 
              mt: 3,
              px: 4,
              py: 1.5,
              borderRadius: 2,
              fontSize: '1rem',
              textTransform: 'none',
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4
              }
            }}
            size="large"
          >
            Start Session
          </Button>
        </>
      )}
    </Box>
  </Paper>
</Box>
  );
};

export default QRCodePage;
