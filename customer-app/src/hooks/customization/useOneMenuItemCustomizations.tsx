import { useState, useEffect } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { MenuItem, Customization, CustomizationOption } from "@/types/common";

const useOneMenuItemCustomizations = (restId: string | undefined, menuItem: MenuItem | undefined) => {
  const [menuItemCustomizations, setMenuItemCustomizations] = useState<Customization[]>([]);

  useEffect(() => {
    if (!restId || !menuItem || !menuItem.customizationIds || menuItem.customizationIds.length === 0) {
      setMenuItemCustomizations([]);
      return;
    }

    const fetchMenuItemCustomizations = async () => {
      try {
        const customizationPromises = menuItem.customizationIds.map(async (custId) => {
          const customizationRef = doc(db, `restaurant/${restId}/customizations/${custId}`);
          const customizationSnapshot = await getDoc(customizationRef);

          if (customizationSnapshot.exists()) {
            const customizationData = customizationSnapshot.data() as Customization;

            const optionsRef = collection(db, `restaurant/${restId}/customizations/${custId}/options`);
            const optionsSnapshot = await getDocs(optionsRef);

            const options = optionsSnapshot.docs.map((optionDoc) => ({
              id: optionDoc.id,
              ...optionDoc.data(),
            })) as CustomizationOption[];

            return {
              ...customizationData,
              id: custId,
              options,
            };
          }
          return null;
        });

        const customizations = (await Promise.all(customizationPromises)).filter((cust) => cust !== null) as Customization[];
        setMenuItemCustomizations(customizations);
      } catch (err) {
        console.error("Error fetching customizations for the menu item:", err);
      }
    };

    fetchMenuItemCustomizations();
  }, [restId, menuItem]);

  return menuItemCustomizations;
};

export default useOneMenuItemCustomizations;
