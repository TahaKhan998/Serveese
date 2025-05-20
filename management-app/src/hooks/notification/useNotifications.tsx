import { useEffect, useState } from 'react';
import { db } from '@/app/firebase/config';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { Notification } from '@/types/common';

export const useNotifications = () => {
  const { authEmployee, isLoaded } = useUserAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !authEmployee) return;

    const { employeeID, restaurantId, employeeRole } = authEmployee;

    const unsubscribes: (() => void)[] = [];

    const handleSnapshot = (snapshot: any) => {
      const data = snapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      })) as Notification[];

      setNotifications((prev) => {
        const combined = [...prev.filter(n => !data.some(d => d.id === n.id)), ...data];
        const unique = Array.from(new Map(combined.map(n => [n.id, n])).values());

        // Filter for unread or unresolved notifications
        const unreadNotifications = unique.filter(
          (notification) => notification.status === "sent" || (notification.status === "read" && notification.isCustomerCall));

        // Sort by timestamp DESC
        return unreadNotifications.sort((a, b) => b.timestamp.toDate().getTime() - a.timestamp.toDate().getTime());
      });
      setLoading(false);
    };

    try {
      // 👤 Notifications directed to the employee
      const personalQuery = query(
        collection(db, 'notifications'),
        where('restaurantId', '==', restaurantId),
        where('toEmployeeId', '==', employeeID),
        orderBy('timestamp', 'desc')
      );
      unsubscribes.push(onSnapshot(personalQuery, handleSnapshot, (err) => {
        console.error(err);
        setError('Failed to fetch personal notifications');
        setLoading(false);
      }));

      // 👨‍💼 Manager gets all customer call notifications
      if (employeeRole.isManager) {
        const managerQuery = query(
          collection(db, 'notifications'),
          where('restaurantId', '==', restaurantId),
          where('isCustomerCall', '==', true),
          orderBy('timestamp', 'desc')
        );
        unsubscribes.push(onSnapshot(managerQuery, handleSnapshot, (err) => {
          console.error(err);
          setError('Failed to fetch manager notifications');
          setLoading(false);
        }));
      }
    } catch (err) {
      console.error(err);
      setError('Failed to initialize notification listeners');
      setLoading(false);
    }

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }, [authEmployee, isLoaded]);

  return { notifications, loading, error };
};
