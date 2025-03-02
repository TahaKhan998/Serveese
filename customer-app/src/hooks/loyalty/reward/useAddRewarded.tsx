import { collection, doc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Reward, Rewarded } from "@/types/common";

const useAddRewarded = () => {
  const addRewarded = async (customerId: string, reward: Reward, restId: string) => {
    try {
      const newRewardedRef = doc(collection(db, `users/${customerId}/rewarded`));

      const newRewarded = {
        rewardId: reward.id,
        restaurantId: restId,
        rewardDate: Timestamp.now(),
        menuItemName: reward.menuItemName,
        used: false,
      }
      await setDoc(newRewardedRef, newRewarded);

      return newRewardedRef.id;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
  return addRewarded;
};

export default useAddRewarded;
