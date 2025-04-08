import { db } from '@/app/firebase/config';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { Table } from '@/types/common';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useState, useEffect } from 'react';

export const useTables = () => {
    const { authEmployee, isLoaded } = useUserAuth();
    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                if (!authEmployee)
                    return ;

                const restaurantId = authEmployee.restaurantId;
                const q = query(
                    collection(db, 'tables'),
                    where('restaurantId', '==', restaurantId),
                );

                const snapshot = await getDocs(q);

                const data = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Table[];
                setTables(data);
            } catch (err) {
                setError('Failed to fetch tables');
            } finally {
                setLoading(false);
            }
        };

        if (isLoaded && authEmployee)
            fetchEmployees();
    }, [authEmployee, isLoaded]);

    return { tables, loading, error };
};
