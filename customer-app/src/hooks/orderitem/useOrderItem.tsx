import { doc, getDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem } from "@/types/common";

const useOrderItem = () => {
  const getOrderItem = async (restId: string, orderItemId: string) => {
    try {
      const orderItemRef = doc(db, `restaurant/${restId}/orderItems`, orderItemId);
      const orderItemSnapshot = await getDoc(orderItemRef);

      if (orderItemSnapshot.exists()) {
        const order = orderItemSnapshot.data() as OrderItem;
        return order;
      } else {
        console.log("No such order item!");
        return null;
      }
    } catch (err) {
      console.error(err);
    }
  };

  return getOrderItem;
};

export default useOrderItem;
