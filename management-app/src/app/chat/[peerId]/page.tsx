"use client";

import React, { use } from "react";
import { useEmployeeList } from "@/hooks/employee/useEmployeeList";
import { ChatWindow } from "@/components/communication/ChatWindow";
import { useUserAuth } from "@/contexts/UserAuthContext";

export default function ChatPage({
  params,
}: {
  params: Promise<{ peerId: string }>;
}) {
  // Unwrap the incoming params promise
  const { peerId } = use(params);

  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee!.restaurantId;

  const employees = useEmployeeList(restaurantId);
  const peer = employees.find((e) => e.employeeID === peerId);
  if (!peer) {
    return <div>Unknown user</div>;
  }

  return (
    <ChatWindow
      peerId={peerId}
      peerName={peer.employeeName}
      restaurantId={restaurantId}
    />
  );
}
