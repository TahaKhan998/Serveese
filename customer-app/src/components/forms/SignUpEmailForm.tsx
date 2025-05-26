"use client";

import React, { useState, ChangeEvent, FormEvent, useTransition } from 'react';
import { createUserWithEmailAndPassword, updateProfile  } from 'firebase/auth';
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
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface FormData {
  email: string;
  displayName: string;
  password: string;
}

const SignUpEmailForm: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({ email: '', displayName: '', password: '' });
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const router = useRouter();
  const [isPending, startTransition] = useTransition(); 

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSignUp = (e: FormEvent): void => {
    e.preventDefault();
    const { email, displayName, password } = formData;

    if (!email || !displayName || !password) {
      setError('Please fill out all fields');
      return;
    }

    startTransition(async () => {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const randomNumber = Math.floor(Math.random() * 10);
        await updateProfile(user, {
          displayName,
          photoURL: `Avatar (${randomNumber})`,
        });

        setError('');
        setSuccess(true);
        setFormData({ email: '', displayName: '', password: '' }); 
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
        <Box sx={{display: 'flex', gap: 1, justifyContent: 'center', alignItems: 'center', width: '100%', flexDirection: 'row'}}>
          <Typography component="h1" variant="h5">
            Join 
          </Typography>
          <Typography component="h1" variant="h5" sx={{color: '#462DBF', fontWeight: 'bold'}}>
          SERVEESE 
          </Typography>
          <Typography component="h1" variant="h5">
            Family 😊
          </Typography>
        </Box>
        <Box sx={{backgroundColor: 'red', marginTop: 2, color:'white', textAlign:'center', borderRadius: 5, padding: 1}}>
                  <Typography component="h1" variant="h6">
                    For demo use this credentials as it has data available in it:
                  </Typography>
                  <Typography component="h6" variant="h6">
                    Email: amir@customer.com
                  </Typography>
                  <Typography component="h6" variant="h6">
                    Password: mypassword78
                  </Typography>
                </Box>
        <Box component="form" onSubmit={handleSignUp} mt={3} width="100%">
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>Signup successful!</Alert>}
          <TextField
            fullWidth
            required
            label="Name"
            name="displayName"
            type="text"
            margin="normal"
            value={formData.displayName}
            onChange={handleInputChange}
          />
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
            <Box sx={{ position: 'relative', justifyContent: 'center', alignItems: 'center', display: 'flex', flexDirection: 'column', width: '100%', mt: 2 }}>
            <Button
                fullWidth
                type="submit"
                disabled={isPending}
                sx={{
                  backgroundColor: "#5E2DBF",
                  color: "white",
                  padding: "0.3rem",
                  borderRadius: "4px",
                  width: "90%",
                  maxWidth: "400px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: "24px",
                  textTransform: "none",
                  "&:hover": {
                    backgroundColor: "#4a1fa3",
                  },
                }}
                
              >
                {isPending ? 'Signing Up...' : 'Sign Up'}
              </Button> 
            <Button
                fullWidth
                sx={{
                  backgroundColor: "#5E2DBF",
                  color: "white",
                  marginTop: 4,
                  padding: "0.3rem",
                  borderRadius: "4px",
                  width: "90%",
                  maxWidth: "400px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: "24px",
                  textTransform: "none",
                  "&:hover": {
                    backgroundColor: "#4a1fa3",
                  },
                }}
                onClick={() => router.push('/login')}
              >
                Login Instead
              </Button>                   
          </Box>        
        </Box>
        {isPending && <CircularProgress sx={{ mt: '5px' }}/>}  
      </Box>
    </Container>
  );
};

export default SignUpEmailForm;



