import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Earning } from "@/types/common";

const useEarning = () => {
    const fetchEarnings = async (restId: string | undefined) => {
      try {
        const earningRef = collection(db, `restaurant/${restId}/earning`);
        const earningSnapshot = await getDocs(earningRef);
  
        const fetchedEarnings: Earning[] = earningSnapshot.docs.map((doc) => {
          const data = doc.data() as Earning;
          return {
            ...data,
            id: doc.id,
            validUntil:
              data.validUntil instanceof Timestamp
                ? data.validUntil.toDate()
                : data.validUntil,
          };
        });
        return fetchedEarnings;
      } catch (err) {
        console.error(err);
      }
    };
    return fetchEarnings;
  };
  
  export default useEarning;
  