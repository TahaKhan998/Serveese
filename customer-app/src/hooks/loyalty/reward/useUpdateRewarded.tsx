import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";

const useUpdateRewarded = () => {
  const updateRewarded = async (customerId: string, rewardedId: string) => {
    try {
      const rewardedRef = doc(db, `users/${customerId}/rewarded`, rewardedId);
      await updateDoc(rewardedRef, { used: true });
    } catch (error) {
      console.error(error);
    }
  };

  return updateRewarded;
};

export default useUpdateRewarded;
