"use client"
import * as React from 'react';
import { Box, Card, CardContent, Typography, Button, Grid, Chip } from '@mui/material';
import { useRouter } from 'next/navigation';
import { styled } from '@mui/system';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import './../globals.css'

export interface Order {
  id: string;
  customerId: string;
  sessionId: string;
  orderItemIds: string[];
  totalPrice: number;
  isPaid: boolean;
  paymentMethod: 'Cash' | 'Card';
  status: 'Received' | 'Preparing' | 'Served' | 'Payment' | 'Done';
  orderRating: number;
  isRated: boolean;
}

const orders: Order[] = [
  {
    id: '1',
    customerId: 'C123',
    sessionId: 'S001',
    orderItemIds: ["28"],
    totalPrice: 45.5,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Received',
    orderRating: 4.5,
    isRated: false,
  },
  {
    id: '2',
    customerId: 'C123',
    sessionId: 'S002',
    orderItemIds: ['35', '50'],
    totalPrice: 30.0,
    isPaid: false,
    paymentMethod: 'Cash',
    status: 'Preparing',
    orderRating: 5,
    isRated: true,
  },
  {
    id: '3',
    customerId: 'C123',
    sessionId: 'S003',
    orderItemIds: ['28', '50'],
    totalPrice: 38.0,
    isPaid: false,
    paymentMethod: 'Cash',
    status: 'Served',
    orderRating: 5,
    isRated: true,
  },
  {
    id: '4',
    customerId: 'C123',
    sessionId: 'S004',
    orderItemIds: ['28', '35', "50"],
    totalPrice: 60.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Payment',
    orderRating: 3,
    isRated: true,
  },
  {
    id: '5',
    customerId: 'C123',
    sessionId: 'S005',
    orderItemIds: ['50'],
    totalPrice: 19.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Done',
    orderRating: 4.8,
    isRated: false,
  },
  {
    id: '6',
    customerId: 'C123',
    sessionId: 'S006',
    orderItemIds: ['28', '50'],
    totalPrice: 19.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Done',
    orderRating: 4.8,
    isRated: true,
  },
];

const PulsingButton = styled(Button)({
  position: 'relative',
  borderWidth: '2px',
  borderColor: 'black',
  borderRadius: '4px',
  background: 'transparent',
  color: 'black',
  overflow: 'hidden',
  backgroundColor: 'gold',
  transition: 'all 0.3s ease',

  // Pulse effect always active
  animation: 'pulse 1.5s infinite',  // Animation applied at all times

  '@keyframes pulse': {
    '0%': {
      borderColor: '#1976d2',
      boxShadow: '0 0 3px 3px rgba(0, 0, 0, 0.2)', // Light shadow on initial state
    },
    '50%': {
      borderColor: '#1976d2',
      boxShadow: '0 0 7px 7px rgba(0, 0, 0, 0.1)', // Expand shadow in pulse
    },
    '100%': {
      borderColor: '#1976d2',
      boxShadow: '0 0 3px 3px rgba(0, 0, 0, 0.2)', // Reset shadow
    },
  },
});



const OrderListPage: React.FC = () => {
  const router = useRouter();
  return (
    <Box sx={{ padding: 2 }}>
      <Typography variant="h4" gutterBottom>
        Order List
      </Typography>
      <Grid container spacing={2}>
        {orders.map((order) => (
          <Grid item xs={12} sm={6} md={4} key={order.id}>
            <Card>
              <CardContent>
                <Box sx={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                    <Typography variant="h6" gutterBottom>
                    Order ID: {order.id}
                    </Typography>
                    <Chip label={order.status} sx={{backgroundColor: getStatusChipColor(order.status), color: 'white'}} variant="outlined" />
                </Box>
                <Box sx={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                    <Box>
                        <Typography variant="body1" gutterBottom>
                        Total Price: ${order.totalPrice.toFixed(2)}
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          <CalendarMonthIcon /> 11/12/2024
                        </Typography>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                    {order.status != 'Done' ? 
                      <Button onClick={() => router.push(`/myorders/${order.id}`)} variant="contained">Track Order</Button> 
                      : 
                      order.isRated ? 
                      <Button onClick={() => router.push(`/myorders/${order.id}`)} variant="contained">Details</Button>  
                      :
                      <Button 
                        onClick={() => router.push(`/myorders/${order.id}`)}  
                        sx={{background: "linear-gradient(-30deg, #FFD700 50%, #FFC107 50%)", fontSize: '14px', color: '#000', boxShadow: '0 5px 10px rgba(0, 0, 0, 0.3)'}} 
                        className='border-button-animation'>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                          Rate Order
                        </Button>
                      }
                    </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

const getStatusChipColor = (status: string) => {
    switch (status) {
      case 'Received':
        return '#05b733';
      case 'Preparing':
        return '#5f47ff';
      case 'Served':
        return '#df9800';
      case 'Payment':
        return '#103ff0';
      case 'Done':
        return '#9e9e9e';
      default:
        return '#9e9e9e';
    }
  };

export default OrderListPage;
