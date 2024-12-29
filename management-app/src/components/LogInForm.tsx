"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "../contexts/UserAuthContext";
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { MuiOtpInput } from 'mui-one-time-password-input';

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

  const handleChange = (newValue: string) => {
    setOtp(newValue);
  };

  const handleComplete = () => {
    if (otp === "123456") {
      setResetPassword(true);
      setSmsInput(false);
      setForgetPassword(false);
    } else {
      showError("Verification Code is Wrong!");
    }
  };

  const handleResetPassword = async () => {
    if (password !== confirmPassword) {
      showError("Passwords Do not Match!");
    } else if (password !== "mypassword78") {
      showError("Password doesn’t follow guidelines!");
    } else {
      try {
        await logIn(employeeID, password);
        router.push("/");
      } catch (err: unknown) {
        if (err instanceof Error) {
          showError(err.message);
        } else {
          showError("Unexpected error.");
        }
      }
    }
  };

  const handleEmpCheck = () => {
    if (employeeID === "ID123") {
      setSmsInput(true);
      setForgetPassword(false);
    } else {
      showError("EmployeeID is Wrong!");
    }
  };

  const { logIn } = useUserAuth();
  const router = useRouter();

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
  
    if (smsInput && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      verifyTimeout();
      setResendButton(true);
    }
  
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [smsInput, timeLeft]);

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
          showError("Unexpected error.");
        }
      }
    }
  };

  return (
    <div>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{ width: "100%", bgcolor: "#f44336", color: "#fff" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {!resetPassword ? 
      <>
      {!forgetPassword && loginForm ? 
      <>
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Login</h1>
      <div className="flex flex-col justify-center h-full">
    
        <TextField
          label="Employee ID"
          variant="filled"
          color="secondary"
          focused
          fullWidth
          value={employeeID}
          onChange={(e) => setEmployeeID(e.target.value)}
          type="text"
          className="mb-5"
          sx={{width: '100%'}}
        />
    
        <TextField
          label="Password"
          variant="filled"
          color="secondary"
          focused
          fullWidth
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          className="mb-2"
        />
    
        <div className="text-right mb-8" onClick={() => {setForgetPassword(true);setLoginForm(false)}}>
          <p className="text-sm text-gray-500 cursor-pointer hover:underline">
            Forgot Password?
          </p>
        </div>
    
        <div className="mt-auto">
          <button
            onClick={handleSubmit}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 rounded transition-all duration-300 ease-in-out hover:from-pink-500 hover:to-purple-500"
          >
            Enter
          </button>
        </div>
      </div></> : 
      <>
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Reset Password</h1>
      <div className="flex flex-col justify-center h-full">
      {!smsInput ? 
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
        className="mb-5"
      />
      <div className="text-right mb-8" onClick={() => {
          setSmsInput(false);
          setForgetPassword(false);
        }}>
        <p className="text-sm text-gray-500 cursor-pointer hover:underline" onClick={() => {setForgetPassword(false);setLoginForm(true)}}>
          Login Instead
        </p>
      </div>
        
      <div className="mt-auto">
        <button
          onClick={handleEmpCheck}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 rounded transition-all duration-300 ease-in-out hover:from-pink-500 hover:to-purple-500"
        >
          Reset Password
        </button>
      </div>
      </> 
      :
      <>
      <MuiOtpInput length={6} value={otp} onChange={handleChange}/>
      
      {!resendButton ? 
      <div className="text-right mb-8">
        <p className="text-sm text-gray-500 mt-4">
          Resend Code {formatTime(timeLeft)}
        </p>
      </div>
      :
      <div className="text-right mb-8" onClick={() => {
        setTimeLeft(120);
      }}>
        <p className="text-sm text-purple-500 font-bold cursor-pointer hover:underline mt-4">
          Resend Code {formatTime(timeLeft)}
        </p>
      </div>
      }
        
      <div className="mt-auto">
        <button
          onClick={() => { handleComplete(); }}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 rounded transition-all duration-300 ease-in-out hover:from-pink-500 hover:to-purple-500"
        >
          Verify
        </button>
        <button
          onClick={() => {setOtp(""); setSmsInput(false); setTimeLeft(120);}}
          className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 rounded transition-all duration-300 ease-in-out hover:from-pink-500 hover:to-purple-500"
        >
          Cancel
        </button>
      </div>
      </> 
      }
    </div>
    </>}
    </> : 
    <>
    <h1 className="text-4xl font-bold text-gray-800 mb-6">Choose a New Password</h1>
      <div className="flex flex-col justify-center h-full">
    
        <TextField
          label="New Password"
          variant="filled"
          color="secondary"
          focused
          fullWidth
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          className="mb-5"
        />
    
        <TextField
          label="Confirm Password"
          variant="filled"
          color="secondary"
          focused
          fullWidth
          onChange={(e) => setConfirmPassword(e.target.value)}
          type="password"
          className="mb-5"
        />
    
        <div className="mt-auto">
          <button
            onClick={handleResetPassword}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 rounded transition-all duration-300 ease-in-out hover:from-pink-500 hover:to-purple-500"
          >
            Change Password and Login
          </button>
        </div>
      </div>
      </>
    }
    </div>
  );
};

export default LogInForm;
