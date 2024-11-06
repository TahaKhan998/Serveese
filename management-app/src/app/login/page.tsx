"use client";

import LogInForm from "@/components/LogInForm";

const LogIn: React.FC = () => {
  return (
    <div className="flex h-screen">
      {/* Left Side */}
      <div
        className="w-1/2 flex flex-col items-center justify-center text-white relative"
        style={{
          backgroundImage: "url('/login-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute top-8 left-8">
          <img src="../logo_horizontal.jpeg" alt="Logo" className="w-32 rounded-xl" /> {/* Adjust the width as needed */}
        </div>
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Welcome Management Dashboard</h2>
        </div>
      </div>
      
      {/* Right Side - Login Form */}
      <div className="w-1/2 flex items-center justify-start bg-white">
        <div className="w-full ml-16 mr-80">
          
          <LogInForm />
        </div>
      </div>
    </div>
  );
};

export default LogIn;
