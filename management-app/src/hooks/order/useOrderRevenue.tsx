import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { Order } from "@/types/common";

const useOrderRevenue = () => {
  const getOrderRevenue = async (restId: string | undefined) => {
    try {
      const orderRef = collection(db, `restaurant/${restId}/orders`);
      const orderQuery = query(orderRef);
      const orderSnapshot = await getDocs(orderQuery);
      const orders: Order[] = orderSnapshot.docs.map((doc) => doc.data() as Order);

      const currentDate = new Date();
      const past60Days = new Date();
      past60Days.setDate(currentDate.getDate() - 60);

      const past12Months = new Date();
      past12Months.setMonth(currentDate.getMonth() - 11);

      const dailyOrderRevenue: { date: string; revenue: number; month: string }[] = [];
      const monthlyOrderRevenue: { date: string; revenue: number; color: string }[] = [];
      
      const monthColors: string[] = [
        "#3B82F6", "#10B981", "#6366F1", "#F43F5E", "#8B5CF6",
        "#EAB308", "#9333EA", "#0EA5E9", "#F97316", "#F43F5E",
        "#8B5CF6", "#3B82F6"
      ];

      for (let i = 59; i >= 0; i--) {
        const date = new Date();
        date.setDate(currentDate.getDate() - i);
        const formattedDate = date.toISOString().split("T")[0];
        dailyOrderRevenue.push({
          date: formattedDate,
          revenue: 0,
          month: date.toLocaleString("default", { month: "short" })
        });
      }

      for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(currentDate.getMonth() - i);
        const formattedMonth = date.toLocaleString("default", { month: "short" });
        monthlyOrderRevenue.push({
          date: formattedMonth,
          revenue: 0,
          color: monthColors[i]
        });
      }

      orders.forEach((order) => {
        const receivedTime = order.receivedTime instanceof Date ? order.receivedTime : order.receivedTime?.toDate();
        if (!receivedTime) return;

        const orderDate = receivedTime.toISOString().split("T")[0];
        const orderMonth = receivedTime.toLocaleString("default", { month: "short" });

        if (receivedTime >= past60Days) {
          const dailyEntry = dailyOrderRevenue.find((entry) => entry.date === orderDate);
          if (dailyEntry) {
            dailyEntry.revenue += order.totalPrice;
          }
        }
        if (receivedTime >= past12Months) {
          const monthlyEntry = monthlyOrderRevenue.find((entry) => entry.date === orderMonth);
          if (monthlyEntry) {
            monthlyEntry.revenue += order.totalPrice;
          }
        }
      });

      dailyOrderRevenue.forEach((entry) => {
        entry.revenue = Math.round(entry.revenue);
      });

      monthlyOrderRevenue.forEach((entry) => {
        entry.revenue = Math.round(entry.revenue);
      });

      return { dailyOrderRevenue, monthlyOrderRevenue };
    } catch (err) {
      console.error(err);
      return { dailyOrderRevenue: [], monthlyOrderRevenue: [] };
    }
  };

  return getOrderRevenue;
};

export default useOrderRevenue;
