"use client";
import React, { useState } from "react";
import {
    Box,
    Typography,
    Button,
} from "@mui/material";
import { useCart } from "@/contexts/cartContext";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import Success_check from '../../../../public/lotties/success_check.json'
import Error_cross from '../../../../public/lotties/error_cross.json'
import { usePathname, useRouter } from 'next/navigation'


const SuccessOptions = {
    animationData: Success_check,
    loop: false,
    autoplay: true,
};

const ErrorOptions = {
    animationData: Error_cross,
    loop: false,
    autoplay: true,
};

// Define CartItem type
interface CartItem {
    id: number;
    name: string;
    imgSrc: string;
    price: number;
    quantity: number;
}

const OrderResult: React.FC = () => {

    const pathname = usePathname();
    const router = useRouter();
    const { cart, clearCart } = useCart();
      
    const paymentResult = decodeURIComponent(pathname.split("/")[2]);

    const [result, setResult] = useState(paymentResult === 'success' ? true : false)

    if (result && cart.length) {
        clearCart();
    }

    if (result) {
        return (
            <Box sx={{ padding: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography
                    sx={{
                        fontFamily: "Saira, sans-serif",
                        color: "black",
                        textAlign: "center",
                    }}
                    variant="h6"
                >
                    Order #13
                </Typography>
                <Typography
                    sx={{
                        fontFamily: "Saira, sans-serif",
                        color: "black",
                        textAlign: "center",
                    }}
                    variant="h6"
                >
                    Has been successfully received!
                </Typography>
                <Lottie
                    animationData={SuccessOptions.animationData}
                    loop={SuccessOptions.loop}
                    autoplay={SuccessOptions.autoplay}
                    style={{ width: 350, height: 350 }}
                />
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{backgroundColor: '#462B9C'}}
                    onClick={() => router.push('/myorders')}
                >
                    Real-time order tracking
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{ backgroundColor: '#462B9C', marginTop: 2 }}
                    onClick={() => setResult(!result)}
                >
                    Change Result
                </Button>
            </Box>
        )
    } else {
        return (
            <Box sx={{ padding: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography
                    sx={{
                        fontFamily: "Saira, sans-serif",
                        color: "black",
                        textAlign: "center",
                    }}
                    variant="h6"
                >
                    We are sorry
                </Typography>
                <Typography
                    sx={{
                        fontFamily: "Saira, sans-serif",
                        color: "black",
                        textAlign: "center",
                    }}
                    variant="h6"
                >
                    Sorry we can't process your order at the moment 😢
                </Typography>
                <Typography
                    sx={{
                        fontFamily: "Saira, sans-serif",
                        color: "black",
                        textAlign: "center",
                    }}
                    variant="h6"
                >
                    our waitperson will be with you shortly!
                </Typography>
                <Lottie
                    animationData={ErrorOptions.animationData}
                    loop={ErrorOptions.loop}
                    autoplay={ErrorOptions.autoplay}
                    style={{ width: 350, height: 350 }}
                />
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{ backgroundColor: '#462B9C' }}
                    onClick={() => router.push('/home')}
                >
                    Back to Home
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{ backgroundColor: '#462B9C', marginTop: 2 }}
                    onClick={() => setResult(!result)}
                >
                    Change Result
                </Button>
            </Box>
        )
    }
};

export default OrderResult;
