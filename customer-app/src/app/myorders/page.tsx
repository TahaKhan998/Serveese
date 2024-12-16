"use client"
import * as React from 'react';
import { Box, Card, CardContent, Typography, Button, Grid, Chip } from '@mui/material';
import { useRouter } from 'next/navigation';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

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
    orderItemIds: ['Item1', 'Item2'],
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
    orderItemIds: ['Item3', 'Item4'],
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
    orderItemIds: ['Item3', 'Item4'],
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
    orderItemIds: ['Item5', 'Item6'],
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
    orderItemIds: ['Item5', 'Item6'],
    totalPrice: 19.0,
    isPaid: true,
    paymentMethod: 'Card',
    status: 'Done',
    orderRating: 4.8,
    isRated: true,
  },
];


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
                    {order.status != 'Done' ? <Button onClick={() => router.push(`/myorders/${order.id}`)} variant="contained">Track Order</Button> : <Button onClick={() => router.push(`/myorders/${order.id}`)} variant="contained">Details</Button>}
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
