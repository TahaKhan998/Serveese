"use client"
import React from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "../contexts/UserAuthContext";

const LogOutButton: React.FC = () => {
  const router = useRouter();
  const { logOut } = useUserAuth();

  const handleLogout = async () => {
    try {
      await logOut();
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition duration-200"
    >
      Logout
    </button>
  );
};

export default LogOutButton;
