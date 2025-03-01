import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { MenuItem } from "@/types/common";

const useMenuItem = () => {
  const fetchMenuItem = async (restId: string | undefined, menuItemId: string | undefined) => {
    if (!restId || !menuItemId) {
      console.error("Missing restId or menuItemId");
      return null;
    }
    try {
      const menuItemRef = doc(db, `restaurant/${restId}/menuItems`, menuItemId);
      const menuItemSnapshot = await getDoc(menuItemRef);

      const data = menuItemSnapshot.data() as MenuItem;
      const fetchedMenuItem: MenuItem = {
        ...data,
        id: menuItemSnapshot.id,
        dateAdded:
          data.dateAdded instanceof Timestamp ? data.dateAdded.toDate() : data.dateAdded,
      };
      
      return fetchedMenuItem;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  return fetchMenuItem;
};

export default useMenuItem;
