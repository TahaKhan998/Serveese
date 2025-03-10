'use client';
import { use, useEffect, useState } from "react";
import { doc, onSnapshot, collection, query, where, getDocs } from "firebase/firestore";
import { SelectedOrderItemView } from "@/components/split-bill/SelectedOrderItemView";

const PayPage = ({ params }: { params: Promise<{ tableSessionId: string }> }) => {
  const { tableSessionId } = use(params);
    return (
      <div>
        <SelectedOrderItemView tableSessionId={tableSessionId}/>
      </div>
    );
  };
  
  export default PayPage;
  