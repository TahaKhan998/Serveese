import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { OrderItem, CustomizationSelection, CustomizationOption } from "@/types/common";

const useOrderItem = () => {
  const getOrderItem = async (restId: string, orderItemId: string) => {
    try {
      const orderItemRef = doc(db, `restaurant/${restId}/orderItems`, orderItemId);
      const orderItemSnapshot = await getDoc(orderItemRef);

      if (orderItemSnapshot.exists()) {
        const orderData = orderItemSnapshot.data();

        const customizationSelections = await Promise.all(
          (orderData.selectedCustomizations as string[]).map(async (scId) => {
            const scRef = doc(db, `restaurant/${restId}/customizationSelection`, scId);
            const scSnapshot = await getDoc(scRef);

            if (scSnapshot.exists()) {
              const scData = scSnapshot.data();

              const optionsSnapshot = await getDocs(collection(scRef, "options"));
              const customizationOptions: CustomizationOption[] = optionsSnapshot.docs.map((doc) => doc.data() as CustomizationOption);

              return {
                customizationName: scData.customizationName,
                customizationOptions,
              } as CustomizationSelection;
            } else {
              console.warn(`No customization found for ID: ${scId}`);
              return null;
            }
          })
        );

        const filteredSelections = customizationSelections.filter((sc) => sc !== null);

        const orderItem = {
          ...orderData,
          selectedCustomizations: filteredSelections,
        };

        return orderItem as OrderItem;
      } else {
        console.log("No such order item!");
        return null;
      }
    } catch (err) {
      console.error("Error fetching order item:", err);
      throw err;
    }
  };

  return getOrderItem;
};

export default useOrderItem;
