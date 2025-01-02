'use client';

import useUpdateSessionInactivity from '@/hooks/session/useUpdateSessionInactivity';
import React from 'react';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';


interface TableSessionContextType {
  tableSessionId: string | null;
  setTableSessionId: (id: string | null) => void;
  restaurantId: string | null;
  setRestaurantId: (id: string | null) => void;
  sessionOrders: string[];
  setSessionOrders: React.Dispatch<React.SetStateAction<string[]>>;
  resetInactivityTimer: () => void;
}

const TableSessionContext = createContext<TableSessionContextType>({
  tableSessionId: null,
  setTableSessionId: () => { },
  restaurantId: null,
  setRestaurantId: () => { },
  sessionOrders: [],
  setSessionOrders: () => { },
  resetInactivityTimer: () => { },
});

const TableSessionProvider = ({ children }: { children: ReactNode }) => {
  const [tableSessionId, setTableSessionId] = useState<string | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [sessionOrders, setSessionOrders] = useState<string[]>([])
  const inactivityTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const updateSessionInactivity = useUpdateSessionInactivity()

  // Retrieve tableSessionId from localStorage on initial render
  useEffect(() => {
    const storedSessionId = localStorage.getItem('tableSessionId');
    if (storedSessionId) {
      setTableSessionId(storedSessionId);
    }
    const storedRestaurantId = localStorage.getItem('restaurantId');
    if (storedRestaurantId) {
      setRestaurantId(storedRestaurantId);
    }
  }, []);

  // Update localStorage whenever tableSessionId changes
  useEffect(() => {
    if (tableSessionId) {
      localStorage.setItem('tableSessionId', tableSessionId);
      resetInactivityTimer();
    } else {
      localStorage.removeItem('tableSessionId');
    }
  }, [tableSessionId]);

  useEffect(() => {
    if (restaurantId) {
      localStorage.setItem('restaurantId', restaurantId);
    } else {
      localStorage.removeItem('restaurantId');
    }
  }, [restaurantId]);

  useEffect(() => {
    if (sessionOrders) {
      localStorage.setItem('sessionOrders', JSON.stringify(sessionOrders));
    } else {
      localStorage.removeItem('sessionOrders');
    }
  }, [sessionOrders]);

  const startInactivityTimer = React.useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }

    inactivityTimerRef.current = setTimeout(() => {
      console.log("Customer inactive for 15 minutes");
      updateSessionInactivity(tableSessionId);

      // automatically restart the timer if no orders are placed in that session
      if (sessionOrders.length === 0)
        startInactivityTimer();
    }, 15 * 60 * 1000); // 15 minute trigger

  }, [tableSessionId, updateSessionInactivity]);

  const resetInactivityTimer = React.useCallback(() => {
    startInactivityTimer();
  }, [startInactivityTimer]);

  useEffect(() => {
    startInactivityTimer();

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, [startInactivityTimer]);


  return (
    <TableSessionContext.Provider value={{ tableSessionId, setTableSessionId, restaurantId, setRestaurantId, resetInactivityTimer, sessionOrders, setSessionOrders }}>
      {children}
    </TableSessionContext.Provider>
  );
};

export default TableSessionProvider;

export const useTableSession = () => useContext(TableSessionContext);
