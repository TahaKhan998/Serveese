"use client"

import LogOutButton from "@/components/LogOutButton";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  return (
    <div>
      index
      <LogOutButton />
      <div onClick={() => router.push("/register")}>
        Click to register a new employee.
      </div>
    </div>
  );
}
