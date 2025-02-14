import { useEffect, useState } from "react";
import { doc, onSnapshot, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";


export interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    selectedBy?: string; // customerId
    paidBy?: string; // customerId
    paidAt?: Timestamp;
}

export const useListenOrderItemDetails = (restaurantId: string, orderItemId: string) => {
  const [orderItem, setOrderItem] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const orderItemsRef = doc(db, `restaurant/${restaurantId}/orderItems`, orderItemId);

    const unsubscribe = onSnapshot(orderItemsRef, (snapshot) => {
        if (snapshot.exists()) {
             
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [orderItemId]);

  return { orderItem, loading };
};