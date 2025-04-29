// src/hooks/conversation/useLastMessage.ts
import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  Timestamp as FirestoreTimestamp,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";

export interface LastMessage {
  text: string;
  senderId: string;
  createdAt: Date;
}

function mkConvId(a: string, b: string) {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export function useLastMessage(
  restaurantId: string,
  meId: string,
  peerId: string
): LastMessage | null {
  const convId = mkConvId(meId, peerId);

  // 1) ALWAYS call useState
  const [last, setLast] = useState<LastMessage | null>(null);

  // 2) ALWAYS call useEffect
  useEffect(() => {
    const msgs = collection(
      db,
      "restaurant",
      restaurantId,
      "conversations",
      convId,
      "messages"
    );
    const q = query(msgs, orderBy("createdAt", "desc"), limit(1));

    const unsubscribe = onSnapshot(q, (snap) => {
      if (snap.empty) {
        setLast(null);
      } else {
        const d = snap.docs[0].data();
        const ts = d.createdAt as FirestoreTimestamp | null;
        setLast({
          text: d.text || "",
          senderId: d.senderId || "",
          createdAt:
            ts instanceof FirestoreTimestamp ? ts.toDate() : new Date(),
        });
      }
    });

    return () => unsubscribe();
  }, [restaurantId, convId]);

  return last;
}
