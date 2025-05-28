'use client';
import React, { useState } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Rating,
    CircularProgress,
    Alert,
} from '@mui/material';
import { db } from '@/app/firebase/config';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTableSession } from '@/contexts/TableSessionContext';

const TableRating = () => {
    const params = useParams();
    const itemId = params?.itemId as string;
    const { restaurantId } = useTableSession();
    const { user } = useAuth();
    const router = useRouter();
    const [rating, setRating] = useState<number | null>(0);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rating || rating < 1 || rating > 5) {
            setError('Please select a rating between 1 and 5');
            return;
        }

        setSubmitting(true);
        setError(null);
        
        try {
            const reviewRef = collection(
                db,
                'itemReviews',
            );
            
            await addDoc(reviewRef, {
                rating,
                feedback,
                menuItemId: itemId,
                createdAt: Timestamp.now(),
                userId: user?.uid || null,
                displayName: user?.displayName || 'Anonymous',
            });
            
            setSuccess(true);
            setRating(0);
            setFeedback('');

            setTimeout(() => {
                router.push('/');
            }, 2000);
        } catch (error) {
            console.error('Error submitting review:', error);
            setError(
                'Something went wrong while submitting your review. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (!itemId || !restaurantId) {
        return (
            <Box sx={{ textAlign: 'center', mt: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 500,
                mx: 'auto',
                mt: 4,
                p: 3,
                border: '1px solid #e0e0e0',
                borderRadius: 2,
                boxShadow: 2,
                textAlign: 'center',
            }}
        >
            <Typography variant="h5" gutterBottom>
                Rate Item
            </Typography>

            <form onSubmit={handleSubmit}>
                <Box sx={{ textAlign: 'center', my: 2 }}>
                    <Rating
                        name="item-rating"
                        value={rating}
                        onChange={(_, newValue) => setRating(newValue)}
                        precision={1}
                        sx={{
                            fontSize: 60,
                        }}
                    />
                </Box>

                <TextField
                    label="Additional Feedback (Optional)"
                    multiline
                    fullWidth
                    rows={4}
                    variant="outlined"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    sx={{ mb: 2 }}
                />

                <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{
                        backgroundColor: '#5E2DBF',
                        '&:hover': {
                            backgroundColor: '#4e24a0',
                        },
                    }}
                    disabled={submitting || success}
                >
                    {submitting ? (
                        <CircularProgress
                            size={24}
                            color="inherit"
                        />
                    ) : (
                        'Submit Rating'
                    )}
                </Button>

                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                        Thank you! Your rating was submitted successfully.
                    </Alert>
                )}
            </form>
        </Box>
    );
};

export default TableRating;