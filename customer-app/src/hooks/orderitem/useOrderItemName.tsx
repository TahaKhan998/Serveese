import { doc, getDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config"; // Adjust import based on your project structure

const useOrderItemName = () => {
  const getOrderItemName = async (restId: string, orderItemId: string) => {
    try {
      const orderItemRef = doc(db, `restaurant/${restId}/orderItems`, orderItemId);
      const orderItemSnapshot = await getDoc(orderItemRef);

      if (orderItemSnapshot.exists()) {
        const orderData = orderItemSnapshot.data();
        return orderData.name || ""; 
      } else {
        return "";
      }
    } catch (err) {
      console.error(err);
      return ""
    }
  };

  return getOrderItemName;
};

export default useOrderItemName;
