import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { MenuItem, Category } from "@/types/common";

const useMenuItemCategories = (restId: string | undefined, menuItems: MenuItem[]) => {
  const [menuItemCategories, setMenuItemCategories] = useState<(Category | null)[]>([])

  useEffect(() => {
    if (!restId || menuItems.length === 0) {
      return;
    }

    const fetchMenuItemCategories = async () => {
      try {
        const menuItemsCategories = await Promise.all(
          menuItems.map(async (item) => {
            if (!item.categoryId) {
              return null;
            }
            const categId = item.categoryId;
            const categoryRef = doc(db, `restaurant/${restId}/foodCategories/${categId}`);
            const categorySnapshot = await getDoc(categoryRef);
            if (categorySnapshot.exists()) {
              const categoryData = categorySnapshot.data() as Category;
              return categoryData;
            }
            return null;
          })
        );

        setMenuItemCategories(menuItemsCategories);
      } catch (err) {
        console.error("Error fetching categories for menu items:", err);
      }
    };

    fetchMenuItemCategories();
  }, [restId, menuItems]);

  return menuItemCategories;
};

export default useMenuItemCategories;
