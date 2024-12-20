import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useRateOrder = () => {
  const rateOrder = async (
    restId: string,
    orderId: string,
    rating: number
  ) => {
    try {
      const orderRef = doc(db, `restaurant/${restId}/orders`, orderId);
      const updatePayload: Partial<Order> = {
        orderRating: rating,
        isRated: true,
      };
      await updateDoc(orderRef, updatePayload);
    } catch (error) {
      console.error("Error updating order status:", error);
      throw error;
    }
  };
  return rateOrder;
};

export default useRateOrder;
