"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "../contexts/UserAuthContext";
import TextField from '@mui/material/TextField';
import { MuiOtpInput } from 'mui-one-time-password-input'


const LogInForm: React.FC = () => {
  const [loginForm, setLoginForm] = useState<boolean>(true);
  const [forgetPassword, setForgetPassword] = useState<boolean>(false);
  const [resetPassword, setResetPassword] = useState<boolean>(false);
  const [smsInput, setSmsInput] = useState<boolean>(false);
  const [employeeID, setEmployeeID] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [errors, setErrors] = useState({
    employeeID: "",
    password: "",
    general: "",
  });
  const [otp, setOtp] = React.useState('')

  const handleChange = (newValue: string) => {
    setOtp(newValue)
  }
  const handleComplete = () => {
    if (otp === "123456"){
      setResetPassword(true)
      setSmsInput(false)
      setForgetPassword(false)
    }else {
      setErrors((prev) => ({ ...prev, general: "Verification Code is Wrong!" }));
    }
  }
  const handleResetPassword = async () => {
    if(password !== confirmPassword){
      setErrors((prev) => ({ ...prev, password: "Passwords Do not Match!" }));
    }else if(password !== "mypassword78"){
      setErrors((prev) => ({ ...prev, password: "Passwords Doesnt Follow Guidelines!" }));
    }else{
      try {
        await logIn(employeeID, password);
        router.push("/");
      } catch (err: unknown) {
        if (err instanceof Error) {
          setErrors((prev) => ({ ...prev, general: err.message }));
        } else {
          setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
        }
      }
    }
  }
  const handleEmpCheck = () => {
    if(employeeID === "ID123"){
      setSmsInput(true);
      setForgetPassword(false);
    }else{
      setErrors((prev) => ({ ...prev, employeeID: "EmployeeID is Wrong!" }));
    }
  }
  const { logIn } = useUserAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setErrors({ employeeID: "", password: "", general: "" });
    let hasErrors = false;

    if (employeeID === "") {
      setErrors((prev) => ({ ...prev, employeeID: "This field cannot be empty." }));
      hasErrors = true;
    }
    if (password === "") {
      setErrors((prev) => ({ ...prev, password: "This field cannot be empty." }));
      hasErrors = true;
    }

    if (!hasErrors) {
      try {
        await logIn(employeeID, password);
        router.push("/");
      } catch (err: unknown) {
        if (err instanceof Error) {
          setErrors((prev) => ({ ...prev, general: err.message }));
        } else {
          setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
        }
      }
    }
  };

  return (
    <div>
      {!resetPassword ? 
      <>
      {!forgetPassword && loginForm ? 
      <>
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Login</h1>
      <div className="flex flex-col justify-center h-full">
        {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
        {!errors.general && errors.employeeID && <p className="text-red-500 text-sm mb-4">{errors.employeeID}</p>}
        {!errors.general && !errors.employeeID && errors.password && <p className="text-red-500 text-sm mb-4">{errors.password}</p>}
    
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
    
        <div className="text-right mb-8"  onClick={() => {setForgetPassword(true);setLoginForm(false)}}>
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
      {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
      {!errors.general && errors.employeeID && <p className="text-red-500 text-sm mb-4">{errors.employeeID}</p>}
  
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
        <p className="text-sm text-gray-500 cursor-pointer hover:underline">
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
      {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
  
      <MuiOtpInput length={6} value={otp} onChange={handleChange}/>
      
      <div className="text-right mb-8"onClick={() => {
          setSmsInput(false);
          setForgetPassword(false);
        }}>
        <p className="text-sm text-gray-500 cursor-pointer hover:underline">
          Login Instead
        </p>
      </div>
        
      <div className="mt-auto">
        <button
          onClick={() => {{
            setSmsInput(false);
            handleComplete();

          }}}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 rounded transition-all duration-300 ease-in-out hover:from-pink-500 hover:to-purple-500"
        >
          Verify
        </button>
      </div>
      </> 
      }
    </div>
    </>
    }</> : 
    <>
    <h1 className="text-4xl font-bold text-gray-800 mb-6">Choose a New Password</h1>
      <div className="flex flex-col justify-center h-full">
        {errors.password && <p className="text-red-500 text-sm mb-4">{errors.password}</p>}
    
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
