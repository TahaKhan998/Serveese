'use client';
import { use, useEffect, useState } from "react";
import { doc, onSnapshot, collection, query, where, getDocs } from "firebase/firestore";
import { TableSessionView } from "@/components/split-bill/TableSessionView";

const SplitBillPage = ({ params }: { params: Promise<{ tableSessionId: string }> }) => {
    const { tableSessionId } = use(params);

    return (
      <div>
        <TableSessionView tableSessionId={tableSessionId}/>
      </div>
    );
  };
  
  export default SplitBillPage;
  