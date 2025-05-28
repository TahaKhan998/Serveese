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
        let unsubscribe = () => {};
    
        const fetchTables = () => {
            if (!authEmployee) return;
    
            const q = query(
                collection(db, 'tables'),
                where('restaurantId', '==', authEmployee.restaurantId)
            );
    
            unsubscribe = onSnapshot(q, (snapshot) => {
                const data = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Table[];
    
                setTables(data);
            }, (err) => {
                setError('Failed to fetch tables');
                setLoading(false);
            });
    
            setLoading(false);
        };
    
        if (isLoaded && authEmployee) {
            fetchTables();
        }
    
        return () => unsubscribe(); 
    }, [authEmployee, isLoaded]);

    return { tables, loading, error };
};
