import { collection, doc, setDoc, getDocs, query, where, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";

const useAddOrUpdateLoyalty = () => {
  const addOrUpdateLoyalty = async (customerId: string, points: number, restId: string) => {
    try {
      const loyaltyRef = collection(db, `users/${customerId}/loyalty`);
      const loyaltyQuery = query(loyaltyRef, where("restaurantId", "==", restId));
      const loyaltySnapshot = await getDocs(loyaltyQuery);

      if (!loyaltySnapshot.empty) {
        const loyaltyDoc = loyaltySnapshot.docs[0];
        const currentPoints = loyaltyDoc.data().totalPoints || 0;
        await updateDoc(doc(db, `users/${customerId}/loyalty`, loyaltyDoc.id), {
          totalPoints: currentPoints + points,
        });
      } else {
        const newLoyaltyRef = doc(loyaltyRef);
        const newLoyalty = {
          restaurantId: restId,
          totalPoints: points,
        };
        await setDoc(newLoyaltyRef, newLoyalty);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  return addOrUpdateLoyalty;
};

export default useAddOrUpdateLoyalty;
