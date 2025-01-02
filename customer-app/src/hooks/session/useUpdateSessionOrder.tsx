import { db } from "@/app/firebase/config";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";

const useUpdateSessionOrder = () => {
  const updateSessionOrder = async (tableSessionId: string, orderId: string) => {
    try {
      const sessionRef = doc(db, "tableSessions", tableSessionId);
      await updateDoc(sessionRef, {
        orders: arrayUnion(orderId),
      });
    } catch (err) {
      console.error("Error adding order:", err);
    }
  };

  return updateSessionOrder
}

export default useUpdateSessionOrder