import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import LoginForm from "@/components/forms/LoginForm";
import { Box, Typography, Button, TextField } from "@mui/material";
import Link from "next/link";

const SignUpPage: React.FC = () => {
  return (
    <>
      <NavBar type="back" />
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        width="100%"
        maxWidth="400px"
        mx="auto"
        mt={20}
        mb={2}
        p={2}
      >
        {/* Full Name Input */}
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Enter your full name to register
        </Typography>
        <TextField
          label="Full Name"
          variant="outlined"
          fullWidth
          sx={{
            mt: 6,
            mb: 12,
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: "#5E2DBF",
              },
            },
            "& label.Mui-focused": {
              color: "#5E2DBF",
            },
          }}
        />

        <Box textAlign="center" mt={6} mb={12}>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
            Join Now for a Personalized Dining Experience
          </Typography>
          <Typography variant="body2" component="p" sx={{ mb: 4 }}>
            Already have an account?
          </Typography>
          <Link href="/login" passHref>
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
      </Box>

      <Footer />
    </>
  );
};

export default SignUpPage;
