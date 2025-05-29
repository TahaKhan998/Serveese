// components/ItemRating.tsx
import React from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import useAverageItemRating from '@/hooks/menuitem/useRating'; // Adjust the path as needed

interface ItemRatingProps {
  itemId: string;
}

const ItemRating: React.FC<ItemRatingProps> = ({ itemId }) => {
  const { averageRating, reviewCount } = useAverageItemRating(itemId);

  if(averageRating !== null && reviewCount > 0) {
    return (
        <Box
            sx={{
                position: 'absolute',
                bottom: '10px',
                right: '10px',
                backgroundColor: 'white',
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
    );
}
};

export default ItemRating;