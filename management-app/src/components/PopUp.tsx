import { useState, useEffect } from "react";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button } from "@mui/material";
import { useSessionListener } from "@/contexts/SessionListenerContext";

const PopUpComponent = () => {
  const { changedDocs } = useSessionListener();
  const [open, setOpen] = useState(false);
  const [tableNo, setTableNo] = useState<number | null>(null);

  useEffect(() => {
    if (changedDocs && changedDocs.length > 0) {
      const doc = changedDocs[0];
      console.log("Doc: ", doc)
      setTableNo(doc.data.tableNumber);
      setOpen(true);
    }
  }, [changedDocs]);

  const handleClose = () => {
    setOpen(false);
    setTableNo(null);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle style={{ fontWeight: "bold", textAlign: "center" }}>⚠️ Inactivity Alert</DialogTitle>
      <DialogContent style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "24px" }}>
        <p style={{ fontSize: "1.2rem", textAlign: "center", margin: 0 }}>
          {tableNo ? `Table number ${tableNo} seems to be inactive.` : ""}
        </p>
        <p style={{ fontSize: "1rem", color: "gray", textAlign: "center", margin: 0 }}>
          Please end its session if it is empty.
        </p>
      </DialogContent>
      <DialogActions style={{ justifyContent: "center", paddingBottom: "16px" }}>
        <Button onClick={handleClose} variant="contained" color="primary" style={{ padding: "8px 24px", fontWeight: "bold" }}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );

};

export default PopUpComponent;
