'use client';
import { use, useEffect, useState } from "react";
import { doc, onSnapshot, collection, query, where, getDocs } from "firebase/firestore";
import { useListenSessionDetails } from "@/hooks/session/useListenSessionDetails";
import { useListenOrderDetails } from "@/hooks/order/useListenOrderDetails";
import { useListenOrderItemDetails } from "@/hooks/orderitem/useListenOrderItemDetails";

const SplitBillPage = ({ params }: { params: Promise<{ tableSessionId: string }> }) => {
    const { tableSessionId } = use(params);
    const { tableSessionDetails, loading } = useListenSessionDetails(tableSessionId);
    const { orderItem } = useListenOrderItemDetails("rest001", "3OcEzqWuGO2RvSTOoMkK");
    const { order } = useListenOrderDetails("rest001", "MJqA4jMQmx16gY0ZnKXK");

  
    // const handleSelection = async (itemId: string, selectedBy: string | null) => {
    //   const itemRef = doc(db, "orderItems", itemId);
    //   await updateDoc(itemRef, { selectedBy: selectedBy ? null : "user123" }); // Toggle selection
    // };
  
    if (loading) return <p>Loading...</p>;
  
    return (
      <div>
        <h1>Split Bill for Session {tableSessionId}</h1>
        <h2>{ tableSessionDetails?.id }</h2>
        <h3>{ tableSessionDetails?.restaurantName }</h3>
        <h4>{ orderItem?.name }</h4>
        <h4>{ order?.customerId } and { order?.id }</h4>

        {/* {orderItemsMap.map(({ orderId, orderItems }) => (
          <div key={orderId}>
            <h2>Order {orderId}</h2>
            <ul>
              {orderItems.map((item) => (
                <li key={item.id}>
                  <label>
                    <input
                      type="checkbox"
                      value={item.id}
                      checked={!!item.selectedBy}
                      onChange={() => handleSelection(item.id, item.selectedBy)}
                    />
                    {item.name} - ${item.price.toFixed(2)}{" "}
                    {item.selectedBy ? `(Selected by ${item.selectedBy})` : ""}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ))} */}
      </div>
    );
  };
  
  export default SplitBillPage;
  