'use client';
import { useEffect, useState } from "react";
import { doc, onSnapshot, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem, Order, TableSessionData } from "@/types/common";


export const useListenSessionDetails = (tableSessionId: string) => {
    const [tableSessionDetails, setTableSessionDetails] = useState<TableSessionData | null>(null);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      const fetchTableSessionDetails = async () => {
        const sessionRef = doc(db, "tableSessions", tableSessionId);
  
        const unsubscribeSession = onSnapshot(sessionRef, (snapshot) => {
          if (snapshot.exists()) {
            const tableSessionDetails = { id: snapshot.id, ...snapshot.data() } as TableSessionData;
            setTableSessionDetails(tableSessionDetails);
            const restaurantId = tableSessionDetails.restaurantId;
            const orderIds = tableSessionDetails?.orders || [];
  
            // // Set up listeners for orders and order items
            // const orders: Order[] = [];
            // const unsubscribeOrders = orderIds.map((orderId: string) => {
            //   const orderItemsRef = collection(db, `restaurant/${restaurantId}/orders`);
            //   const q = query(orderItemsRef, where("orderId", "==", orderId));
  
            //   const unsubscribeOrderItems = onSnapshot(q, (querySnapshot) => {
            //     const items: OrderItem[] = [];
            //     querySnapshot.forEach((doc) => {
            //       items.push({ id: doc.id, ...doc.data() } as OrderItem);
            //     });
  
            //     // Update the orders array dynamically
            //     const existingOrderIndex = orders.findIndex((order) => order.id === orderId);
            //     if (existingOrderIndex !== -1) {
            //       orders[existingOrderIndex].items = items;
            //     } else {
            //       orders.push({ id: orderId, items });
            //     }
  
            //     setTableSessionDetails({ id: snapshot.id, orders, ...sessionData });
            //   });
  
            //   return unsubscribeOrderItems;
            // });
  
          //   return () => unsubscribeOrders.forEach((unsubscribe) => unsubscribe());
          // } else {
            // setTableSessionDetails(null);
          }
          
          setLoading(false);
        });
  
        return () => unsubscribeSession();
      };
  
      fetchTableSessionDetails();
    }, [tableSessionId]);
  
    return { tableSessionDetails, loading };
  };