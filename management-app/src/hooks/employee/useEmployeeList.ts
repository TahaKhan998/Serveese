// src/hooks/employee/useEmployeeList.ts
import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import type { Employee } from "@/types/common";

export function useEmployeeList(restaurantId: string): Employee[] {
  const [list, setList] = useState<Employee[]>([]);

  useEffect(() => {
    const load = async () => {
      const col = collection(db, "employee");
      // only filter by restaurantId—no longer by isEmployee
      const q = query(col, where("restaurantId", "==", restaurantId));
      const snap = await getDocs(q);
      setList(snap.docs.map((d) => d.data() as Employee));
    };
    load();
  }, [restaurantId]);

  return list;
}
