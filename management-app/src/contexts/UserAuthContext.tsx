"use client"
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";

import { auth, db } from "@/app/firebase/config"
import { collection, query, where, getDocs } from "firebase/firestore";
import { Employee } from "../types/common";



interface UserAuthContextType {
  user: User | null;
  authEmployee: Employee | null;
  isLoaded: boolean;
  logIn: (employeeID: string, password: string) => Promise<any>;
  registerEmployee: (employeeName: string, employeeEmail: string) => Promise<any>;
  logOut: () => Promise<void>;
  fetchEmployeeList: () => Promise<Employee[] | null>;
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
  const [authEmployee, setAuthEmployee] = useState<Employee | null>(null)
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const fetchEmployeeList = async (): Promise<Employee[] | null> => {
    try {
      if (!authEmployee || !authEmployee.employeeRole.isManager) {
        throw new Error("You do not have permission to access this resource.");
      }
  
      const employeeRef = collection(db, 'employee');
      
      const empListQuery = query(employeeRef, where('employeeRole.isEmployee', '==', true));
      
      const querySnapshot = await getDocs(empListQuery);
  
      const employees: Employee[] = querySnapshot.docs.map(doc => doc.data() as Employee);
  
      return employees;
  
    } catch (error) {
      console.error(error);
      throw error;
    }
  };


  const logIn = async (employeeID: string, password: string) => {
    try {
      // await setPersistence(auth, browserLocalPersistence);

      const employeeRef = collection(db, 'employee');
      const q = query(employeeRef, where('employeeID', '==', employeeID));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        throw new Error("employeecode not found.");
      }

      const employeeDoc = querySnapshot.docs[0];
      const employeeData = employeeDoc.data() as Employee;
      const employeeEmail = employeeData.employeeEmail;

      if (!employeeEmail) {
        throw new Error("Email not found for this user.");
      }


      const userCredential = await signInWithEmailAndPassword(auth, employeeEmail, password);
      setAuthEmployee(employeeData);
      localStorage.setItem("authEmployee", JSON.stringify(employeeData));

      return userCredential;

    } catch (error) {
      throw error;
    }
  }


  const registerEmployee = async (employeeName: string, employeeEmail: string) => {
    try {
      const token = await user?.getIdToken();
      const response = await fetch(`/api/users/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ employeeName, employeeEmail }),
      });


      if (!response.ok) {
        const errorJson = await response.json();
        throw new Error(errorJson.error || "Failed to create employee");
      }

      const result = await response.json();
      return result; // contains employeeID and employeePassword
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const logOut = async () => {
    await signOut(auth);
    setAuthEmployee(null);
    localStorage.removeItem("authEmployee");
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentuser) => {
      setUser(currentuser);

      if (currentuser) {
        const storedEmployee = localStorage.getItem("authEmployee");
        if (storedEmployee) {
          setAuthEmployee(JSON.parse(storedEmployee));
        }
      } else {
        setAuthEmployee(null);
      }
      setIsLoaded(true);
    });

    return () => unsubscribe();
  }, []);

  return (
    <userAuthContext.Provider
      value={{ user, authEmployee, isLoaded, logIn, registerEmployee, logOut, fetchEmployeeList }}
    >
      {children}
    </userAuthContext.Provider>
  );
}