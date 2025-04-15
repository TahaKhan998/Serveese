import { useState } from 'react';
import { Box, Fab, Paper, Typography, IconButton, Fade } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

interface HelpBubbleProps {
  message: string;
}

const HelpBubble = ({ message }: HelpBubbleProps) => {
  const [open, setOpen] = useState(true);

  const handleClose = () => {
    setOpen(false);
  };

  // Split message into an array of lines
  const messageLines = message.split('\\n');
  console.log(messageLines)

  return (
    <>
      {/* Help Message */}
      <Fade in={open}>
        <Paper
          elevation={6}
          sx={{
            position: 'fixed',
            bottom: 100,
            right: 24,
            width: 320,
            p: 2,
            zIndex: 1500,
            backgroundColor: 'white',
            borderRadius: 3,
            padding: '10px',
            border: '3px solid',
            borderColor: '#462B9C',
            animation: 'borderPulse 2s ease-in-out infinite, glowEffect 2s ease-in-out infinite',
          }}
        >
          <Box
            sx={{
              position: 'relative',
              display: 'inline-block',
              padding: '10px',
              borderRadius: 3,
              backgroundClip: 'content-box',
            }}
          >
            {/* Render each line in the message */}
            {messageLines.map((line, index) => (
              <Typography
                key={index}
                sx={{
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  color: '#462B9C', // Main color for the text
                  marginBottom: '8px', // Add some space between lines
                }}
              >
                {line}
              </Typography>
            ))}
          </Box>
          <IconButton size="small" onClick={handleClose} sx={{ position: 'absolute', top: 5, right: 5 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Paper>
      </Fade>

      {/* Help FAB */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1500,
          animation: 'float 2s ease-in-out infinite',
        }}
      >
        <Fab color="primary" onClick={() => setOpen((prev) => !prev)}>
          <HelpOutlineIcon />
        </Fab>
      </Box>

      {/* CSS Keyframes for Border Animation, Glow Effect, and Floating Button */}
      <style jsx global>{`
        @keyframes borderPulse {
          0% {
            border-color: #462B9C;
          }
          50% {
            border-color: #6A4B9A;
          }
          100% {
            border-color: #462B9C;
          }
        }

        @keyframes glowEffect {
          0% {
            box-shadow: 0 0 10px #462B9C;
          }
          50% {
            box-shadow: 0 0 20px 10px #462B9C;
          }
          100% {
            box-shadow: 0 0 10px #462B9C;
          }
        }

        @keyframes float {
          0% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
          100% {
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
};

export default HelpBubble;
