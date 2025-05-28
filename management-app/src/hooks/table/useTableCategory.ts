import { db } from '@/app/firebase/config';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { TableCategory } from '@/types/common';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useState, useEffect } from 'react';

export const useTableCategories = () => {
    const { authEmployee, isLoaded } = useUserAuth();
    const [categories, setCategories] = useState<TableCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let unsubscribe = () => {};
    
        const fetchTables = () => {
            if (!authEmployee) return;
    
            const q = query(
                collection(db, 'tableCategories'),
                where('restaurantId', '==', authEmployee.restaurantId)
            );
    
            unsubscribe = onSnapshot(q, (snapshot) => {
                const data = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as TableCategory[];
    
                setCategories(data);
            }, (err) => {
                setError('Failed to fetch table categories');
                setLoading(false);
            });
    
            setLoading(false);
        };
    
        if (isLoaded && authEmployee) {
            fetchTables();
        }
    
        return () => unsubscribe(); 
    }, [authEmployee, isLoaded]);

    return { categories, loading, error };
};
