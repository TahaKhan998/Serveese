"use client";

import React, { useState, ChangeEvent, FormEvent, useTransition } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/app/firebase/config';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';

interface FormData {
  email: string;
  password: string;
}

const SignUpEmailForm: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({ email: '', password: '' });
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const [isPending, startTransition] = useTransition(); // Added useTransition for managing transitions

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSignUp = (e: FormEvent): void => {
    e.preventDefault();
    const { email, password } = formData;

    if (!email || !password) {
      setError('Please fill out all fields');
      return;
    }

    startTransition(async () => {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
        setError('');
        setSuccess(true);
        setFormData({ email: '', password: '' }); 
      } catch (err: any) {
        setError(err.message || 'Signup failed');
        setSuccess(false);
      }
    });
  };

  return (
    <Container maxWidth="sm">
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        p={2}
        width="100%"
        maxWidth="400px"
        mx="auto"
      >
        <Typography component="h1" variant="h5">
          Sign Up
        </Typography>
        <Box component="form" onSubmit={handleSignUp} mt={3} width="100%">
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>Signup successful!</Alert>}
          <TextField
            fullWidth
            required
            label="Email"
            name="email"
            type="email"
            margin="normal"
            value={formData.email}
            onChange={handleInputChange}
          />
          <TextField
            fullWidth
            required
            label="Password"
            name="password"
            type="password"
            margin="normal"
            value={formData.password}
            onChange={handleInputChange}
          />
          <Box sx={{ position: 'relative', width: '100%', mt: 2}}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isPending}
            >
              {isPending ? 'Signing Up...' : 'Sign Up'}
            </Button>                    
          </Box>        
        </Box>
        {isPending && <CircularProgress sx={{ mt: '5px' }}/>}  
      </Box>
    </Container>
  );
};

export default SignUpEmailForm;
