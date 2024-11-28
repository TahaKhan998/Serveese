// Footer.tsx
import React from "react";
import { Box, Container, Typography, Grid } from "@mui/material";

const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: "#5E2DBF",
        color: "white",
        padding: "40px 0",
        width: "100%",
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={2}>
          {/* ServEase logo */}
          <Grid item xs={12} sm={12} md={4}>
            <Typography
              variant="h4"
              component="div"
              sx={{
                fontWeight: "bold",
                textAlign: { xs: "center", md: "left" },
                mb: { xs: 4, md: 0 },
              }}
            >
              ServEase
            </Typography>
          </Grid>
          {/* Links */}
          <Grid
            item
            xs={12}
            sm={12}
            md={8}
            container
            spacing={3}
            sx={{
              display: "flex",
              flexDirection: { xs: "row", md: "row" },
              justifyContent: { xs: "space-evenly", md: "flex-end" },
              textAlign: { xs: "center", md: "right" },
            }}
          >
            <Grid item>
              <Typography variant="body1">Privacy Policy</Typography>
            </Grid>
            <Grid item>
              <Typography variant="body1">Terms of Service</Typography>
            </Grid>
            <Grid item>
              <Typography variant="body1">About Us</Typography>
            </Grid>
            <Grid item>
              <Typography variant="body1">Contact Us</Typography>
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Footer;
