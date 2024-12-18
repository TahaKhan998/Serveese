"use client";
import * as React from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepContent from '@mui/material/StepContent';
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import walking_order from '../../../../public/lotties/walking_order.json';
import preparing from '../../../../public/lotties/preparing.json';
import receivedorder from '../../../../public/lotties/receivedorder.json';
import payment from '../../../../public/lotties/payment.json';
import { usePathname } from 'next/navigation';
import { Button, IconButton, List, ListItem, ListItemText, Box as MUIBox } from '@mui/material';
import RatingComponent from '@/components/rating';
import './../../globals.css'

// Order and Item Interfaces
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

export interface OrderItem {
  id: string;
  name: string;
  imgSrc: string;
  price: number;
  calories: number;
  quantity: number;
}

// Example static list of order items
const orderItems: OrderItem[] = [
  { id: "28", name: 'Margherita Pizza', imgSrc: 'https://images.unsplash.com/photo-1600028068383-ea11a7a101f3?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 12.99, calories: 350, quantity: 2 },
  { id: "35", name: 'Alfredo Pasta', imgSrc: 'https://images.unsplash.com/photo-1662197480393-2a82030b7b83?q=80&w=2576&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 12.49, calories: 380, quantity: 1 },
  { id: "50", name: 'Corona 33CL', imgSrc: 'https://images.unsplash.com/photo-1600213903598-25be92abde40?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', price: 4.79, calories: 160, quantity: 3 }
];

// Orders data (can be fetched from an API)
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

const steps = [
  { label: 'Received', description: `Your order has been received and is being processed.` },
  { label: 'Preparing', description: 'Your order is being prepared by the kitchen.' },
  { label: 'Served', description: `Your order has been served. Enjoy your meal!` },
  { label: 'Payment', description: `Please proceed with payment to complete the order.` },
  { label: 'Done', description: `We hope you enjoyed your meal. Please rate your order! 😊` },
];

const getAnimationOptions = (status: number) => {
  switch (status) {
    case 0: return <Lottie animationData={receivedorder} loop autoplay style={{ width: 350, height: 250 }} />;
    case 1: return <Lottie animationData={walking_order} loop autoplay style={{ width: 350, height: 250 }} />;
    case 2: return <Lottie animationData={preparing} loop autoplay style={{ width: 350, height: 250 }} />;
    case 3: return <Lottie animationData={payment} loop autoplay style={{ width: 350, height: 250 }} />;
    default: return <Lottie animationData={walking_order} loop autoplay style={{ width: 350, height: 350 }} />;
  }
};

const getStepIndexForStatus = (status: string): number => {
  switch (status) {
    case "Received": return 0;
    case "Preparing": return 1;
    case "Served": return 2;
    case "Payment": return 3;
    case "Done": return 4;
    default: return 0;
  }
};

export default function FoodOrderStepper() {
  const pathname = usePathname();
  const orderid = decodeURIComponent(pathname.split("/")[2]);
  const order = orders.find(item => item.id === orderid);
  const initialStep = order ? getStepIndexForStatus(order.status) : 0;
  const [activeStep, setActiveStep] = React.useState(initialStep);
  const [rating, setRating] = React.useState<number>(-1);

  const handleRatingChange = (event: React.ChangeEvent<{}>, newValue: number | null ) => {
    setRating(newValue ?? -1);
    //rating push to firebase from here
  };

  const orderDetails = order ? order.orderItemIds.map(id => orderItems.find(item => item.id === id)) : [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 2, marginLeft: 4, marginRight: 4 }}>
      <Box sx={{ maxWidth: 400, marginBottom: 1 }}>
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel>{step.label}</StepLabel>
              <StepContent>
              {activeStep >= 4 && order?.isRated ? (
                <Typography sx={{marginTop: 4}}>Thanks for rating the order! 👋</Typography>
              ):
              <Typography sx={{marginTop: 4}}>{step.description}</Typography>}
              </StepContent>
            </Step>
          ))}
        </Stepper>
        
      </Box>
      <Box>
        {activeStep === 3 && (
          <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 1, marginBottom: 1}}>
            <Button sx={{background: "linear-gradient(-30deg, #3d0b0b 50%, #2b0808 50%)", padding: '10px 20px', fontSize: '20px', color: '#fff', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)'}} className='border-button-animation'>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              Proceed to checkout
            </Button>
          </Box>
        )}
        {activeStep < 4 || order?.isRated ? getAnimationOptions(activeStep) : (
          <RatingComponent
            value={rating}
            onChange={handleRatingChange}
          />
        )}
      </Box>

        <Box sx={{ marginTop: 2, width: '100%' }}>
          <Typography variant="h4" gutterBottom sx={{borderBottomWidth: '1px', borderBottomColor: '#ddd'}}>
            Order Details
          </Typography>
          <List>
                {orderDetails.map(item => item && (
                    <ListItem
                    key={item.id}
                    sx={{
                        backgroundColor: "white",
                        borderRadius: 2,
                        boxShadow: 1,
                        marginBottom: 2,
                        padding: 2,
                        display: "flex",
                        alignItems: "center",
                        position: "relative",
                    }}
                    >
                    {/* Cart Item Image */}
                    <Box sx={{ marginRight: 2 }}>
                        <img
                        src={item.imgSrc}
                        alt={item.name}
                        style={{
                            width: 60,
                            height: 60,
                            borderRadius: 5,
                            objectFit: "cover",
                        }}
                        />
                    </Box>
        
                    {/* Cart Item Details */}
                    <Box sx={{ flex: 1 }}>
                        <ListItemText
                        primary={item.name}
                        secondary={`$${item.price.toFixed(2)} x ${item.quantity}`}
                        />
                    </Box>
                    </ListItem>
                ))}
          </List>
        </Box>
    </Box>
  );
}
