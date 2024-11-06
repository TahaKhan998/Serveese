"use client"

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUserAuth } from "@/contexts/UserAuthContext";
import GradientCircularProgress from "./LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, isLoaded } = useUserAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoaded) {
      if (!user && pathname !== "/login") {
        router.replace("/login");
      } else if (user && pathname === "/login") {
        router.replace("/");
      }
    }
  }, [user, isLoaded, pathname, router]);


  if (!isLoaded) {
    return <GradientCircularProgress/>;
  }

  if (!user && pathname !== "/login") {
    return null;
  }

  if (user && pathname === "/login") {
    return null;
  }

  return <>{children}</>;

}

export default ProtectedRoute;