"use client"
import React, { useState } from "react";
import { useUserAuth } from "../contexts/UserAuthContext"; 

const RegisterEmployeeForm = () => {
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [errors, setErrors] = useState({
    email: "",
    name: "",
    general: "",
  });
  const [employeeID, setEmployeeID] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const { registerEmployee } = useUserAuth();

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setErrors({ email: "", name: "", general: "" });
    let hasErrors = false;

    if (email === "") {
      setErrors((prev) => ({ ...prev, email: "Email cannot be empty." }));
      hasErrors = true;
    }
    else if (!/\S+@\S+\.\S+/.test(email)) {
        setErrors((prev) => ({ ...prev, email: "Please enter a valid email address." }));
        hasErrors = true;
    }

    if (name === "") {
      setErrors((prev) => ({ ...prev, name: "Name cannot be empty." }));
      hasErrors = true;
    }

    if (!hasErrors) {
      try {
        const { employeeID, password } = await registerEmployee(name, email);
        setEmployeeID(employeeID);
        setPassword(password);
        setName("");
        setEmail("");
      } catch (err: unknown) {
        if (err instanceof Error) {
          setErrors((prev) => ({ ...prev, general: err.message }));
        } else {
          setErrors((prev) => ({ ...prev, general: "An unexpected error occurred." }));
        }
      }
    }
  };

  return (
    <div className="space-y-4 md:space-y-5"> 
      {errors.general && (
        <p className="text-red-500 text-xs sm:text-sm text-center">{errors.general}</p>
      )}

      <div> 
        <input
          placeholder="Employee Email Address"
          type="email"
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 sm:p-2.5 md:p-3 text-sm md:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        />
        {errors.email && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.email}</p>}
      </div>

      <div> 
        <input
          placeholder="Employee Full Name"
          type="text"
          value={name} 
          onChange={(e) => setName(e.target.value)}
          className="w-full p-2 sm:p-2.5 md:p-3 text-sm md:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        />
        {errors.name && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.name}</p>}
      </div>

      <button
        onClick={handleSubmit}
        className="w-full bg-blue-500 text-white p-2 sm:py-2.5 md:py-3 text-sm md:text-base font-semibold rounded-md hover:bg-blue-600 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
      >
        Register Employee
      </button>

      {employeeID && password && (
        <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-green-50 border border-green-300 text-green-700 rounded-md text-xs sm:text-sm">
          <p className="font-semibold">Employee Registered Successfully!</p>
          <p className="mt-1"><strong>Generated Employee ID:</strong> <span className="font-mono">{employeeID}</span></p>
          <p className="mt-1"><strong>Generated Password:</strong> <span className="font-mono">{password}</span></p>
          <p className="mt-2 text-xs">Please save these credentials securely.</p>
        </div>
      )}
    </div>
  );
};

export default RegisterEmployeeForm;