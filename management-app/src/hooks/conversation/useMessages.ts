// src/hooks/conversation/useMessages.ts
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  Timestamp as FirestoreTimestamp,
  doc,
  setDoc,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { useState, useEffect, useCallback } from "react";

export function mkConvId(a: string, b: string) {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: Date;
}

export function useMessages(
  restaurantId: string,
  userId: string,
  peerId: string
) {
  const convId = mkConvId(userId, peerId);
  const messagesRef = collection(
    db,
    "restaurant",
    restaurantId,
    "conversations",
    convId,
    "messages"
  );

  // 1) Subscribe to the per-message feed
  const [messages, setMessages] = useState<Message[]>([]);
  useEffect(() => {
    const q = query(messagesRef, orderBy("createdAt", "asc"));
    return onSnapshot(q, (snap) => {
      setMessages(
        snap.docs.map((d) => {
          const data = d.data() as {
            text?: string;
            senderId?: string;
            createdAt?: FirestoreTimestamp | null;
          };
          const ts = data.createdAt;
          return {
            id: d.id,
            text: data.text || "",
            senderId: data.senderId || "",
            createdAt:
              ts instanceof FirestoreTimestamp ? ts.toDate() : new Date(),
          };
        })
      );
    });
  }, [messagesRef]);

  // 2) sendMessage now also upserts the conversation header (including participants)
  const sendMessage = useCallback(
    async (senderId: string, text: string) => {
      // a) add the actual message
      await addDoc(messagesRef, {
        senderId,
        text,
        createdAt: serverTimestamp(),
      });

      // b) upsert the summary doc at /conversations/{convId}
      //    include `participants` so chat-list can always pick the other user
      await setDoc(
        doc(db, "restaurant", restaurantId, "conversations", convId),
        {
          participants: [userId, peerId],
          lastSender: senderId,
          lastText: text,
          lastUpdated: serverTimestamp(),
        },
        { merge: true }
      );
    },
    [messagesRef, restaurantId, convId, userId, peerId]
  );

  return { messages, sendMessage };
}
