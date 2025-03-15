import { collection, addDoc } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Reward } from "@/types/common";

const useAddReward = () => {
  const addReward = async (restId: string | undefined, newReward: Omit<Reward, "id">) => {
    if (!restId) {
      return;
    }

    try {
      const rewardRef = collection(db, `restaurant/${restId}/reward`);
      const docRef = await addDoc(rewardRef, newReward);

      return { id: docRef.id, ...newReward };
    } catch (err) {
      console.error(err);
    }
  };

  return addReward;
};

export default useAddReward;
