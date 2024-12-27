'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';


interface TableSessionContextType {
  tableSessionId: string | null;
  setTableSessionId: (id: string | null) => void;
  restaurantId: string | null;
  setRestaurantId: (id: string | null) => void;
}

const TableSessionContext = createContext<TableSessionContextType>({
  tableSessionId: null,
  setTableSessionId: () => { },
  restaurantId: null,
  setRestaurantId: () => { },
});

const TableSessionProvider = ({ children }: { children: ReactNode }) => {
  const [tableSessionId, setTableSessionId] = useState<string | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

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

  return (
    <TableSessionContext.Provider value={{ tableSessionId, setTableSessionId, restaurantId, setRestaurantId }}>
      {children}
    </TableSessionContext.Provider>
  );
};

export default TableSessionProvider;

export const useTableSession = () => useContext(TableSessionContext);
