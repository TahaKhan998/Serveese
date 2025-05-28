"use client";

import {
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/app/firebase/config";

const useAccountSettings = () => {
  const changeUsername = async (newName: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await updateProfile(user, { displayName: newName });
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: newName,
        },
        { merge: true }
      );
    } catch (error) {
      console.error("Error changing username:", error);
      throw error;
    }
  };

  const changeAvatar = async (avatarUrl: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await updateProfile(user, { photoURL: avatarUrl });
      await setDoc(
        doc(db, "users", user.uid),
        {
          avatarUrl,
        },
        { merge: true }
      );
      console.log("Avatar changed successfully via URL!");
    } catch (error) {
      console.error("Error changing avatar:", error);
      throw error;
    }
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    const user = auth.currentUser;
    if (!user || !user.email) return;

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      console.log("Password updated successfully!");
    } catch (error) {
      console.error("Error changing password:", error);
      throw error;
    }
  };

  const changePhoneNumber = async (newPhoneNumber: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          phoneNumber: newPhoneNumber,
        },
        { merge: true }
      ); // ← safe update
      console.log("Phone number updated successfully!");
    } catch (error) {
      console.error("Error changing phone number:", error);
      throw error;
    }
  };

  return {
    changeUsername,
    changeAvatar,
    changePassword,
    changePhoneNumber,
  };
};

export default useAccountSettings;
