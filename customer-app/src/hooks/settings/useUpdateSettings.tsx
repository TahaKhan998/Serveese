import { collection, getDocs, query, limit, updateDoc } from "firebase/firestore";
import { auth, db } from "@/app/firebase/config";
import { updateProfile } from "firebase/auth";

const useUpdateSettings = () => {
  const updateSetting = async (
    customerId: string | undefined,
    propertyName: string,
    newValue: boolean | string | string[]
  ) => {
    try {
      if (!customerId) return;

      const settingsRef = collection(db, `users/${customerId}/settings`);
      const settingsQuery = query(settingsRef, limit(1));
      
      const settingsSnapshot = await getDocs(settingsQuery);
      const settingsDoc = settingsSnapshot.docs[0];

      if (settingsDoc) {
        const settingsDocRef = settingsDoc.ref;

        await updateDoc(settingsDocRef, {
          [propertyName]: newValue,
        });
      } else {
        console.error("Settings document not found");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return updateSetting;
};


const useUpdatePhotoURL = () => {
  const updatePhotoURL = async (photoURL: string) => {
    try {
      if (!auth.currentUser) return;
      await updateProfile(auth.currentUser, { photoURL });
    } catch (err) {
      console.error("Failed to update photoURL:", err);
    }
  };

  return updatePhotoURL;
};

export  { useUpdateSettings} ;
export { useUpdatePhotoURL };