"use client"
import React, { useState } from "react";

import { useUserAuth } from "../contexts/UserAuthContext";

const RegisterEmployeeForm = () => {
  const [email, setEmail] = useState<string>("")
  const [name, setName] = useState<string>("")
  const [errors, setErrors] = useState({
    email: "",
    name: "",
    general: "",
  });

  const [employeeID, setEmployeeID] = useState<string>("")
  const [password, setPassword] = useState<string>("")


  const { registerEmployee } = useUserAuth();

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setErrors({ email: "", name: "", general: "" });
    let hasErrors = false;

    if (email === "") {
      setErrors((prev) => ({ ...prev, email: "This field cannot be empty." }));
      hasErrors = true;
    }
    if (name === "") {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }));
      hasErrors = true;
    }

    if (!hasErrors) {
      try {
        const { employeeID, password } = await registerEmployee(name, email);
        setEmployeeID(employeeID);
        setPassword(password);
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
        placeholder="Email"
        type="email"
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {errors.email && <p className="text-red-500 text-sm mb-4">{errors.email}</p>}

      <input
        placeholder="Name"
        type="text"
        onChange={(e) => setName(e.target.value)}
        className="w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {errors.name && <p className="text-red-500 text-sm mb-4">{errors.name}</p>}

      <button
        onClick={handleSubmit}
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition duration-200"
      >
        Sign Up
      </button>

      {employeeID && password && (
        <div>
          <p>Generated Employee ID: {employeeID}</p>
          <p>Generated Employee Password: {password}</p>
        </div>
      )}
    </div>



  )
}

export default RegisterEmployeeForm