"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "../contexts/UserAuthContext";
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { MuiOtpInput } from 'mui-one-time-password-input';
import { Box, Typography } from "@mui/material"; 

const LogInForm: React.FC = () => {
  const [loginForm, setLoginForm] = useState<boolean>(true);
  const [forgetPassword, setForgetPassword] = useState<boolean>(false);
  const [resetPassword, setResetPassword] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [smsInput, setSmsInput] = useState<boolean>(false);
  const [resendButton, setResendButton] = useState<boolean>(false);
  const [employeeID, setEmployeeID] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [otp, setOtp] = useState<string>("");

  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"error" | "success">("error");

  const { logIn } = useUserAuth(); 
  const router = useRouter(); 

  const handleChange = (newValue: string) => {
    setOtp(newValue);
  };

  const handleComplete = () => {
    if (otp === "123456") { 
      setResetPassword(true);
      setSmsInput(false);
      setForgetPassword(false);
      setLoginForm(false); 
    } else {
      showError("Verification Code is Wrong!");
    }
  };

  const handleResetPassword = async () => {
    
    if (password !== confirmPassword) {
      showError("Passwords Do not Match!");
    } else if (password.length < 6) { 
      showError("Password must be at least 6 characters long.");
    } else {
      try {
        
        
        showError("Password reset successfully (simulated). Please login."); 
        setSnackbarSeverity("success");
        setResetPassword(false);
        setLoginForm(true);
        
      } catch (err: unknown) {
        if (err instanceof Error) {
          showError(err.message);
        } else {
          showError("Unexpected error during password reset.");
        }
      }
    }
  };

  const handleEmpCheck = () => {
    
    if (employeeID) { 
      setSmsInput(true);
      
    } else {
      showError("EmployeeID cannot be empty!");
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const verifyTimeout = () => {
    showError("Time is up! Please request a new OTP.");
    setResendButton(true);
  };

  const showError = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("error"); 
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (smsInput && timeLeft > 0 && !resendButton) { 
      timer = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0 && smsInput && !resendButton) { 
      verifyTimeout();
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [smsInput, timeLeft, resendButton]);


  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    
    let hasErrors = false;
    if (employeeID === "") {
      showError("Employee ID field cannot be empty.");
      hasErrors = true;
    }
    if (password === "") {
      showError("Password field cannot be empty.");
      hasErrors = true;
    }
    if (!hasErrors) {
      try {
        await logIn(employeeID, password);
        router.push("/");
      } catch (err: unknown) {
        if (err instanceof Error) {
          showError(err.message);
        } else {
          showError("Unexpected error during login.");
        }
      }
    }
  };

  
  const formSectionClasses = "flex flex-col space-y-4 md:space-y-5"; 

  return (
    
    <Box>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }} 
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          variant="filled" 
          sx={{ width: "100%", ...(snackbarSeverity === 'error' && { bgcolor: "#f44336", color: "#fff" }) }} 
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {!resetPassword ? (
        <>
          {!forgetPassword && loginForm ? (
            
            <div className={formSectionClasses}>
              <h1 className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mb-2 sm:mb-4 text-center sm:text-left"> {}
                Login
              </h1>
              
              <TextField
                label="Employee ID"
                variant="filled"
                color="secondary"
                focused
                fullWidth
                value={employeeID}
                onChange={(e) => setEmployeeID(e.target.value)}
                type="text"
                size="small" 
                
                InputProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }} 
                InputLabelProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
              />
            
              <TextField
                label="Password"
                variant="filled"
                color="secondary"
                focused
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                size="small"
                InputProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
                InputLabelProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
              />
            
              <div className="text-right mt-1 mb-2 sm:mb-4" onClick={() => {setForgetPassword(true);setLoginForm(false)}}> {}
                <p className="text-xs sm:text-sm text-gray-500 cursor-pointer hover:underline">
                  Forgot Password?
                </p>
              </div>
            
              {}
              <button
                onClick={handleSubmit}
                type="submit"
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 sm:p-2.5 md:py-3 text-sm md:text-base font-semibold rounded-md hover:from-pink-500 hover:to-purple-500 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
              >
                Enter
              </button>
            </div>
          ) : (
            
            <div className={formSectionClasses}>
              <h1 className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mb-2 sm:mb-4 text-center sm:text-left">
                Reset Password
              </h1>
              {!smsInput ? (
                
                <>
                  <TextField
                    label="Employee ID"
                    variant="filled"
                    color="secondary"
                    focused
                    fullWidth
                    value={employeeID}
                    onChange={(e) => setEmployeeID(e.target.value)}
                    type="text"
                    size="small"
                    InputProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
                    InputLabelProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
                  />
                  <div className="text-right mt-1 mb-2 sm:mb-4" >
                    <p className="text-xs sm:text-sm text-gray-500 cursor-pointer hover:underline" onClick={() => {setForgetPassword(false);setLoginForm(true);setSmsInput(false);setTimeLeft(120);setResendButton(false);}}>
                      Login Instead
                    </p>
                  </div>
                  <button
                    onClick={handleEmpCheck}
                    type="button" 
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 sm:p-2.5 md:py-3 text-sm md:text-base font-semibold rounded-md hover:from-pink-500 hover:to-purple-500 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
                  >
                    Send Verification Code
                  </button>
                </> 
              ) : (
                <>
                  <Typography variant="body2" sx={{ textAlign: 'center', mb: 1, fontSize: {xs: '0.8rem', sm: '0.875rem'} }}>
                    Enter the 6-digit code sent to your registered contact.
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: {xs: 1, sm:1.5, md: 2} }}>
                    <MuiOtpInput length={6} value={otp} onChange={handleChange} onComplete={handleComplete} 
                      TextFieldsProps={{ 
                        size: 'small', 
                        sx: { 
                          width: {xs: '32px', sm: '38px', md: '42px'}, 
                          '& .MuiInputBase-input': { fontSize: { xs: '0.875rem', sm: '1rem' } }
                        } 
                      }} 
                    />
                  </Box>
                  
                  <div className={`text-right mt-1 mb-2 sm:mb-4 ${!resendButton ? 'text-gray-500' : 'text-purple-500 font-semibold cursor-pointer hover:underline'}`} 
                       onClick={() => {
                         if(resendButton){
                           setTimeLeft(120);
                           setResendButton(false);
                          
                           showError("New OTP sent (simulated)."); 
                           setSnackbarSeverity("success"); 
                         }
                       }}>
                    <p className="text-xs sm:text-sm">
                      Resend Code {timeLeft > 0 && !resendButton ? `in ${formatTime(timeLeft)}` : ''}
                    </p>
                  </div>
                  
                  <button
                    onClick={handleComplete} 
                    type="button"
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 sm:p-2.5 md:py-3 text-sm md:text-base font-semibold rounded-md hover:from-pink-500 hover:to-purple-500 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => {setOtp(""); setSmsInput(false); setTimeLeft(120); setResendButton(false); }}
                    type="button"
                    className="w-full mt-2 sm:mt-3 bg-gray-200 text-gray-700 p-2 sm:p-2.5 md:py-3 text-xs sm:text-sm font-medium rounded-md hover:bg-gray-300 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-400"
                  >
                    Cancel / Re-enter Employee ID
                  </button>
                </> 
              )}
            </div>
          )}
        </>
      ) : (
        <div className={formSectionClasses}>
          <h1 className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mb-2 sm:mb-4 text-center sm:text-left">
            Choose a New Password
          </h1>
          <TextField
            label="New Password"
            variant="filled"
            color="secondary"
            focused
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            size="small"
            InputProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
            InputLabelProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
          />
          <TextField
            label="Confirm New Password"
            variant="filled"
            color="secondary"
            focused
            fullWidth
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            type="password"
            size="small"
            InputProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
            InputLabelProps={{ sx: { fontSize: { xs: '0.875rem', md: '0.95rem' } } }}
          />
          <Box className="mt-2 sm:mt-4">
            <button
              onClick={handleResetPassword}
              type="button"
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 sm:p-2.5 md:py-3 text-sm md:text-base font-semibold rounded-md hover:from-pink-500 hover:to-purple-500 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
            >
              Change Password and Login
            </button>
          </Box>
        </div>
      )}
    </Box>
  );
};

export default LogInForm;