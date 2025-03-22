import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Reward } from "@/types/common";

const useReward = () => {
    const fetchRewards = async (restId: string | undefined) => {
      try {
        const rewardRef = collection(db, `restaurant/${restId}/reward`);
        const rewardSnapshot = await getDocs(rewardRef);
  
        const fetchedRewards: Reward[] = rewardSnapshot.docs.map((doc) => {
          const data = doc.data() as Reward;
          return {
            ...data,
            id: doc.id,
          };
        });
        return fetchedRewards;
      } catch (err) {
        console.error(err);
      }
    };
    return fetchRewards;
  };
  
  export default useReward;
  