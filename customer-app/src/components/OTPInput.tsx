import React, { useEffect, useRef } from 'react';
import { Box, TextField, } from '@mui/material';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  isPending: boolean;
  resendCountDown: number;
}

const OTPInput: React.FC<OTPInputProps> = ({ value,  onChange, isPending, resendCountDown }) => {
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendCountDown === 179){
      otpRefs.current[0]?.focus();
    }    
  }, [resendCountDown]);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    index: number
  ) => {
    const { value: digit } = event.target;

    if (/^\d?$/.test(digit)) {
      const newOtpValue = value.split('');
      newOtpValue[index] = digit; // Update specific digit
      onChange(newOtpValue.join(''));

      // Move focus to the next input if a digit is entered
      if (digit && index < otpRefs.current.length - 1) {
        otpRefs.current[index + 1]?.focus();
      }
      // Move focus to the previous input if backspace is pressed
      else if (!digit && index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    index: number
  ) => {
    // Handle backspace to move focus to previous input
    if (event.key === 'Backspace' && !value[index]) {
      // If the current input is empty and backspace is pressed, focus previous input
      if (index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <Box display="flex" justifyContent="center" gap={1}>
      {Array.from({ length: 6 }).map((_, index) => (
        <TextField
          key={index}
          inputRef={(el) => (otpRefs.current[index] = el)}
          variant="outlined"
          value={value[index] || ''}
          onChange={(e) => handleInputChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          inputProps={{
            maxLength: 1,
            style: { textAlign: 'center', fontSize: '16px', width: '14px' },
          }}
          disabled={isPending || resendCountDown === 0}
        />
      ))}
      
    </Box>
  );
};

export default OTPInput;
