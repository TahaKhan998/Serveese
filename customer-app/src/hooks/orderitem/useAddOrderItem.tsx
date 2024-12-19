import { collection, addDoc, doc, updateDoc, setDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem } from "@/types/common";

const useAddOrderItem = () => {
  const addOrderItem = async (restId: string, orderItem: OrderItem) => {
    try {
      const scIds: string[] = []
      await Promise.all(
        orderItem.selectedCustomizations.map(async (sc) => {
          const scRef = doc(collection(db, `restaurant/${restId}/customizationSelection`));
          const selection = {
            id: scRef.id,
            customizationName: sc.customizationName,
            customizationOptions: sc.customizationOptions.map(o => o.name),
          };
          scIds.push(scRef.id);
          await setDoc(scRef, selection);
        })
      );
      const orderItemRef = doc(collection(db, `restaurant/${restId}/orderItems`));
      const newOrderItem = {
        ...orderItem,
        id: orderItemRef.id,
        selectedCustomizations: scIds
      }
      await setDoc(orderItemRef, newOrderItem);

      return orderItemRef.id;
    } catch (error) {
      console.error("Error adding order item:", error);
      throw error;
    }
  };

  return addOrderItem;
};

export default useAddOrderItem;
