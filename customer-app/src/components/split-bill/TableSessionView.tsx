'use client';
import { useEffect, useState } from "react";
import { doc, onSnapshot, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem, Order, TableSessionData } from "@/types/common";
import { OrderView } from "@/components/split-bill/OrderView";

interface TableSessionViewProps {
  tableSessionId: string;
}

export const TableSessionView: React.FC<TableSessionViewProps> = ({ tableSessionId }) => {
  const [tableSession, setTableSession] = useState<TableSessionData | null>(null);
  const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      const tableSessionRef = doc(db, "tableSessions", tableSessionId);
  
        const unsubscribeTableSession = onSnapshot(tableSessionRef, (snapshot) => {
          if (snapshot.exists()) {
            const tableSessionData = { id: snapshot.id, ...snapshot.data() } as TableSessionData;
            setTableSession(tableSessionData);        
          }
          setLoading(false);
        });
  
        return () => unsubscribeTableSession();
    }, [tableSessionId]);
  
    return tableSession ? (
      <div>
        <h1>Session id: { tableSession.id }</h1>
        <h1>Restaurant: { tableSession.restaurantName }</h1>
        {tableSession.orders.map((orderId) => (
            <OrderView key={orderId} restaurantId={tableSession.restaurantId} orderId={orderId} />
        ))}
      </div>
    ) : (
      <h1>Loading session data...</h1>
    )
    ;
};