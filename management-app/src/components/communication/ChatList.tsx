"use client";
import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Paper,
  List,
  TextField,
  InputAdornment,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useEmployeeList } from "@/hooks/employee/useEmployeeList";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { ChatListItem } from "./ChatListItem";
import {
  collection,
  onSnapshot,
  orderBy,
  QueryDocumentSnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { mkConvId } from "@/hooks/conversation/useMessages";

export function ChatList() {
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee!.restaurantId;
  const meId = authEmployee!.employeeID;

  // 1) get all employees
  const all = useEmployeeList(restaurantId);

  // 2) get your conversations headers
  const [convos, setConvos] = useState<
    Array<{
      peerId: string;
      lastText: string;
      lastSender: string;
      lastUpdated: Date;
    }>
  >([]);
  useEffect(() => {
    const convsCol = collection(
      db,
      "restaurant",
      restaurantId,
      "conversations"
    );
    // orderBy newest header first
    const unsub = onSnapshot(
      // only headers: they live at /conversations/{convId}
      // so don't look in sub‐collection "messages"
      //@ts-ignore
      convsCol,
      (snap) => {
        const mapped = snap.docs
          .map((d) => {
            const data = d.data() as {
              lastText?: string;
              lastSender?: string;
              lastUpdated?: {
                seconds: number;
                nanoseconds: number;
              };
            };
            // deduce the other peerId from the docId
            const convId = d.id; // e.g. "meId_peerId" or "peerId_meId"
            const [a, b] = convId.split("_");
            const peerId = a === meId ? b : a === b ? "" : a;
            if (!peerId || !data.lastUpdated) return null;
            return {
              peerId,
              lastText: data.lastText || "",
              lastSender: data.lastSender || "",
              lastUpdated: new Date(
                data.lastUpdated.seconds * 1000 +
                  data.lastUpdated.nanoseconds / 1e6
              ),
            };
          })
          .filter((x): x is Exclude<typeof x, null> => !!x)
          // newest first
          .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime());

        setConvos(mapped);
      }
    );
    return () => unsub();
  }, [restaurantId, meId]);

  // 3) build the list: first the ones you have convos with, then the rest
  const list = useMemo(() => {
    const seen = new Set(convos.map((c) => c.peerId));
    // list of employees with headers first
    const withConvos = convos
      .map((c) => {
        const emp = all.find((e) => e.employeeID === c.peerId);
        if (!emp) return null;
        return { employee: emp, ...c };
      })
      .filter((x): x is Exclude<typeof x, null> => !!x);

    // then all the other employees (no messages yet), alphabetical
    const without = all
      .filter((e) => e.employeeID !== meId && !seen.has(e.employeeID))
      .sort((a, b) => a.employeeName.localeCompare(b.employeeName))
      .map((e) => ({
        employee: e,
        peerId: e.employeeID,
        lastText: null,
        lastSender: null,
        lastUpdated: null,
      }));

    return [...withConvos, ...without];
  }, [all, convos, meId]);

  const [search, setSearch] = useState("");
  const filtered = list.filter((item) =>
    item.employee.employeeName
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <Box sx={{ width: "100%", height: "100%", px: 2, py: 4 }}>
      <Typography variant="h5" gutterBottom>
        Chats
      </Typography>

      <TextField
        placeholder="Search employees…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <Paper elevation={2} sx={{ borderRadius: 1, overflow: "hidden" }}>
        <List disablePadding>
          {filtered.map(({ employee, lastText, lastSender, lastUpdated }) => (
            <ChatListItem
              key={employee.employeeID}
              employee={employee}
              meId={meId}
              restaurantId={restaurantId}
            />
          ))}
        </List>
      </Paper>
    </Box>
  );
}
