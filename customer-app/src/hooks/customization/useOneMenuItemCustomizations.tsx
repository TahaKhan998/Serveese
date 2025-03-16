import { useState, useEffect } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { MenuItem, Customization, CustomizationOption } from "@/types/common";

const useOneMenuItemCustomizations = () => {

  const fetchMenuItemCustomizations = async (restId: string | undefined, menuItem: MenuItem | { name: any; customizationIds: any; } |undefined) => {
    if (!restId || !menuItem || !menuItem.customizationIds || menuItem.customizationIds.length === 0)
      return;
    try {
      const customizationPromises = menuItem.customizationIds.map(async (custId : any) => {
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
      return customizations
    } catch (err) {
      console.error("Error fetching customizations for the menu item:", err);
    }
  };

  return fetchMenuItemCustomizations;
};

export default useOneMenuItemCustomizations;
