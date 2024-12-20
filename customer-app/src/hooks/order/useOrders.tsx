import { collection, getDocs, query, Timestamp, where, orderBy } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useOrders = () => {

  const orders = async (restId: string | undefined, customerId: string | undefined) => {
    try {
      const orderRef = collection(db, `restaurant/${restId}/orders`);
      const orderQuery = query(
        orderRef,
        where("customerId", "==", customerId),
        orderBy("receivedTime", "desc")
      );
      const orderSnapshot = await getDocs(orderQuery);

      const orders: Order[] = orderSnapshot.docs.map((doc) => doc.data() as Order);
      return orders;
    } catch (err) {
      console.error(err);
    }
  };

  return orders;
};

export default useOrders;
