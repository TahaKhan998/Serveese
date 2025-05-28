import { collection, getDocs } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Settings } from "@/types/common";

const useSettings = () => {
  const fetchSettings = async (customerId: string | undefined) => {
    try {
      if (!customerId) return;

      const settingRef = collection(db, `users/${customerId}/settings`);

      const settingSnapshot = await getDocs(settingRef);

      if (!settingSnapshot.empty) {
        const settingDoc = settingSnapshot.docs[0];
        const data = settingDoc.data();
        
        const fetchedSettings: Settings = {
          darkMode: data.darkMode || false,
          loyaltyOffers: data.loyaltyOffers || false,
          orderUpdates: data.orderUpdates || false,
          showCalories: data.showCalories || false,
        };

        return fetchedSettings;
      } else {
        console.error("Settings document not found");
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    }
  };

  return fetchSettings;
};

export default useSettings;
