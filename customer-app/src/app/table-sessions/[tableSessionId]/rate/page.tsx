'use client';
import React, { use, useState } from 'react';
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
import { useAuth } from '@/contexts/AuthContext';

const SessionReview = ({
    params,
}: {
    params: Promise<{ tableSessionId: string }>;
}) => {
    const { tableSessionId } = use(params);
    const { user } = useAuth();
    const router = useRouter();
    const [rating, setRating] = useState<number | null>(0);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating && (rating < 1 || rating > 5))
            return alert('Rating must be between 1 and 5');

        setSubmitting(true);
        try {
            const reviewRef = collection(
                db,
                'tableSessions',
                tableSessionId,
                'reviews'
            );
            await addDoc(reviewRef, {
                rating,
                feedback,
                createdAt: Timestamp.now(),
                userId: user?.uid || null,
                displayName: user?.displayName || 'Anonymous',
            });
            setSuccess(true);
            setRating(0);
            setFeedback('');

            // Redirect
            setTimeout(() => {
                router.push('/');
            }, 2000);
        } catch (error) {
            console.error('Error submitting review:', error);
            setError(
                'Something went wrong while submitting your review. Please try again.'
            );
        }
        setSubmitting(false);
    };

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
            <Typography
                variant="h5"
                gutterBottom
            >
                Leave a review
            </Typography>

            <form onSubmit={handleSubmit}>
                <Box sx={{ textAlign: 'center', my: 2 }}>
                    <Rating
                        name="session-rating"
                        value={rating}
                        onChange={(_, newValue) => setRating(newValue)}
                        precision={1}
                        sx={{
                            fontSize: 60,
                        }}
                    />
                </Box>

                <TextField
                    label="Feedback"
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
                    disabled={submitting}
                >
                    {submitting ? (
                        <CircularProgress
                            size={24}
                            color="inherit"
                        />
                    ) : (
                        'Submit Review'
                    )}
                </Button>

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mt: 2 }}
                    >
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert
                        severity="success"
                        sx={{ mt: 2 }}
                    >
                        Thank you! Your review was submitted successfully.
                    </Alert>
                )}
            </form>
        </Box>
    );
};

export default SessionReview;
