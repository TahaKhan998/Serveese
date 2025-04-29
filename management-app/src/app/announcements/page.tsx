"use client";
import React from "react";
import { Container, Typography, Grid } from "@mui/material";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useAnnouncements } from "@/hooks/announcement/useAnnouncements";
import { AnnouncementsList } from "@/components/communication/AnnouncementsList";
import { AddAnnouncementForm } from "@/components/communication/AddAnnouncementForm";

export default function AnnouncementsPage() {
  const { authEmployee } = useUserAuth();
  const rid = authEmployee!.restaurantId;
  const {
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useAnnouncements(rid);

  const isManager = authEmployee!.employeeRole.isManager;

  return (
    <Container sx={{ py: 4 }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{ color: "#462B9C", fontWeight: "bold" }}
      >
        Announcements
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={isManager ? 6 : 12}>
          <AnnouncementsList
            announcements={announcements}
            isManager={isManager}
            onUpdate={updateAnnouncement}
            onDelete={deleteAnnouncement}
          />
        </Grid>

        {isManager && (
          <Grid item xs={12} md={6}>
            <AddAnnouncementForm restaurantId={rid} onAdd={addAnnouncement} />
          </Grid>
        )}
      </Grid>
    </Container>
  );
}
