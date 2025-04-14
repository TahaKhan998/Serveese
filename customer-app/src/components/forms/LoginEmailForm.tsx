"use client";

import React, { useState, ChangeEvent, FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/app/firebase/config";

interface FormData {
  email: string;
  password: string;
}

const LoginEmailForm: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);
  const [isPending, startTransition] = useTransition();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    const { email, password } = formData;

    if (!email || !password) {
      setError("Please fill out all fields");
      return;
    }

    startTransition(async () => {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        setError("");
        setSuccess(true);
        router.replace("/");
      } catch (err: any) {
        setError(err.message || "Login failed");
        setSuccess(false);
      }
    });
  };

  const isDisabled = isPending || !formData.email || !formData.password;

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
        <Box sx={{backgroundColor: 'red', color:'white', borderRadius: 5, padding: 1}}>
          <Typography component="h1" variant="h5">
            Login with Demo Account
          </Typography>
          <Typography component="h6" variant="h6">
            Email: amir@customer.com
          </Typography>
          <Typography component="h6" variant="h6">
            Password: mypassword78
          </Typography>
        </Box>
        <Box component="form" onSubmit={handleSubmit} mt={2} width="100%">
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Login successful!
            </Alert>
          )}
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
          <Box sx={{ position: "relative", width: "100%", mt: 2 }}>
            <Button
              type="submit"
              fullWidth
              sx={{
                backgroundColor: isDisabled ? "grey" : "#5E2DBF", 
                color: "white",
                padding: "1rem",
                borderRadius: "4px",
                fontWeight: "bold",
                fontSize: "24px",
                textTransform: "none",
                "&:hover": {
                  backgroundColor: isDisabled ? "grey" : "#4a1fa3", 
                },
                cursor: isDisabled ? "not-allowed" : "pointer",
              }}
              disabled={isDisabled}
            >
              {isPending ? "Logging in..." : "Login"}
            </Button>
          </Box>
        </Box>
        {isPending && <CircularProgress sx={{ mt: "5px" }} />}
      </Box>
    </Container>
  );
};

export default LoginEmailForm;
