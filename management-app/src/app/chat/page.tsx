// src/app/chat/page.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useEmployeeList } from "@/hooks/employee/useEmployeeList";

export default function ChatIndexPage() {
  const router = useRouter();
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee!.restaurantId;

  // get everyone (excluding yourself) in the restaurant
  const list = useEmployeeList(restaurantId).filter(
    (e) => e.employeeID !== authEmployee!.employeeID
  );

  useEffect(() => {
    if (list.length > 0) {
      // replace so back‐button wont bounce you back here
      router.replace(`/chat/${list[0].employeeID}`);
    }
  }, [list, router]);

  // you could render a spinner here if you like
  return null;
}
