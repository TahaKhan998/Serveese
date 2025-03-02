import { collection, getDocs, Timestamp, query, where, } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Rewarded } from "@/types/common";

const useCustomerRewarded = () => {
    const fetchCustomerRewarded = async (customerId: string | undefined, restId: string | undefined) => {
      try {
        const rewardingRef = collection(db, `users/${customerId}/rewarded`);
        const rewardedQuery = query(rewardingRef,
                                    where("restaurantId", "==", restId),
                                    where("used", "==", false));

        const rewardedSnapshot = await getDocs(rewardedQuery);
          
        const fetchedCustomerRewarded: Rewarded[] = rewardedSnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            ...data,
            id: doc.id,
            rewardDate:
              data.rewardDate instanceof Timestamp
                ? data.rewardDate.toDate()
                : data.rewardDate,
          } as Rewarded;
        });
        return fetchedCustomerRewarded;
      } catch (err) {
        console.error(err);
      }
    };
    return fetchCustomerRewarded;
  };
  
  export default useCustomerRewarded;
  