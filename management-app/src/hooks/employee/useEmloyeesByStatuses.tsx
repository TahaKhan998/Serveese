import { db } from '@/app/firebase/config';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { Employee, EmployeeStatus } from '@/types/common';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useState, useEffect } from 'react';

interface RoleFilterQuery {
    field: 'isManager' | 'isEmployee';
    value: boolean;
}

export const useEmployeesByStatuses = (
    statuses: EmployeeStatus[],
    roleFilter?: RoleFilterQuery
) => {
    const { authEmployee, isLoaded } = useUserAuth();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!authEmployee || !isLoaded) return;
    
        const restaurantId = authEmployee.restaurantId;
        const conditions = [where('restaurantId', '==', restaurantId)];
    
        // Add status filter if statuses are provided
        if (statuses.length > 0) {
            conditions.push(where('employeeStatus', 'in', statuses));
        }
    
        // Add employeeRole query filter
        if (roleFilter) {
            conditions.push(where(`employeeRole.${roleFilter.field}`, '==', roleFilter.value));
        }
    
        const q = query(collection(db, 'employee'), ...conditions);
        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const data = snapshot.docs.map((doc) => ({
                    employeeID: doc.id,
                    ...doc.data(),
                })) as Employee[];
                setEmployees(data);
                setLoading(false);
            },
            (err) => {
                setError('Failed to fetch employees');
                setLoading(false);
            }
        );
    
        // Cleanup function to unsubscribe when the component unmounts or dependencies change
        return () => unsubscribe();
    }, [statuses, authEmployee, isLoaded, roleFilter]);
    

    return { employees, loading, error };
};
