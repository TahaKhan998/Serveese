import { db } from '@/app/firebase/config';
import { Table } from '@/types/common';
import { doc, onSnapshot } from 'firebase/firestore';
import { useState, useEffect } from 'react';


export const useTable = (tableId: string) => {
    const [table, setTable] = useState<Table | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let unsubscribe = () => {};

        const fetchTable = () => {
            // Reference to the specific table document by tableId
            const tableRef = doc(db, 'tables', tableId);

            unsubscribe = onSnapshot(tableRef, (docSnapshot) => {
                if (docSnapshot.exists()) {
                    setTable({
                        id: docSnapshot.id,
                        ...docSnapshot.data(),
                    } as Table);
                } else {
                    setError('Table not found');
                }
            }, (err) => {
                setError('Failed to fetch table');
            });

            setLoading(false);
        };

        if (tableId) {
            fetchTable();
        }

        return () => unsubscribe();
    }, [tableId]);

    return { table, loading, error };
};
