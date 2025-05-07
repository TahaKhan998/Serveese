"use client";

import LogInForm from "@/components/LogInForm";

const LogIn: React.FC = () => {
  return (
    <div className="flex h-screen"> 

      <div
        className="w-1/2 flex flex-col items-center justify-center text-white relative p-4 sm:p-6 lg:p-8 overflow-hidden" 
        style={{
          backgroundImage: "url('/login-bg.png')", 
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute top-4 left-4 md:top-6 md:left-6 lg:top-8 lg:left-8">
          <img src="../logo_horizontal_transparent.png" alt="Logo" className="w-28 sm:w-32 md:w-36 lg:w-40" /> 
        </div>

        <div className="text-center px-2 sm:px-4">
          <h2 className="text-xl sm:text-2xl md:text-2xl lg:text-3xl font-bold mb-3 sm:mb-4"> 
            Welcome Management Dashboard
          </h2>

        </div>
      </div>

      <div className="w-1/2 flex flex-col items-center justify-center bg-white p-4 sm:p-6 md:p-8 overflow-y-auto"> 
        
        <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-lg"> 
          
          <div className="mb-4 md:mb-6 p-3 sm:p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 rounded shadow-md">
            <h3 className="text-xs sm:text-sm md:text-base font-semibold mb-1 sm:mb-2 flex items-center">
              <span className="mr-1 sm:mr-2 text-base md:text-lg">🔑</span>Demo Credentials
            </h3>

            <div className="mb-2 sm:mb-3">
              <h4 className="font-semibold text-xs sm:text-sm mb-0.5 sm:mb-1">Manager</h4>
              <p className="text-xs sm:text-sm">
                <strong>Username:</strong> <span className="font-mono">MNG100</span>
              </p>
              <p className="text-xs sm:text-sm">
                <strong>Password:</strong> <span className="font-mono">mypassword78</span>
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-xs sm:text-sm mb-0.5 sm:mb-1">Employee</h4>
              <p className="text-xs sm:text-sm">
                <strong>Username:</strong> <span className="font-mono">EMP100</span>
              </p>
              <p className="text-xs sm:text-sm">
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
