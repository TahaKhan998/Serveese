import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Earning } from "@/types/common";

const useAddEarning = () => {
  const addEarning = async (restId: string | undefined, newEarning: Omit<Earning, "id">) => {
    if (!restId) {
      return;
    }

    try {
      const earningRef = collection(db, `restaurant/${restId}/earning`);
      const docRef = await addDoc(earningRef, {
        ...newEarning,
        validUntil: newEarning.validUntil instanceof Date
          ? Timestamp.fromDate(newEarning.validUntil)
          : newEarning.validUntil,
      });

      return { id: docRef.id, ...newEarning } as Earning;
    } catch (err) {
      console.error(err);
    }
  };

  return addEarning;
};

export default useAddEarning;
