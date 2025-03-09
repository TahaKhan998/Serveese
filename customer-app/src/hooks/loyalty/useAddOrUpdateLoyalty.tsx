import { collection, doc, setDoc, getDocs, query, where, updateDoc, getDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Loyalty } from "@/types/common";

const useAddOrUpdateLoyalty = () => {
  const addOrUpdateLoyalty = async (customerId: string, points: number, restId: string): Promise<Loyalty | null> => {
    try {
      const loyaltyRef = collection(db, `users/${customerId}/loyalty`);
      const loyaltyQuery = query(loyaltyRef, where("restaurantId", "==", restId));
      const loyaltySnapshot = await getDocs(loyaltyQuery);
      let loyaltyId: string;

      if (!loyaltySnapshot.empty) {
        const loyaltyDoc = loyaltySnapshot.docs[0];
        const currentPoints = loyaltyDoc.data().totalPoints || 0;
        loyaltyId = loyaltyDoc.id;

        await updateDoc(doc(loyaltyRef, loyaltyId), {
          totalPoints: currentPoints + points,
        });
      } else {
        const newLoyaltyRef = doc(loyaltyRef);
        loyaltyId = newLoyaltyRef.id;

        const newLoyalty = {
          restaurantId: restId,
          totalPoints: points,
        };
        await setDoc(newLoyaltyRef, newLoyalty);
      }

      const updatedLoyaltyDoc = await getDoc(doc(loyaltyRef, loyaltyId));
      if (updatedLoyaltyDoc.exists()) {
        return { id: updatedLoyaltyDoc.id, ...updatedLoyaltyDoc.data() } as Loyalty;
      }

      return null;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  return addOrUpdateLoyalty;
};

export default useAddOrUpdateLoyalty;
