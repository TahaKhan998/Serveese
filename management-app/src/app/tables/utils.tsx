import { collection, doc, getDocs, addDoc, updateDoc, query, where, orderBy, limit, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Table, WaiterInfo, BriefWaiterInfo } from "@/types/common";


export const getWaiterWithLeastWorkload = async (restaurantId: string): Promise<BriefWaiterInfo | null> => {
  const waiterInfosCollection = collection(db, `restaurant/${restaurantId}/waiterInfos`);

  // Select the active waiter with the least workload
  const q = query(
    waiterInfosCollection,
    where("isActive", "==", true),
    orderBy("workload", "asc"),
    limit(1)
  );

  // Execute the query
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const waiterDoc = querySnapshot.docs[0];
    const { name, employeeId } = waiterDoc.data(); 
    return {
      employeeId,
      name,
    } as BriefWaiterInfo;
  }
  return null;
};

export const updateWaiterWorkload = async (
  restaurantId: string,
  employeeId: string,
  tableId: string,
  tableWorkload: number
): Promise<void> => {
  const waiterInfosCollection = collection(db, `restaurant/${restaurantId}/waiterInfos`);

  // Query to find the waiter by employeeId
  const q = query(waiterInfosCollection, where("employeeId", "==", employeeId));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const waiterDoc = querySnapshot.docs[0]; // Assuming employeeId is unique
    const waiterRef = doc(db, `restaurant/${restaurantId}/waiterInfos`, waiterDoc.id);
    const waiterData = waiterDoc.data() as WaiterInfo;

    // Update assignedTables array
    const updatedAssignedTables = [...waiterData.assignedTables];
    const tableIndex = updatedAssignedTables.findIndex((table) => table.tableId === tableId);

    if (tableIndex !== -1) {
      // Update workload if table already exists
      updatedAssignedTables[tableIndex].workload = tableWorkload;
    } else {
      // Add new table workload if it doesn't exist
      updatedAssignedTables.push({ tableId, workload: tableWorkload });
    }

    // Recalculate total workload
    const newWorkload = updatedAssignedTables.reduce((sum, table) => sum + table.workload, 0);

    // Update Firestore document
    await updateDoc(waiterRef, {
      assignedTables: updatedAssignedTables,
      workload: newWorkload,
    });

    console.log(`Updated workload for waiter ${employeeId}`);
  } else {
    console.log(`No waiter found with employeeId: ${employeeId}`);
  }
};

export const createTableSession = async (table: Table): Promise<string> => {
  try {
    const restaurantId = table.restaurantId;
    const waiter = getWaiterWithLeastWorkload(restaurantId);
    updateWaiterWorkload(restaurantId, waiter.employeeId, table.id, table.expectedWorkload.start);
    // Create a new session in the tableSessions collection
    const tableSessionsRef = collection(db, "tableSessions");
    const tableSessionRef = await addDoc(tableSessionsRef, {
      table: table,
      status: 'start',
      isActive: true,
      assignedTo: waiter,
      startedAt: serverTimestamp(),
      completedAt: null,
      customers: [],
      orders: []
    });

    // Return the session ID
    return tableSessionRef.id;
  } catch (error) {
    console.error("Error table creating session:", error);
    throw new Error("Could not create table session");
  }
};
