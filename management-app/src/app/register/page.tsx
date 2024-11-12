"use client";

import RegisterEmployeeForm from "@/components/RegisterEmployeeForm";

const RegisterEmployee: React.FC = () => {

  return (
    <div>
      <div className="max-w-md mx-auto p-4 bg-white rounded-lg shadow-md">
        <h1>Register an employee.</h1>
        <RegisterEmployeeForm />
      </div>

    </div>
  );
};

export default RegisterEmployee;
