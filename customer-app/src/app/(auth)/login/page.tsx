"use client";
import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import LoginForm from "@/components/forms/LoginForm";
import { Box, Button, Link as MuiLink, Typography } from "@mui/material";
import Link from "next/link";

const LoginPage: React.FC = () => {
  return (
    <>
      <NavBar type="back" />

      {/* Wrap LoginForm with Box for margin control */}
      <Box mt={12}>
        <LoginForm />

        {/* Forgot Password Link */}
        <Box mt={1} textAlign="center">
          <MuiLink
            href="/(auth)/forgot-password"
            variant="body2"
            color="#5E2DBF"
            underline="none"
          >
            Forgot Password?
          </MuiLink>
        </Box>
      </Box>

      {/* Promotional Message Section */}
      <Box
        textAlign="center"
        marginTop={6}
        mx="auto"
        maxWidth="600px"
        width="90%"
      >
        <Typography variant="h6" sx={{ fontWeight: "bold", fontSize: "24px" }}>
          Order <span style={{ color: "#5E2DBF" }}>whenever</span> you want,
          <br />
          <span style={{ color: "#5E2DBF" }}>wherever</span> you want
        </Typography>
        <Typography sx={{ marginTop: 4 }}>
          Get exclusive deals, faster checkouts, and enjoy personalized meal
          recommendations.
        </Typography>
      </Box>

      {/* Sign Up Button */}
      <Box textAlign="center" mb={16} mt={4}>
        <Link href="/signup" passHref>
          <Button
            sx={{
              backgroundColor: "#5E2DBF",
              color: "white",
              padding: "1rem",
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
            Sign up
          </Button>
        </Link>
      </Box>

      <Footer />
    </>
  );
};

export default LoginPage;
