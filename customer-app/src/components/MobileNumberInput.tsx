import React, {useEffect, useRef } from 'react';
import { Box, TextField, Button } from '@mui/material';

interface MobileNumberInputProps {
  value: string;
  onChange: (value: string) => void;
  isPending: boolean;
}

const MobileNumberInput: React.FC<MobileNumberInputProps> = ({ value, onChange, isPending }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const cleanedValue = e.target.value.replace(/[^0-9+\s]/g, "");
    onChange(cleanedValue);
  }
  
  return (
    <Box display="flex" flexDirection="column" alignItems="center" gap={2} width="100%">
      <TextField
        inputRef={inputRef}
        label="+ Mobile Number"
        value={value}
        onChange={(e) => handleInputChange(e)}
        fullWidth
        variant="outlined"
        type="tel"
        helperText="Enter your phone number starting with the country code (e.g., +1 for USA)"
        disabled={isPending}
      />
    </Box>
  );
};

export default MobileNumberInput;
