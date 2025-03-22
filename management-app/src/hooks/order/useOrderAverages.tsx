import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useOrderAverages = () => {

  const orderAverages = async (restId: string | undefined) => {
    try {
      const orderRef = collection(db, `restaurant/${restId}/orders`);
      const orderQuery = query(
        orderRef,
      );
      const orderSnapshot = await getDocs(orderQuery);
      const orders: Order[] = orderSnapshot.docs.map((doc) => doc.data() as Order);

      const receivedIntervals: number[] = [];
      const preparingIntervals: number[] = [];
      const servingIntervals: number[] = [];
      const paymentIntervals: number[] = [];

      orders.forEach((order) => {
        const receivedTime = order.receivedTime ? (order.receivedTime instanceof Date ? order.receivedTime : order.receivedTime?.toDate()) : null;
        const preparingTime = order.preparingTime ? (order.preparingTime instanceof Date ? order.preparingTime : order.preparingTime?.toDate()) : null;
        const servingTime = order.servingTime? (order.servingTime instanceof Date ? order.servingTime : order.servingTime?.toDate()) : null;
        const paymentTime = order.paymentTime ? (order.paymentTime instanceof Date ? order.paymentTime : order.paymentTime?.toDate()) : null;
        const doneTime = order.paymentTime ? (order.doneTime instanceof Date ? order.doneTime : order.doneTime?.toDate()) : null;

        if (receivedTime && preparingTime) {
          receivedIntervals.push((preparingTime.getTime() - receivedTime.getTime()) / 60000);
        }
        if (preparingTime && servingTime) {
          preparingIntervals.push((servingTime.getTime() - preparingTime.getTime()) / 60000);
        }
        if (servingTime && paymentTime) {
          servingIntervals.push((paymentTime.getTime() - servingTime.getTime()) / 60000);
        }
        if (paymentTime && doneTime) {
          paymentIntervals.push((doneTime.getTime() - paymentTime.getTime()) / 60000);
        }
      });

      const computeAverage = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

      return {
        receivedAverage: computeAverage(receivedIntervals),
        preparingAverage: computeAverage(preparingIntervals),
        servingAverage: computeAverage(servingIntervals),
        paymentAverage: computeAverage(paymentIntervals),
      };

    } catch (err) {
      console.error(err);
      return null;
    }
  };
  return orderAverages;
};

export default useOrderAverages;
