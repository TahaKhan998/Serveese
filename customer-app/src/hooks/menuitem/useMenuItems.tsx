
import { useState, useEffect } from 'react';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { MenuItem } from "@/types/common";

const useMenuItems = () => {
  const fetchMenuItems = async (restId: string | undefined) => {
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
      return fetchedMenuItems;
    } catch (err) {
      console.error(err);
    }
  };
  return fetchMenuItems;
};

export default useMenuItems;
