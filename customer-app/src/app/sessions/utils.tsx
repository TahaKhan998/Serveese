import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";

interface TableData {
  id: string;
  name: string;
  number: number;
  restaurantId: string;
  restaurantName: string;
}

export const createSession = async (tableData: TableData): Promise<string> => {
  try {
    // Create a new session in the tableSessions collection
    const sessionsRef = collection(db, "tableSessions");
    const sessionRef = await addDoc(sessionsRef, {
      restaurantId: tableData.restaurantId,
      restaurantName: tableData.restaurantName,
      tableId: tableData.id,
      tableName: tableData.name,
      tableNumber: tableData.number,
      isActive: true,
      startedAt: serverTimestamp(),
    });

    // Return the session ID
    return sessionRef.id;
  } catch (error) {
    console.error("Error creating session:", error);
    throw new Error("Could not create session");
  }
};
