import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { db } from "@/app/firebase/config";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
}

export function useAnnouncements(restaurantId: string) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const coll = collection(db, "restaurant", restaurantId, "announcements");
    const q = query(coll, orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) =>
      setAnnouncements(
        snap.docs.map((d) => ({
          id: d.id,
          title: d.data().title,
          body: d.data().body,
          createdAt: d.data().createdAt.toDate(),
        }))
      )
    );
  }, [restaurantId]);

  const addAnnouncement = useCallback(
    (title: string, body: string, managerId: string) =>
      addDoc(collection(db, "restaurant", restaurantId, "announcements"), {
        title,
        body,
        createdAt: serverTimestamp(),
        createdBy: managerId,
      }),
    [restaurantId]
  );

  const updateAnnouncement = useCallback(
    (id: string, title: string, body: string) => {
      const ref = doc(db, "restaurant", restaurantId, "announcements", id);
      return updateDoc(ref, { title, body });
    },
    [restaurantId]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      const ref = doc(db, "restaurant", restaurantId, "announcements", id);
      return deleteDoc(ref);
    },
    [restaurantId]
  );

  return {
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  };
}
