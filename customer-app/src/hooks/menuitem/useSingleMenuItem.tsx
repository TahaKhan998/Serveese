import { useState, useEffect } from 'react';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { MenuItem } from "@/types/common";

const useSingleMenuItems = () => {
  const fetchMenuItemById = async (restId: string | undefined, itemId: string) => {
    if (!restId || !itemId) return null;

    try {
      const menuItemRef = doc(db, `restaurant/${restId}/menuItems/${itemId}`);
      const menuItemSnapshot = await getDoc(menuItemRef);

      if (menuItemSnapshot.exists()) {
        const data = menuItemSnapshot.data() as MenuItem;
        return {
          ...data,
          id: menuItemSnapshot.id,
          dateAdded:
            data.dateAdded instanceof Timestamp
              ? data.dateAdded.toDate()
              : data.dateAdded,
        };
      } else {
        console.log('No such menu item!');
        return null;
      }
    } catch (err) {
      console.error("Error fetching menu item:", err);
      return null;
    }
  };

  return fetchMenuItemById;
};

export default useSingleMenuItems;
