import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem, useListenOrderItemDetails } from "@/hooks/orderitem/useListenOrderItemDetails";

interface Order {
  id: string;
  customerId: string;
  orderItems: OrderItem[];
}

export const useListenOrderDetails = (restaurantId: string, orderId: string) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const orderRef = doc(db, `restaurant/${restaurantId}/orders`, orderId);

    const unsubscribe = onSnapshot(orderRef, async (snapshot) => {
      if (snapshot.exists()) {
        const orderData = snapshot.data();
        const orderItemIds = orderData.orderItemIds as string[];
        const customerId = orderData.customerId;

        const fetchOrderItems = async () => {
            const fetchedOrderItems: OrderItem [] = [];
            for (const orderItemId of orderItemIds) {
                const orderItemRef = doc(db, `restaurant/${restaurantId}/orderItems`, orderItemId);
                const orderItemSnapshot = await orderItemRef.get();
                if (orderItemSnapshot.exists()) {
                  const orderItem = { id: orderItemSnapshot.id, ...orderItemSnapshot.data() } as OrderItem;
                  fetchedOrderItems.push(orderItem);
                }                  
            }
            return fetchedOrderItems;
        };

        const orderItems = await fetchOrderItems();
        setOrder({ id: snapshot.id, customerId, orderItems });
      } else {
        console.log('order not found')
        setOrder(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId, orderId]);

  return { order, loading };
};
