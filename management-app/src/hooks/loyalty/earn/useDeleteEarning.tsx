import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/app/firebase/config';

const useDeleteEarning = () => {
  const deleteEarning = async (restId: string | undefined, earningId: string) => {
    if (!restId || !earningId) return;
    
    try {
      const earningRef = doc(db, `restaurant/${restId}/earning`, earningId);
      await deleteDoc(earningRef);
    } catch (err) {
      console.error(err);
    }
  };

  return deleteEarning;
};

export default useDeleteEarning;
