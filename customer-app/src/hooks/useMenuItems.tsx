
import { useState, useEffect } from 'react';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { MenuItem } from "@/types/common";

const useMenuItems = (restId: string | undefined) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (!restId) {
      return;
    }

    const fetchMenuItems = async () => {
      try {
        const menuItemRef = collection(db, `restaurant/${restId}/menuItems`);
        const menuItemSnapshot = await getDocs(menuItemRef);

        const fetchedMenuItems: MenuItem[] = menuItemSnapshot.docs.map((doc) => {
          const data = doc.data() as MenuItem;
          return {
            ...data,
            id: doc.id,
            dateAdded:
              data.dateAdded instanceof Timestamp
                ? data.dateAdded.toDate()
                : data.dateAdded,
          };
        });
        console.log("menu items:", fetchedMenuItems)
        setMenuItems(fetchedMenuItems);
      } catch (err) {
        console.error(err);
      }
    };

    fetchMenuItems();
  }, [restId]);

  return menuItems;
};

export default useMenuItems;
