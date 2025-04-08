// /hooks/employee/useUpdateStatus.ts
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { EmployeeStatus } from "@/types/common";

const useUpdateStatus = (): ((
  employeeDocId: string,
  newStatus: EmployeeStatus
) => Promise<boolean>) => {
  const updateStatus = async (
    employeeDocId: string,
    newStatus: EmployeeStatus
  ): Promise<boolean> => {
    try {
      const docRef = doc(db, "employee", employeeDocId);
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
