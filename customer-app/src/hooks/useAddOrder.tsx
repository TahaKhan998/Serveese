import { collection, addDoc, doc, updateDoc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useAddOrderItem = () => {
  const addOrder = async (restId: string, orderItem: Partial<Order>) => {
    try {
      const newOrderRef = doc(collection(db, `restaurant/${restId}/orders`));
      const newOrder = {
        ...orderItem,
        id: newOrderRef.id,
        preparingTime: null,
        readyTime: null,
        servedTime: null,
        doneTime: null,
      }
      await setDoc(newOrderRef, newOrder);

      return newOrderRef.id;
    } catch (error) {
      console.error("Error adding order item:", error);
      throw error;
    }
  };
  return addOrder;
};

export default useAddOrderItem;
