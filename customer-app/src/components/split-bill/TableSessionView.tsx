'use client';
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { TableSessionData } from "@/types/common";
import { OrderView } from "@/components/split-bill/OrderView";
import { Card, CardContent, Typography, CircularProgress, Grid, Button, Box } from "@mui/material";
import { useRouter } from "next/navigation";

interface TableSessionViewProps {
  tableSessionId: string;
}

export const TableSessionView: React.FC<TableSessionViewProps> = ({ tableSessionId }) => {
  const router = useRouter();
  const [tableSession, setTableSession] = useState<TableSessionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tableSessionRef = doc(db, "tableSessions", tableSessionId);

    const unsubscribeTableSession = onSnapshot(tableSessionRef, (snapshot) => {
      if (snapshot.exists()) {
        const tableSessionData = { id: snapshot.id, ...snapshot.data() } as TableSessionData;
        setTableSession(tableSessionData);
      }
      setLoading(false);
    });

    return () => unsubscribeTableSession();
  }, [tableSessionId]);

  if (loading) {
    return (
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        style={{ height: '100vh' }}
      >
        <CircularProgress />
      </Grid>
    );
  }

  return (
    tableSession ? (
      <Grid container spacing={3} sx={{ p: 2 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Session for Restaurant: {tableSession.restaurantName}
              </Typography>
              <Typography variant="h6" color="textSecondary">
                Table: {tableSession.tableName}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Orders:
          </Typography>
          {tableSession.orders.length > 0 ? (
            tableSession.orders.map((orderId) => (
              <OrderView
                key={orderId}
                restaurantId={tableSession.restaurantId}
                orderId={orderId}
              />
            ))
          ) : (
            <Typography variant="body1" color="textSecondary">
              No orders found.
            </Typography>
          )}
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              mt: 2 // Adds spacing from elements above
            }}
          >
            <Button
            variant="contained"
            color="primary"
            sx={{
              padding: '12px',
              mt: '15px',
              fontSize: '18px',
              fontWeight: 'bold',
            }}
            onClick={()=> router.replace(`/table-sessions/${tableSessionId}/split-bill/pay`)}
          >
            Continue
          </Button>
          </Box>
          
        </Grid>
      </Grid>
      
    ) : (
      <Typography variant="h6" color="textSecondary">
        Unable to load session data.
      </Typography>
    )
  );
};
