"use client";

import {
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/app/firebase/config";

/**
 * A custom hook that provides methods for updating user account details:
 * - Username
 * - Avatar (via a URL)
 * - Password
 * - Phone Number
 *
 * You can add or remove methods as needed.
 */
const useAccountSettings = () => {
  const changeUsername = async (newName: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      // 1) Update Auth displayName
      await updateProfile(user, { displayName: newName });
      // 2) Update Firestore doc
      await updateDoc(doc(db, "users", user.uid), {
        name: newName,
      });
    } catch (error) {
      console.error("Error changing username:", error);
      throw error;
    }
  };

  /**
   * changeAvatar
   * Accepts a string (URL), updates Auth photoURL + Firestore avatarUrl field.
   */
  const changeAvatar = async (avatarUrl: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      // 1) Update Auth
      await updateProfile(user, { photoURL: avatarUrl });
      // 2) Update Firestore
      await updateDoc(doc(db, "users", user.uid), {
        avatarUrl,
      });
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
      // Re-auth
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
      await updateDoc(doc(db, "users", user.uid), {
        phoneNumber: newPhoneNumber,
      });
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
