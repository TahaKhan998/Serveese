import { collection, getDocs, Timestamp, query, where, } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Earned } from "@/types/common";

const useCustomerEarned = () => {
    const fetchCustomerEarned = async (customerId: string | undefined, restId: string | undefined) => {
      try {
        const earningRef = collection(db, `users/${customerId}/earned`);
        const earnedQuery = query(earningRef, where("restaurantId", "==", restId));

        const earnedSnapshot = await getDocs(earnedQuery);
          
        const fetchedCustomerEarned: Earned[] = earnedSnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            ...data,
            id: doc.id,
            earningDate:
              data.earningDate instanceof Timestamp
                ? data.earningDate.toDate()
                : data.earningDate,
          }  as Earned;
        });
        return fetchedCustomerEarned;
      } catch (err) {
        console.error(err);
      }
    };
    return fetchCustomerEarned;
  };
  
  export default useCustomerEarned;
  