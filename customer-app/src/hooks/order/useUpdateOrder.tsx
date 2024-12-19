import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useUpdateOrder = () => {
  const updateOrderStatus = async (
    restId: string,
    orderId: string,
    status: Exclude<Order["status"], "Received">,
    isPaid?: boolean
  ) => {
    try {
      const statusTimestampField = {
        Preparing: "preparingTime",
        Ready: "readyTime",
        Served: "servedTime",
        Payment: "paymentTime",
        Done: "doneTime",
      }[status];

      if (!statusTimestampField) {
        throw new Error("Invalid status");
      }

      const orderRef = doc(db, `restaurant/${restId}/orders`, orderId);
      const updatePayload: Partial<Order> = {
        status: status,
        [statusTimestampField]: Timestamp.now(),
      };

      if (typeof isPaid === "boolean") {
        updatePayload.isPaid = isPaid;
      }
      await updateDoc(orderRef, updatePayload);
    } catch (error) {
      console.error("Error updating order status:", error);
      throw error;
    }
  };

  return updateOrderStatus;
};

export default useUpdateOrder;
