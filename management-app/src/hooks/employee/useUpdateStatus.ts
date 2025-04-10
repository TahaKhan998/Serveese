import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { EmployeeStatus } from "@/types/common";

const useUpdateStatus = (): ((
  employeeID: string,
  newStatus: EmployeeStatus
) => Promise<boolean>) => {
  const updateStatus = async (
    employeeID: string,
    newStatus: EmployeeStatus
  ): Promise<boolean> => {
    try {
      // 1) Find the doc whose `employeeID` field matches
      const colRef = collection(db, "employee");
      const q = query(colRef, where("employeeID", "==", employeeID));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        console.error("No matching employee document for", employeeID);
        return false;
      }

      // 2) Update the first matching doc
      const docRef = snapshot.docs[0].ref;
      await updateDoc(docRef, { employeeStatus: newStatus });
      return true;
    } catch (error) {
      console.error("Error updating employee status:", error);
      return false;
    }
  };

  return updateStatus;
};

export default useUpdateStatus;
