import { useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { useAuth } from "@/contexts/AuthContext";

export interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    selectedBy?: string; // customerId
    paidBy?: string; // customerId
    paidAt?: Timestamp;
}

interface OrderItemViewProps {
  restaurantId: string;
  orderItemId: string;
}

export const OrderItemView: React.FC<OrderItemViewProps> = ({ restaurantId, orderItemId }) => {
  const [orderItem, setOrderItem] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const orderItemRef = doc(db, `restaurant/${restaurantId}/orderItems`, orderItemId);

    const unsubscribe = onSnapshot(orderItemRef, (snapshot) => {
        if (snapshot.exists()) {
          const orderItemData = { id: snapshot.id, ...snapshot.data() } as OrderItem;
          setOrderItem(orderItemData);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId, orderItemId]);

  const handleSelection = async () => {
    const orderItemRef = doc(db, `restaurant/${restaurantId}/orderItems`, orderItemId);
      await updateDoc(orderItemRef, { selectedBy: user? user.displayName : 'test' }); 
  };

  return (
    orderItem ? (
      <div>
        <h3>Name: { orderItem.name }</h3>
        <h3>Price: { orderItem.price }</h3>
        <h3>Quantity: { orderItem.quantity }</h3>
        <h3>Selected by: { orderItem.selectedBy }</h3>
        <h3>Paid by: { orderItem.paidBy }</h3>
        <input
          type="checkbox"
          value={orderItem.id}
          checked={!!orderItem.selectedBy}
          onChange={() => handleSelection()}
        />
      </div>
    )
    : 
      <h1>Getting order item...</h1>
  );
};