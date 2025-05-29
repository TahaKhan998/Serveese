// components/ItemRating.tsx
import React from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import useAverageItemRating from '@/hooks/menuitem/useRating'; // Adjust the path as needed

interface ItemRatingProps {
  itemId: string;
  location: string;
}

const ItemRating: React.FC<ItemRatingProps> = ({ location, itemId }) => {
  const { averageRating, reviewCount } = useAverageItemRating(itemId);

  if(averageRating !== null && reviewCount > 0) {
    if(location === 'home') {
    return (
        <Box
            sx={{
                position: 'absolute',
                bottom: '10px',
                right: '10px',
                backgroundColor: "white",
                color: '#462B9C',
                borderRadius: '20%',
                padding: '8px',
                cursor: 'pointer',
               }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                    {averageRating.toFixed(1)}
                </Typography>
                <Typography component="span" sx={{ fontSize: '1rem', color: '#EEA734', lineHeight: 1 }}>
                    ★
                </Typography>
            </Box>
        </Box>
    );}else if(location === 'menu') {
        return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.0, 
        padding: '0.2rem', backgroundColor: '#462B9C', color: "white", borderRadius: '12px' }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}>
                    {averageRating.toFixed(1)}
                </Typography>
                <Typography component="span" sx={{ fontSize: '1rem', color: '#EEA734', lineHeight: 0 }}>
                    ★
                </Typography>
            </Box>)
    }
}
};

export default ItemRating;