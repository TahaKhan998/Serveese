import { collection, getDocs } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Employee } from "@/types/common";

const useEmployees = () => {
  const fetchEmployees = async (restId: string | undefined) => {
    if (!restId) {
      return [];
    }
    try {
      const employeeRef = collection(db, `employee`);
      const employeeSnapshot = await getDocs(employeeRef);
      return employeeSnapshot.docs.map((doc) => doc.data() as Employee);
    } catch (err) {
      console.error(err);
      return [];
    }
  };
  return fetchEmployees;
};

export default useEmployees;
