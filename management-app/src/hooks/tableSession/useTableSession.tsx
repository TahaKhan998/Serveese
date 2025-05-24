import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/app/firebase/config';
import { TableSessionData } from '@/types/common';

const useTableSession = () => {
  const getTableSessionByID = async (sessionId: string) => {
    try {
      const sessionRef = doc(db, 'tableSessions', sessionId);
      const sessionSnapshot = await getDoc(sessionRef);

      if (sessionSnapshot.exists()) {
        const session = sessionSnapshot.data() as TableSessionData;
        return session;
      } else {
        return null;
      }
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  return getTableSessionByID;
};

export default useTableSession;
