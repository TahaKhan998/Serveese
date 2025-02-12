import { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';

const TableTimer = () => {
  const [time, setTime] = useState(Math.floor(Math.random() * 1200));

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prevTime) => prevTime + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const minutes = Math.floor(time / 60);
  const seconds = time % 60;

  return (
        `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`
  );
};

export default TableTimer;