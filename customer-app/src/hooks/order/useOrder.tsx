import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Order } from "@/types/common";

const useOrder = () => {

  const getOrderByID = async (restId: string | undefined, orderId: string | undefined) => {
    try {
      const orderRef = collection(db, `restaurant/${restId}/orders`);
      const orderQuery = query(orderRef, where("id", "==", orderId));
      const orderSnapshot = await getDocs(orderQuery);


      const orders: Order[] = orderSnapshot.docs.map((doc) => {
        const data = doc.data() as Order;
        return data;
      })

      return orders[0];
    } catch (err) {
      console.error(err);
    }
  };
  return getOrderByID;
};

export default useOrder;

