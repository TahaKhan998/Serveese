import React from "react";
import { Box, Container } from '@mui/material';
import LoginForm  from "@/components/forms/LoginForm"

const Login: React.FC = () => {
  return (
    <Container maxWidth="xs">
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh">
        <LoginForm />
      </Box>
    </Container>
  );
};

export default Login;
