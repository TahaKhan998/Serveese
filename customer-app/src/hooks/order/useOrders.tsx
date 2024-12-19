import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { Order } from "@/types/common";

const useOrders = () => {

  const orders = async (restId: string | undefined, customerId: string | undefined) => {
    try {
      const orderRef = collection(db, `restaurant/${restId}/orders`);
      const orderQuery = query(orderRef, where("customerId", "==", customerId));
      const orderSnapshot = await getDocs(orderQuery);


      const orders: Order[] = orderSnapshot.docs.map((doc) => {
        const data = doc.data() as Order;
        return data;
      })
        .sort((a, b) => {
          const timeA = a.receivedTime instanceof Timestamp ? a.receivedTime.toMillis() : a.receivedTime.getTime();
          const timeB = b.receivedTime instanceof Timestamp ? b.receivedTime.toMillis() : b.receivedTime.getTime();
          return timeB - timeA;
        });
      return orders;
    } catch (err) {
      console.error(err);
    }
  };
  return orders;
};

export default useOrders;

