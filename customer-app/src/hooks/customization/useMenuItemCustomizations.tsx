import { useState, useEffect } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { MenuItem, Customization, CustomizationOption } from "@/types/common";

const useMenuItemCustomizations = (restId: string | undefined, menuItems: MenuItem[]) => {
  const [menuItemCustomizations, setMenuItemCustomizations] = useState<(Customization[])[]>([])

  useEffect(() => {
    if (!restId || menuItems.length === 0) {
      return;
    }

    const fetchMenuItemCustomizations = async () => {
      try {
        const menuItemsCustomizations = await Promise.all(
          menuItems.map(async (item) => {
            if (!item.customizationIds || item.customizationIds.length === 0) {
              return [];
            }
            const customizationPromises = item.customizationIds.map(async (custId) => {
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

            const customizations = (await Promise.all(customizationPromises)).filter((cust) => cust !== null);
            return customizations as Customization[];
          })
        );

        setMenuItemCustomizations(menuItemsCustomizations);
      } catch (err) {
        console.error("Error fetching customizations for menu items:", err);
      }
    };

    fetchMenuItemCustomizations();
  }, [restId, menuItems]);

  return menuItemCustomizations;
};

export default useMenuItemCustomizations;