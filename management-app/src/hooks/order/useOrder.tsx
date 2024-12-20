import { doc, getDoc } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Order } from "@/types/common";

const useOrder = () => {

  const getOrderByID = async (restId: string, orderId: string) => {
    try {
      const orderRef = doc(db, `restaurant/${restId}/orders`, orderId);
      const orderSnapshot = await getDoc(orderRef);

      if (orderSnapshot.exists()) {
        const order = orderSnapshot.data() as Order;
        return order;
      } else {
        console.log("No such order!");
        return null;
      }
    } catch (err) {
      console.error(err);
    }
  };
  return getOrderByID;
};

export default useOrder;

