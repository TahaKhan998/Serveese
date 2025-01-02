import { db } from "@/app/firebase/config";
import { doc, updateDoc } from "firebase/firestore";

const useUpdateSessionInactivity = () => {

  const updateSessionInactivity = async (tableSessionId: string | null) => {
    if (!tableSessionId)
      return
    try {
      const sessionRef = doc(db, "tableSessions", tableSessionId);
      await updateDoc(sessionRef, {
        inactivityCheck: true,
      });
    } catch (err) {
      console.error("Error updating session:", err);
    }
  };

  return updateSessionInactivity
}

export default useUpdateSessionInactivity