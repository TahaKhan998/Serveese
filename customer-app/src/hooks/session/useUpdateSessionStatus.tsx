import { db } from "@/app/firebase/config";
import { Order, TableSessionData } from "@/types/common";
import {
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";


export const useUpdateSessionStatus = async (sessionId: string) => {
    const sessionRef = doc(db, "tableSessions", sessionId);
    const sessionSnap = await getDoc(sessionRef);
    if (!sessionSnap.exists()) return;
  
    const sessionData = { id: sessionSnap.id, ...sessionSnap.data() } as TableSessionData;
    const orders: string[] = sessionData.orders || [];
  
    let allOrdersPaid = true;
  
    for (const orderId of orders) {
      const orderRef = doc(db, `restaurant/${sessionData.restaurantId}/orders`, orderId);
      const orderSnap = await getDoc(orderRef);
      if (!orderSnap.exists()) {
        allOrdersPaid = false;
        continue;
      }
  
      const orderData = { id: orderSnap.id, ...orderSnap.data() } as Order;
      const orderItemIds: string[] = orderData.orderItemIds || [];
  
      const orderItemStatuses = await Promise.all(
        orderItemIds.map(async (itemId) => {
          const itemSnap = await getDoc(doc(db, `restaurant/${sessionData.restaurantId}/orderItems`, itemId));
          return itemSnap.exists() && itemSnap.data().isPaid === true;
        })
      );
  
      const allItemsPaid = !orderItemStatuses.includes(false);
  
      if (allItemsPaid) {
        await updateDoc(orderRef, { isPaid: true });
      } else {
        allOrdersPaid = false;
      }
    }
  
    if (allOrdersPaid) {
      await updateDoc(sessionRef, { isPaid: true, isActive: false });
    }
  };