import { db } from '@/app/firebase/config';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { Employee, EmployeeStatus } from '@/types/common';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useState, useEffect } from 'react';

export const useEmployeesByStatuses = (
    statuses: EmployeeStatus[]
) => {
    const { authEmployee, isLoaded } = useUserAuth();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                if (!authEmployee)
                    return ;

                const restaurantId = authEmployee.restaurantId;
                const q = query(
                    collection(db, 'employee'),
                    where('restaurantId', '==', restaurantId),
                    where('employeeStatus', 'in', statuses)
                );

                const snapshot = await getDocs(q);

                const data = snapshot.docs.map((doc) => ({
                    employeeID: doc.id,
                    ...doc.data(),
                })) as Employee[];
                setEmployees(data);
            } catch (err) {
                setError('Failed to fetch employees');
            } finally {
                setLoading(false);
            }
        };

        if (isLoaded && authEmployee)
            fetchEmployees();
    }, [statuses, authEmployee, isLoaded]);

    return { employees, loading, error };
};
