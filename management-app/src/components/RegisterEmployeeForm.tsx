"use client";
import React, { useState } from "react";
import { useUserAuth } from "../contexts/UserAuthContext";
import Link from "next/link";
export default function RegisterEmployeeForm() {
  const { registerEmployee } = useUserAuth();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [errs, setErrs] = useState({ email: "", name: "", general: "" });
  const [id, setId] = useState("");
  const [pwd, setPwd] = useState("");

  const handleSubmit = async () => {
    setErrs({ email: "", name: "", general: "" });
    let hasError = false;

    if (!email) {
      setErrs((p) => ({ ...p, email: "Email is required." }));
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setErrs((p) => ({ ...p, email: "Enter a valid email address." }));
      hasError = true;
    }

    if (!name) {
      setErrs((p) => ({ ...p, name: "Full name is required." }));
      hasError = true;
    }

    if (hasError) return;

    try {
      const { employeeID, password } = await registerEmployee(name, email);
      setId(employeeID);
      setPwd(password);
      setName("");
      setEmail("");
    } catch (e: any) {
      setErrs((p) => ({
        ...p,
        general: e?.message || "An unexpected error occurred.",
      }));
    }
  };

  const copy = (text: string) => navigator.clipboard?.writeText(text);

  return (
    <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-2xl px-20 py-20 font-sans animate-fade-in space-y-6">
      <div className="flex justify-center mb-4">
        <span className="inline-block bg-violet-600 text-white rounded-full px-4 py-1.5 text-sm font-medium">
          👥 Staff Registration
        </span>
      </div>

      <h2 className="text-2xl md:text-3xl font-semibold text-center text-slate-800 mb-8 max-w-md mx-auto">
        Register New Employee
      </h2>

      {errs.general && (
        <p className="text-red-600 text-center text-base mb-6">
          {errs.general}
        </p>
      )}

      <Input
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="Email Address"
        error={errs.email}
      />
      <Input
        type="text"
        value={name}
        onChange={setName}
        placeholder="Full Name"
        error={errs.name}
      />

      <button
        onClick={handleSubmit}
        className="w-full py-3 mt-2 text-base font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 shadow-md hover:shadow-lg transition active:translate-y-px"
      >
        Register Employee
      </button>

      {id && pwd && (
        <div className="animate-slide-down mt-8 bg-green-50 border border-green-300 text-green-800 rounded-lg p-5 text-sm space-y-2">
          <p className="font-medium">✅ Employee Registered</p>
          <Cred label="Employee ID" value={id} onCopy={() => copy(id)} />
          <Cred label="Password" value={pwd} onCopy={() => copy(pwd)} />
          <p className="text-xs text-green-700">
            Please copy and securely share the credentials.
          </p>
        </div>
      )}

      <div className="mt-10 text-center">
        <Link
          href="/employees"
          className="inline-block px-6 py-2 text-sm font-semibold text-violet-700 rounded-lg hover:bg-violet-100 transition"
        >
          🔍 View All Employees
        </Link>
      </div>

      <style jsx>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out forwards;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

/* Reusable Input Component */
function Input({
  type,
  value,
  onChange,
  placeholder,
  error,
}: {
  type: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  error?: string;
}) {
  return (
    <div className="mb-5">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full py-3 px-4 rounded-md border text-sm outline-none transition
          ${
            error
              ? "border-red-500 ring-1 ring-red-400"
              : "border-slate-300 focus:ring-2 focus:ring-indigo-400"
          }`}
      />
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
}

/* Credential Display */
function Cred({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-slate-700">{label}:</span>
      <span className="font-mono text-slate-900 truncate">{value}</span>
      <button
        onClick={onCopy}
        className="text-green-700 hover:text-green-900 text-sm"
      >
        📋 Copy
      </button>
    </div>
  );
}
