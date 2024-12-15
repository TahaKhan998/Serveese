import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Box, Typography, Button, TextField } from "@mui/material";
import Link from "next/link";

const SignUpPage: React.FC = () => {
  return (
    <>
      <NavBar type="back" />

      {/* Full Name Input and Sign In Button Section */}
      <Box textAlign="center" mt={20} mb={20}>
        <Typography variant="h5" sx={{ mb: 6, fontSize: "18px", color: "red" }}>
          No account registered to this phone number
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          Enter your full name to register
        </Typography>

        <Box mx="auto" maxWidth="400px" width="90%">
          <TextField
            label="Full Name"
            variant="outlined"
            fullWidth
            sx={{
              mt: 2,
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

          <Link href="/" passHref>
            <Button
              fullWidth
              sx={{
                backgroundColor: "#5E2DBF",
                color: "white",
                padding: "1rem",
                borderRadius: "4px",
                mt: 4,
                fontWeight: "bold",
                textAlign: "center",
                fontSize: "24px",
                textTransform: "none",
                "&:hover": {
                  backgroundColor: "#4a1fa3",
                },
              }}
            >
              Register
            </Button>
          </Link>
        </Box>
      </Box>

      {/* Promotional Message Section */}
      <Box textAlign="center" mt={6} mb={12}>
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          Join Now for a Personalized Dining Experience
        </Typography>
        <Typography
          variant="body2"
          component="p"
          sx={{ mb: 4, fontSize: "18px" }}
        >
          Already have an account?
        </Typography>
        <Link href="/login" passHref>
          <Button
            fullWidth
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
            Sign in
          </Button>
        </Link>
      </Box>

      <Footer />
    </>
  );
};

export default SignUpPage;
