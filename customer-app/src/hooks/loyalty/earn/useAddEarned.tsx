import { collection, doc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Earning } from "@/types/common";

const useAddEarned = () => {
  const addEarned = async (customerId: string, earning: Earning, restId: string) => {
    try {
      const newEarnedRef = doc(collection(db, `users/${customerId}/earned`));

      const newEarned = {
        earningId: earning.id,
        restaurantId: restId,
        earningDate: Timestamp.now(),
      }
      await setDoc(newEarnedRef, newEarned);

      return newEarnedRef.id;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
  return addEarned;
};

export default useAddEarned;
