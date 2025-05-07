import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useOrders = () => {
  const watchOrders = (
    restId: string | undefined,
    customerId: string | undefined,
    callback: (orders: Order[]) => void
  ) => {
    if (!restId || !customerId) return;

    try {
      const orderRef = collection(db, `restaurant/${restId}/orders`);
      const orderQuery = query(
        orderRef,
        where("customerId", "==", customerId),
        orderBy("receivedTime", "desc")
      );

      const unsubscribe = onSnapshot(orderQuery, (snapshot) => {
        const orders: Order[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];
        callback(orders);
      });

      return unsubscribe;
    } catch (err) {
      console.error(err);
    }
  };

  return watchOrders;
};

export default useOrders;