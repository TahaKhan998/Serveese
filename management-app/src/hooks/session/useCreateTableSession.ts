import { doc, getDoc, getDocs, addDoc, updateDoc, collection, query, where, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Table } from '@/types/common';
import { Employee } from "@/types/common";

export const useSmartTableAssignment = async (
  table: Table
): Promise<{ assignedEmployeeId: string; assignedEmployeeName: string }> => {
  if (table.defaultEmployeeId && table.defaultEmployeeName) {
    return {
      assignedEmployeeId: table.defaultEmployeeId,
      assignedEmployeeName: table.defaultEmployeeName,
    };
  }

  const restId = table.restaurantId;

  // Query available employees
  const employeeQuery = query(
    collection(db, "employee"),
    where("restaurantId", "==", restId),
    where("employeeRole.isEmployee", "==", true),
    where("employeeStatus", "in", ["available", "serving"])
  );

  const employeeSnapshot = await getDocs(employeeQuery);
  const employees = employeeSnapshot.docs.map((doc) => ({
                    employeeID: doc.id,
                    ...doc.data(),
                })) as Employee[];
  
  const workloads: [number, string, string][] = [];

  for (const emp of employees) {
    const tablesQuery = query(
      collection(db, "tables"),
      where("assignedEmployeeId", "==", emp.employeeID),
      where("currentTableSessionId", "!=", null)
    );

    const tablesSnapshot = await getDocs(tablesQuery);

    let workload = 0;
    
    tablesSnapshot.forEach((tableDoc) => {
      const t = tableDoc.data() as Table;
      const weight = t.expectedWorkWeight?.[t.status as keyof typeof t.expectedWorkWeight] ?? 3;
      workload += weight * (t.capacity || 1);
    });

    workloads.push([workload, emp.employeeID, emp.employeeName]);
  }

  workloads.sort((a, b) => a[0] - b[0]);
  console.log(workloads)
  return {
    assignedEmployeeId: workloads[0][1],
    assignedEmployeeName: workloads[0][2],
  };
};


export const createTableSession = async (tableData: Table): Promise<string> => {

  try {
    // Employee: use default or auto assign
    const { assignedEmployeeId, assignedEmployeeName } = await useSmartTableAssignment(tableData);

    // Create a new session in the tableSessions collection
    const tableSessionsRef = collection(db, "tableSessions");
    const tableSessionRef = await addDoc(tableSessionsRef, {
      restaurantId: tableData.restaurantId,
      restaurantName: tableData.restaurantName,
      tableId: tableData.id,
      tableName: tableData.name,
      // tableNumber: tableData.number,
      isActive: true,
      startedAt: serverTimestamp(),
      assignedEmployeeId,
      assignedEmployeeName
    });

    // Update table details
    const tableRef = doc(db, "tables", tableData.id);
    await updateDoc(tableRef, {
      status: "start",
      currentTableSessionId: tableSessionRef.id,
      assignedEmployeeId,
      assignedEmployeeName
    });

    // Return the session ID
    return tableSessionRef.id;
  } catch (error) {
    console.error("Error table creating session:", error);
    throw new Error("Could not create table session");
  }
};
