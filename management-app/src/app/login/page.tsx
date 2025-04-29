"use client";

import LogInForm from "@/components/LogInForm";

const LogIn: React.FC = () => {
  return (
    <div className="flex h-screen">
      <div
        className="w-1/2 flex flex-col items-center justify-center text-white relative"
        style={{
          backgroundImage: "url('/login-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute top-8 left-8">
          <img src="../logo_horizontal_transparent.png" alt="Logo" className="w-40" />
        </div>
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Welcome Management Dashboard</h2>
        </div>
      </div>
      
      <div className="w-1/2 flex items-center justify-start bg-white">
        <div className="w-full ml-16 mr-40">
          {/* Test Credentials Box */}
          <div className="mb-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 rounded shadow-md">
          <h3 className="text-base font-semibold mb-2 flex items-center">
            <span className="mr-2">🔑</span>Demo Credentials
          </h3>

          <div className="mb-4">
            <h4 className="font-semibold text-sm mb-1"> Manager</h4>
            <p className="text-sm">
              <strong>Username:</strong> <span className="font-mono">MNG100</span>
            </p>
            <p className="text-sm">
              <strong>Password:</strong> <span className="font-mono">mypassword78</span>
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-1"> Employee</h4>
            <p className="text-sm">
              <strong>Username:</strong> <span className="font-mono">EMP100</span>
            </p>
            <p className="text-sm">
              <strong>Password:</strong> <span className="font-mono">mypassword78</span>
            </p>
          </div>
        </div>
          
          <LogInForm />
        </div>
      </div>
    </div>
  );
};

export default LogIn;
