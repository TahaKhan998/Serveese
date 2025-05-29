// pages/RegisterEmployee.js (or wherever your page component is)
"use client";
import RegisterEmployeeForm from "@/components/RegisterEmployeeForm"; // Adjust path if needed

export default function RegisterEmployee() {
  return (
    <main className="h-full w-full flex items-center justify-center bg-slate-100">
      <RegisterEmployeeForm />
    </main>
  );
}
