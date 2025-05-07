"use client";

import RegisterEmployeeForm from "@/components/RegisterEmployeeForm";

const RegisterEmployee: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-2 sm:p-4 md:p-6"> 
      <div className="w-full max-w-md mx-auto p-4 sm:p-6 md:p-8 bg-white rounded-xl shadow-lg"> 
        <h1 className="text-xl sm:text-2xl md:text-2xl lg:text-3xl font-bold text-center text-gray-700 mb-4 sm:mb-6">
          Register New Employee
        </h1>
        <RegisterEmployeeForm />
      </div>
    </div>
  );
};

export default RegisterEmployee;