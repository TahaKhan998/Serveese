'use client';
import React, { useEffect } from 'react';
import { useRouter } from "next/navigation";
import { auth } from '@/app/firebase/config';
import { signOut } from 'firebase/auth';
import CenteredCircularProgress from '@/components/CenteredCircularProgress';

const LogoutPage = () => {
  const router = useRouter();

  useEffect(() => {
    const handleLogout = async () => {
      try {
        await signOut(auth);
        console.log('Logged out successfully');
        router.push('/'); // Redirect to the home page
      } catch (error) {
        console.error('Error during logout:', error);
      }
    };

    handleLogout();
  }, []);

  return <CenteredCircularProgress/>;
};

export default LogoutPage;
