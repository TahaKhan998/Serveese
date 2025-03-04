import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItemView } from "@/components/split-bill/OrderItemView";

interface Order {
  id: string;
  customerId: string;
  orderItemIds: string[];
}

interface OrderViewProps {
    restaurantId: string;
    orderId: string;
}

export const OrderView: React.FC<OrderViewProps> = ({ restaurantId, orderId }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const orderRef = doc(db, `restaurant/${restaurantId}/orders`, orderId);

    const unsubscribe = onSnapshot(orderRef, async (snapshot) => {
      if (snapshot.exists()) {
        const orderData = { id: snapshot.id, ...snapshot.data() } as Order;
        setOrder(orderData);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId, orderId]);

  return (
    order ? (
        <div>
            <h2> Order details</h2>
            <h3>Customer: { order.customerId }</h3>
            {order.orderItemIds.map((orderItemId) => (
                <OrderItemView key={orderItemId} restaurantId={restaurantId} orderItemId={orderItemId} />
            ))}
        </div>
    )
    : <h2>Getting order details...</h2>  
  );
};
