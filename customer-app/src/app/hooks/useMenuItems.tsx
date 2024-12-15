
import { useState, useEffect } from 'react';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { MenuItem } from "@/types/common";

const useMenuItems = (restId: string | undefined) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!restId) {
      setError('Restaurant ID is undefined');
      return;
    }

    const fetchMenuItems = async () => {
      setLoading(true);
      setError(null);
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

        setMenuItems(fetchedMenuItems);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch menu items');
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [restId]);

  return { menuItems, error, loading };
};

export default useMenuItems;
