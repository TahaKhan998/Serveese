"use client"
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";

import { auth, db } from "@/app/firebase/config"
import { collection, query, where, getDocs, setDoc, doc } from "firebase/firestore";



interface UserAuthContextType {
  user: User | null;
  logIn: (employeeID: string, password: string) => Promise<any>;
  registerEmployee: (employeeName: string, employeeEmail: string) => Promise<any>;
  logOut: () => Promise<void>;
}

interface UserAuthContextProviderProps {
  children: ReactNode;
}


const userAuthContext = createContext<UserAuthContextType | undefined>(undefined);

export function useUserAuth() {
  const context = useContext(userAuthContext);
  if (context === undefined) {
    throw new Error("Context is undefined.");
  }
  return context;
}

export function UserAuthContextProvider({ children }: UserAuthContextProviderProps) {
  const [user, setUser] = useState<User | null>(null);

  const logIn = async (employeeID: string, password: string) => {
    try {
      const employeeRef = collection(db, 'employee');
      const q = query(employeeRef, where('employeeID', '==', employeeID));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        throw new Error("employeecode not found.");
      }

      const employeeDoc = querySnapshot.docs[0];
      const employeeData = employeeDoc.data();
      const employeeEmail = employeeData.employeeEmail;

      if (!employeeEmail) {
        throw new Error("Email not found for this user.");
      }


      return await signInWithEmailAndPassword(auth, employeeEmail, password);
    } catch (error) {
      throw error;
    }
  }


  const registerEmployee = async (employeeName: string, employeeEmail: string) => {
    try {
      // will use functions to randomly generate these
      const employeeID = "ID123"
      const employeePassword = "mypassword78"
      console.log(employeeEmail)

      const employeeRole = "employee"

      const userCredential = await createUserWithEmailAndPassword(auth, employeeEmail, employeePassword);

      const employeeRef = collection(db, 'employee');
      await setDoc(doc(employeeRef, userCredential.user.uid), {
        employeeID,
        employeeName,
        employeeEmail,
        employeeRole,
      });

      // should send these to employee email, return for displaying to manager (or not)
      return { employeeID, employeePassword };
    } catch (error) {
      throw error;
    }
  };

  const logOut = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentuser) => {
      console.log("Auth", currentuser);
      setUser(currentuser);
    });

    return () => unsubscribe();
  }, []);


  return (
    <userAuthContext.Provider
      value={{ user, logIn, registerEmployee, logOut }}
    >
      {children}
    </userAuthContext.Provider>
  );
}