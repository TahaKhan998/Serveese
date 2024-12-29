import React, { createContext, useContext, useEffect, useState } from "react";
import { db } from "@/app/firebase/config";
import { collection, onSnapshot, DocumentData, DocumentChange } from "firebase/firestore";
import { useUserAuth } from "./UserAuthContext";

interface SessionListenerContextProps {
  changedDocs: { id: string; data: DocumentData }[] | null;
}

const SessionListenerContext = createContext<SessionListenerContextProps>({
  changedDocs: null,
});

export const SessionListenerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [changedDocs, setChangedDocs] = useState<{ id: string; data: DocumentData }[] | null>(null);
  const { authEmployee } = useUserAuth();


  useEffect(() => {
    if (authEmployee?.employeeRole.isEmployee === true) {
      const unsubscribe = onSnapshot(collection(db, "tableSessions"), (snapshot) => {
        const changes: { id: string; data: DocumentData }[] = [];
        snapshot.docChanges().forEach((change: DocumentChange) => {

          const docData = change.doc.data();
          if (
            change.type === "modified" &&
            docData.inactivityCheck === true
          ) {
            changes.push({ id: change.doc.id, data: docData });
          }
        });

        if (changes.length > 0) {
          setChangedDocs(changes);
        }
      });

      return () => {
        unsubscribe();
      };
    }

  }, [authEmployee]);

  return (
    <SessionListenerContext.Provider value={{ changedDocs }}>
      {children}
    </SessionListenerContext.Provider>
  );
};

export const useSessionListener = () => useContext(SessionListenerContext);

