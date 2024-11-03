"use client";

import LogInForm from "@/components/LogInForm"
import { useRouter } from "next/navigation";


const LogIn: React.FC = () => {
  const router = useRouter();

  const handleSignUp = () => {
    router.push("/signup");
  };


  return (
    <div>
      <div className="max-w-md mx-auto p-4 bg-white rounded-lg shadow-md">
        <h1>Welcome Back!</h1>
        <p>Enter your personal details to use all site features.</p>
        <LogInForm />
        <div>
          <p onClick={handleSignUp}>Sign Up Instead.</p>
        </div>
      </div>
    </div>
  );
}
export default LogIn;