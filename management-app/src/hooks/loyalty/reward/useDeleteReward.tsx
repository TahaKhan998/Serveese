import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/app/firebase/config';

const useDeleteReward = () => {
  const deleteReward = async (restId: string | undefined, rewardId: string) => {
    if (!restId || !rewardId) return;
    
    try {
      const rewardRef = doc(db, `restaurant/${restId}/reward`, rewardId);
      await deleteDoc(rewardRef);
    } catch (err) {
      console.error(err);
    }
  };

  return deleteReward;
};

export default useDeleteReward;
