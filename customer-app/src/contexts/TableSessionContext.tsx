'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';


interface TableSessionContextType {
  tableSessionId: string | null;
  setTableSessionId: (id: string | null) => void;
}

const TableSessionContext = createContext<TableSessionContextType>({
  tableSessionId: null,
  setTableSessionId: () => {},
});

const TableSessionProvider = ({ children }: { children: ReactNode }) => {
  const [tableSessionId, setTableSessionId] = useState<string | null>(null);

  // Retrieve tableSessionId from localStorage on initial render
  useEffect(() => {
    const storedSessionId = localStorage.getItem('tableSessionId');
    if (storedSessionId) {
      setTableSessionId(storedSessionId);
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

  return (
    <TableSessionContext.Provider value={{ tableSessionId, setTableSessionId }}>
      {children}
    </TableSessionContext.Provider>
  );
};

export default TableSessionProvider;

export const useTableSession = () => useContext(TableSessionContext);
