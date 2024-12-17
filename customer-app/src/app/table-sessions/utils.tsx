import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";

interface TableData {
  id: string;
  name: string;
  number: number;
  restaurantId: string;
  restaurantName: string;
}

export const createTableSession = async (tableData: TableData): Promise<string> => {
  try {
    // Create a new session in the tableSessions collection
    const tableSessionsRef = collection(db, "tableSessions");
    const tableSessionRef = await addDoc(tableSessionsRef, {
      restaurantId: tableData.restaurantId,
      restaurantName: tableData.restaurantName,
      tableId: tableData.id,
      tableName: tableData.name,
      tableNumber: tableData.number,
      isActive: true,
      startedAt: serverTimestamp(),
    });

    // Return the session ID
    return tableSessionRef.id;
  } catch (error) {
    console.error("Error table creating session:", error);
    throw new Error("Could not create table session");
  }
};
