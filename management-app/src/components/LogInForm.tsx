"use client"
import React, { useState } from "react";
import { useRouter } from "next/navigation";

import { useUserAuth } from "../contexts/UserAuthContext";

const LogInForm = () => {
  const [employeeID, setEmployeeID] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [errors, setErrors] = useState({
    employeeID: "",
    password: "",
    general: "",
  });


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


  }


  return (
    <div>
      {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
      <input
        placeholder="Employee ID"
        type="text"
        onChange={(e) => setEmployeeID(e.target.value)}
        className="w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {errors.employeeID && <p className="text-red-500 text-sm mb-4">{errors.employeeID}</p>}

      <input
        placeholder="Password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {errors.password && <p className="text-red-500 text-sm mb-4">{errors.password}</p>}

      <button
        onClick={handleSubmit}
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition duration-200"
      >
        Log In
      </button>
    </div>
  )


}

export default LogInForm