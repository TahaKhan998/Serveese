import { db } from '@/app/firebase/config';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { Table } from '@/types/common';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useState, useEffect } from 'react';

export const useTables = () => {
    const { authEmployee, isLoaded } = useUserAuth();
    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = () => {}; // Default empty function for cleanup

        const fetchTables = () => {
            try {
                if (!authEmployee) return;

                const restaurantId = authEmployee.restaurantId;
                const q = query(
                    collection(db, 'tables'),
                    where('restaurantId', '==', restaurantId)
                );

                // Use onSnapshot for real-time updates
                const unsubscribe = onSnapshot(q, (snapshot) => {
                    const data = snapshot.docs.map((doc) => ({
                        id: doc.id,
                        ...doc.data(),
                    })) as Table[];

                    setTables(data); // Update tables when data changes
                }, (err) => {
                    setError('Failed to fetch tables');
                    setLoading(false);
                });

                setLoading(false); // Set loading to false once setup is complete

            } catch (err) {
                setError('Failed to fetch tables');
                setLoading(false);
            }
        };

        if (isLoaded && authEmployee) {
            fetchTables();
        }

        return () => unsubscribe(); // Cleanup on unmount or dependency change
    }, [authEmployee, isLoaded]);

    return { tables, loading, error };
};
