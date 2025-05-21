import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
    FormControl,
    FormGroup,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Chip,
    IconButton,
    Collapse,
} from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import {
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    collection,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/app/firebase/config';
import { Employee } from '@/types/common';
import Link from 'next/link';
import { useTable } from '@/hooks/table/useTable';
import { createTableSession } from "@/hooks/session/useCreateTableSession";

interface TableEditDialogProps {
    open: boolean;
    onClose: () => void;
    tableId: string;
    employees: Employee[];
}

const TableEditDialog: React.FC<TableEditDialogProps> = ({
    open,
    onClose,
    tableId,
    employees,
}) => {
    const { table } = useTable(tableId);
    const [name, setName] = useState('');
    const [assignedEmployeeId, setAssignedEmployeeId] = useState<string | null>(
        null
    );
    const [assignedEmployeeName, setAssignedEmployeeName] = useState<
        string | null
    >(null);
    // Default employee (optional)
    const [defaultEmployeeId, setDefaultEmployeeId] = useState<string | null>(null);
    const [defaultEmployeeName, setDefaultEmployeeName] = useState<string | null>(null);
    const [size, setSize] = useState(1);
    const [expanded, setExpanded] = useState(false);
    const [startWeight, setStartWeight] = useState(5);
    const [servingWeight, setServingWeight] = useState(4);
    const [paymentWeight, setPaymentWeight] = useState(1);

    useEffect(() => {
        if (table) {
            setName(table.name);
            setAssignedEmployeeId(table.assignedEmployeeId || null);
            setAssignedEmployeeName(table.assignedEmployeeName || null);
            setDefaultEmployeeId(table.defaultEmployeeId || null);
            setDefaultEmployeeName(table.defaultEmployeeName || null);
            setSize(table.capacity);
            setStartWeight(table.expectedWorkWeight?.start || 5);
            setServingWeight(table.expectedWorkWeight?.serving || 4);
            setPaymentWeight(table.expectedWorkWeight?.payment || 1);
        }
    }, [table]);

    const handleSave = async () => {
        if (!table) return;
        // Firestore reference to the table document
        const tableRef = doc(db, 'tables', table.id);

        // Update the table document with new values
        try {
            await updateDoc(tableRef, {
                name,
                assignedEmployeeId,
                assignedEmployeeName,
                defaultEmployeeId,
                defaultEmployeeName,
                capacity: size,
                expectedWorkWeight: {
                    start: startWeight,
                    serving: servingWeight,
                    payment: paymentWeight,
                },
            });

            // Update Table Session as well
            if (table.currentTableSessionId) {
                const tableSessionRef = doc(
                    db,
                    'tableSessions',
                    table.currentTableSessionId
                );
                await updateDoc(tableSessionRef, {
                    assignedEmployeeId,
                    assignedEmployeeName,
                });
            }
            onClose();
        } catch (error) {
            console.error('Error updating table:', error);
        }
    };

    const handleCreateSession = async () => {
        if (!table) return;
        await createTableSession(table);
    };

    const handleCloseSession = async () => {
        if (!table || !table.currentTableSessionId) return;
        const tableRef = doc(db, 'tables', table.id);
        const sesRef = doc(db, 'tableSessions', table.currentTableSessionId);

        try {
          try {
            // Update session
            await updateDoc(sesRef, {
              isActive: false,
              completedAt: serverTimestamp()
            })
          } catch {}
          

          // Update table
          await updateDoc(tableRef, {
                currentTableSessionId: null,
                assignedEmployeeId: null,
                assignedEmployeeName: null,
            });
        } catch (error) {
            console.error('Error closing session:', error);
        }
    };

    const handleClearAssignment = () => {
        setAssignedEmployeeId(null);
        setAssignedEmployeeName(null);
    };

    // Delete table function
    const handleDelete = async () => {
        if (!table) return;
        try {
            const tableRef = doc(db, 'tables', table.id);
            await deleteDoc(tableRef); // Delete the table from Firestore

            console.log('Table deleted successfully!');
            onClose();
        } catch (error) {
            console.error('Error deleting table:', error);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>Edit Table</DialogTitle>
            <DialogContent className="flex flex-col gap-4">
                <TextField
                    label="Table Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    fullWidth
                    required
                    sx={{ mt: 2 }}
                />
                <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    endIcon={<QrCode2Icon />}
                    sx={{ width: 'fit-content' }}
                >
                    <Link
                        href={`qr-code/${tableId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        QR Code
                    </Link>
                </Button>
                {table?.currentTableSessionId ? (
                    <Typography
                        variant="h6"
                        component="h2"
                    >
                        <Box
                            display="flex"
                            gap={2}
                        >
                            <Button
                                variant="outlined"
                                color="primary"
                                size="large"
                                endIcon={<LinkIcon />}
                            >
                                <Link
                                    href={`table-sessions/${table.currentTableSessionId}`}
                                >
                                    Current Session
                                </Link>
                            </Button>

                            <Button
                                variant="outlined"
                                size="large"
                                color="error"
                                endIcon={<CloseIcon />}
                                onClick={handleCloseSession}
                            >
                                Close Session
                            </Button>
                        </Box>
                    </Typography>
                ) : (
                    <Typography
                        variant="h6"
                        component="h2"
                    >
                        <Button
                            variant="outlined"
                            color="primary"
                            size="large"
                            endIcon={<AddIcon />}
                            onClick={handleCreateSession}
                        >
                            Create New Session
                        </Button>
                    </Typography>
                )}
                <FormControl>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography
                            variant="body2"
                            sx={{ marginRight: 2 }}
                        >
                            Assigned To:
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {assignedEmployeeName ? (
                                <>
                                    <Chip
                                        label={assignedEmployeeName}
                                        color="primary"
                                        sx={{
                                            marginRight: 2,
                                            fontSize: '18px',
                                        }}
                                    />
                                    <Button
                                        onClick={handleClearAssignment}
                                        color="error"
                                        variant="outlined"
                                        endIcon={<PersonRemoveIcon />}
                                    >
                                        Unassign
                                    </Button>
                                </>
                            ) : (
                                <Typography
                                    variant="body2"
                                    sx={{ color: 'gray' }}
                                >
                                    No one assigned
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </FormControl>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <FormControl sx={{ flex: 5 }}>
                        <InputLabel>Assign To</InputLabel>
                        <Select
                            value={assignedEmployeeId || ''}
                            label="Assigned To"
                            onChange={(e) => {
                                const selectedEmployee = employees.find(
                                    (emp) => emp.employeeID === e.target.value
                                );
                                if (selectedEmployee) {
                                    setAssignedEmployeeName(
                                        selectedEmployee.employeeName
                                    );
                                    setAssignedEmployeeId(
                                        selectedEmployee.employeeID
                                    );
                                }
                            }}
                        >
                            {employees.map((emp) => (
                                <MenuItem
                                    key={emp.employeeID}
                                    value={emp.employeeID}
                                >
                                    {emp.employeeName}{' '}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>                    
                </Box>

                <FormControl>
                      <InputLabel>Default Employee (Optional)</InputLabel>
                      <Select
                        value={defaultEmployeeId || ''}
                        // label="Default Employee (Optional)"
                        displayEmpty
                        onChange={(e) => {
                          const selectedEmployee = employees.find(
                            (emp) => emp.employeeID === e.target.value
                          );
                          if (selectedEmployee) {
                            setDefaultEmployeeName(selectedEmployee.employeeName);
                            setDefaultEmployeeId(selectedEmployee.employeeID);
                          } else {
                            setDefaultEmployeeName(null);
                            setDefaultEmployeeId(null);
                          }
                        }}
                      >
                        {employees.map((emp) => (
                          <MenuItem key={emp.employeeID} value={emp.employeeID}>
                            {emp.employeeName}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                <FormControl fullWidth>
                    <TextField
                        type="number"
                        value={size}
                        label="Size"
                        onChange={(e) => setSize(+e.target.value)}
                        required
                        inputProps={{ min: 1 }}
                    />
                </FormControl>

                <FormControl
                    component="fieldset"
                    fullWidth
                >
                    <Box
                        display="flex"
                        alignItems="center"
                        sx={{ cursor: 'pointer', mb: 1 }}
                        onClick={() => setExpanded(!expanded)}
                    >
                        <IconButton
                            size="small"
                            sx={{ p: 0, mr: 1 }}
                        >
                            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                        <Typography variant="subtitle1">
                            Expected Work Weight (Advanced)
                        </Typography>
                    </Box>

                    <Collapse in={expanded}>
                        <FormGroup
                            row
                            sx={{ gap: 2 }}
                        >
                            <TextField
                                type="number"
                                value={startWeight}
                                label="Start"
                                onChange={(e) =>
                                    setStartWeight(+e.target.value)
                                }
                                required
                                inputProps={{ min: 1 }}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                type="number"
                                value={servingWeight}
                                label="Serving"
                                onChange={(e) =>
                                    setServingWeight(+e.target.value)
                                }
                                required
                                inputProps={{ min: 1 }}
                                sx={{ flex: 1 }}
                            />
                            <TextField
                                type="number"
                                value={paymentWeight}
                                label="Payment"
                                onChange={(e) =>
                                    setPaymentWeight(+e.target.value)
                                }
                                required
                                inputProps={{ min: 1 }}
                                sx={{ flex: 1 }}
                            />
                        </FormGroup>
                    </Collapse>
                </FormControl>
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={onClose}
                    color="secondary"
                    variant="outlined"
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleDelete}
                    color="error"
                    variant="contained"
                    sx={{ marginLeft: 1 }}
                >
                    Delete
                </Button>
                <Button
                    onClick={handleSave}
                    color="primary"
                    variant="contained"
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TableEditDialog;
