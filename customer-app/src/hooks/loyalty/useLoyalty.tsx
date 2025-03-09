import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Loyalty } from "@/types/common";

const useLoyalty = () => {
    const fetchLoyalty = async (customerId: string, restId: string | undefined) => {
      try {
        const loyaltyRef = collection(db, `users/${customerId}/loyalty`);
        const loyaltyQuery = query(loyaltyRef, where("restaurantId", "==", restId));
        const loyaltySnapshot = await getDocs(loyaltyQuery);
        if (!loyaltySnapshot.empty) {
            const loyaltyDoc = loyaltySnapshot.docs[0];
            return {
                id: loyaltyDoc.id,
                ...loyaltyDoc.data()
            } as Loyalty;
        } else {
            return null;
        }
      } catch (err) {
        console.error(err);
      }
    };
    return fetchLoyalty;
  };
  
  export default useLoyalty;
  