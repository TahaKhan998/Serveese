import { collection, doc, setDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem } from "@/types/common";

const useAddOrderItem = () => {
  const addOrderItem = async (restId: string, orderItem: OrderItem) => {
    try {
      const scIds: string[] = [];

      await Promise.all(
        orderItem.selectedCustomizations.map(async (sc) => {
          const scRef = doc(collection(db, `restaurant/${restId}/customizationSelection`));
          scIds.push(scRef.id);

          const selection = {
            id: scRef.id,
            customizationName: sc.customizationName,
          };
          await setDoc(scRef, selection);

          await Promise.all(
            sc.customizationOptions.map(async (option) => {
              const optionRef = doc(collection(scRef, "options"));
              await setDoc(optionRef, {
                ...option,
                id: optionRef.id,
              });
            })
          );
        })
      );

      const orderItemRef = doc(collection(db, `restaurant/${restId}/orderItems`));
      const newOrderItem = {
        ...orderItem,
        id: orderItemRef.id,
        selectedCustomizations: scIds,
      };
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
