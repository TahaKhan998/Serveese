import { doc, getDoc } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Restaurant } from "@/types/common";

const useRestaurant = () => {
  const fetchRestaurant = async (restId: string | undefined) => {
    try {
      const restaurantRef = doc(db, `restaurant/${restId}`);
      const restaurantSnapshot = await getDoc(restaurantRef);

      if (restaurantSnapshot.exists()) {
        const restaurantData = restaurantSnapshot.data() as Restaurant;
        return {
          ...restaurantData,
          id: restaurantSnapshot.id,
        };
      } else {
        return null;
      }
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  return fetchRestaurant;
};

export default useRestaurant;
