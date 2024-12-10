"use client";
import React, { useEffect, useState, useTransition } from "react";
import { auth } from "@/app/firebase/config";
<<<<<<< HEAD
import {
  ConfirmationResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
=======
import { ConfirmationResult, signInWithPhoneNumber } from "firebase/auth";
>>>>>>> 2b22b6b (#24 implemented)
import { useRouter } from "next/navigation";

import {
  Box,
  Button,
  Typography,
  FormHelperText,
  CircularProgress,
} from "@mui/material";

import MobileNumberInput from "../MobileNumberInput";
import OTPInput from "../OTPInput";

const LoginForm: React.FC = () => {
  const router = useRouter();
<<<<<<< HEAD
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [recaptchaVerifier, setRecaptchaVerifier] =
    useState<RecaptchaVerifier | null>(null);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
=======
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
>>>>>>> 2b22b6b (#24 implemented)
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);

  const maskPhoneNumber = (phoneNumber: string): string => {
<<<<<<< HEAD
    // Replace all digits except the last 4 with '*'
    return phoneNumber.replace(/.(?=.{4})/g, "*");
  };
=======
    return phoneNumber.replace(/.(?=.{4})/g, '*');
  }
>>>>>>> 2b22b6b (#24 implemented)

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

<<<<<<< HEAD
  useEffect(() => {
    const recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",
      }
    );

    setRecaptchaVerifier(recaptchaVerifier);

    return () => {
      recaptchaVerifier.clear();
    };
  }, [auth]);

=======
>>>>>>> 2b22b6b (#24 implemented)
  useEffect(() => {
    const hasEnteredAllDigits = otp.length === 6;
    if (hasEnteredAllDigits) {
      handleOtpSubmit();
    }
  }, [otp]);

  const handleMobileSubmit = async () => {
    startTransition(async () => {
      setError("");
      setOtp("");

      const cleanedMobileNumber = mobileNumber.replace(/\s+/g, ""); // Remove all spaces
      const phonePattern = /^\+(\d{1,4})\d{6,12}$/;
      if (!phonePattern.test(cleanedMobileNumber)) {
        return setError(
          "Phone number must start with '+' and be followed by the country code and number."
        );
      }
      setMobileNumber(cleanedMobileNumber);

      if (!recaptchaVerifier) {
        return setError("RecaptchaVerifier is not initialized.");
      }
      try {
        const confirmationResult = await signInWithPhoneNumber(
          auth,
          mobileNumber,
          recaptchaVerifier
        );

        setConfirmationResult(confirmationResult);

        setStep("otp");
        setResendCountdown(180);
      } catch (err: any) {
        console.log(err);
        if (err.code === "auth/invalid-phone-number") {
          setError("Invalid phone number. Please check the number.");
        } else if (err.code === "auth/too-many-requests") {
          setError("Too many requests. Please try again later.");
        } else {
          setError("Failed to send OTP. Please try again.");
        }
<<<<<<< HEAD
      }
=======
        setMobileNumber(cleanedMobileNumber)

        try {
            const confirmationResult = await signInWithPhoneNumber(
              auth,
              mobileNumber
            );

            setConfirmationResult(confirmationResult);
            setStep('otp');
            setResendCountdown(180);
          } catch (err: any) { 
            console.log(err);  
            if (err.code === "auth/invalid-phone-number") {
              setError("Invalid phone number. Please check the number.");
            } else if (err.code === "auth/too-many-requests") {
              setError("Too many requests. Please try again later.");
            } else {
              setError("Failed to send OTP. Please try again.");
            }
          }
>>>>>>> 2b22b6b (#24 implemented)
    });
  };

  const handleOtpSubmit = async () => {
    if (resendCountdown === 0) {
      return;
    }

    startTransition(async () => {
      setError("");

      if (!confirmationResult) {
        setError("Please request OTP first.");
        return;
      }

      try {
        await confirmationResult?.confirm(otp);
        router.replace("/");
      } catch (error) {
        console.log(error);
        setError("Failed to verify OTP. Please check the OTP.");
      }
    });
  };

  const handleGoBack = () => {
    setStep("mobile");
    setOtp("");
    setError("");
    setResendCountdown(0);
    setConfirmationResult(null);
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      p={2}
      width="100%"
      maxWidth="400px"
      mx="auto"
    >
      <Typography variant="h4" my="25px">
        {step === "mobile" ? "Login" : "SMS Verification"}
      </Typography>

      {step === "mobile" ? (
        <>
          <MobileNumberInput
            value={mobileNumber}
            onChange={setMobileNumber}
            isPending={isPending}
          />
          <Box
            mt={2}
            display="flex"
            flexDirection="column"
            width="100%"
            gap={1}
            my="25px"
          >
            <Button
              variant="contained"
              onClick={handleMobileSubmit}
              fullWidth
              disabled={isPending || !mobileNumber}
              sx={{
                backgroundColor: "#5E2DBF",
                color: "white",
                borderRadius: "4px",
                padding: "1rem",
                fontWeight: "bold",
                textTransform: "none",
                fontSize: "24px",
                "&:hover": {
                  backgroundColor: "#4a1fa3",
                },
              }}
            >
              Log In
            </Button>
          </Box>
        </>
      ) : (
        <>
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            p={2}
            width="100%"
            maxWidth="400px"
            mx="auto"
          >
            <Typography variant="body1" textAlign="center" mb="25px">
              A text message with six-digit verification code has been sent to
              your phone number {maskPhoneNumber(mobileNumber)}
            </Typography>
            <OTPInput
              value={otp}
              onChange={setOtp}
              isPending={isPending}
              resendCountDown={resendCountdown}
            />
            <Box
              mt={2}
              display="flex"
              flexDirection="column"
              width="100%"
              gap={1}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={
                  resendCountdown > 0 ? handleOtpSubmit : handleMobileSubmit
                }
                disabled={
                  isPending || (resendCountdown > 0 && otp.length !== 6)
                }
              >
                {resendCountdown > 0 ? `Verify` : `Resend`}
              </Button>
              <Button
                variant="outlined"
                onClick={handleGoBack}
                fullWidth
                disabled={isPending}
              >
                Go Back
              </Button>
            </Box>
<<<<<<< HEAD
            {resendCountdown > 0 && !isPending && (
              <Typography variant="body1" textAlign="center" mt="25px">
                Resend in {Math.floor(resendCountdown / 60)}:
                {(resendCountdown % 60).toString().padStart(2, "0")} sec
              </Typography>
            )}
=======
            {
                resendCountdown > 0 && !isPending &&
                <Typography variant="body1" textAlign="center" mt="25px">
                    Resend in {Math.floor(resendCountdown/60)}:{(resendCountdown % 60).toString().padStart(2, '0')} sec
                </Typography>
            }
>>>>>>> 2b22b6b (#24 implemented)
          </Box>
        </>
      )}
      {isPending && <CircularProgress />}

      {error && <FormHelperText error>{error}</FormHelperText>}
    </Box>
  );
};

export default LoginForm;
