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
} from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import { doc, addDoc, updateDoc, deleteDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/app/firebase/config';
import { Employee } from '@/types/common';
import Link from 'next/link';
import { useTable } from '@/hooks/table/useTable';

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
    const [size, setSize] = useState(1);
    const [startWeight, setStartWeight] = useState(5);
    const [servingWeight, setServingWeight] = useState(4);
    const [paymentWeight, setPaymentWeight] = useState(1);

    useEffect(() => {
        if (table) {
            setName(table.name);
            setAssignedEmployeeId(table.assignedEmployeeId || null);
            setAssignedEmployeeName(table.assignedEmployeeName || null);
            setSize(table.capacity);
            setStartWeight(table.expectedWorkWeight?.start || 5);
            setServingWeight(table.expectedWorkWeight?.serving || 4);
            setPaymentWeight(table.expectedWorkWeight?.payment || 1);
        }
    }, [table]);

    const handleSave = async () => {
        if (!table)
            return ;
        // Firestore reference to the table document
        const tableRef = doc(db, 'tables', table.id);

        // Update the table document with new values
        try {
            await updateDoc(tableRef, {
                name,
                assignedEmployeeId,
                assignedEmployeeName,
                capacity: size,
                expectedWorkWeight: {
                    start: startWeight,
                    serving: servingWeight,
                    payment: paymentWeight,
                },
            });
            console.log('Table updated successfully!');

            // Update Table Session as well
            if (table.currentTableSessionId){
                const tableSessionRef = doc(db, 'tableSessions', table.currentTableSessionId);
                await updateDoc(tableSessionRef, {
                    assignedEmployeeId,
                    assignedEmployeeName,
                })
            }
            onClose();
        } catch (error) {
            console.error('Error updating table:', error);
        }
    };

    const handleCreateSession = async () => {
        if (!table)
            return ;
        try {
            // Create Table Session
            const tableSessionsRef = collection(db, "tableSessions");
            const tableSessionRef = await addDoc(tableSessionsRef, {
                restaurantId: table.restaurantId,
                restaurantName: table.restaurantName,
                tableId: table.id,
                tableName: table.name,
                isActive: true,
                startedAt: serverTimestamp(),
                assignedEmployeeId,
                assignedEmployeeName,
            });
            const tableSessionId = tableSessionRef.id;
            // Update Table
            const tableRef = doc(db, "tables", table.id);
            await updateDoc(tableRef, { currentTableSessionId: tableSessionId });
        } catch (error) {
            console.error("Error creating table session:", error);
        }
    }

    const handleCloseSession = async () => {
        if (!table)
            return ;
        const tableRef = doc(db, 'tables', table.id);

        try {
            await updateDoc(tableRef, {
                currentTableSessionId: null,
                assignedEmployeeId: null,
                assignedEmployeeName: null,
            });
            console.log('Session closed successfully!');
        } catch (error) {
            console.error('Error closing session:', error);
        }
    }

    const handleClearAssignment = () => {
        setAssignedEmployeeId(null);
        setAssignedEmployeeName(null);
    };

    // Delete table function
    const handleDelete = async () => {
        if (!table)
            return ;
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
                {table?.currentTableSessionId ? (
                    <Typography
                        variant="h6"
                        component="h2"
                    >
                        <Box display="flex" gap={2}>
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
                                        sx={{ marginRight: 2, fontSize: '18px' }}
                                    />
                                    <Button
                                        onClick={handleClearAssignment}
                                        color="error"
                                        variant='outlined'
                                        endIcon={<PersonRemoveIcon/>}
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
                    <Typography
                        variant="subtitle1"
                        sx={{ mb: 1 }}
                    >
                        Expected Work Weight
                    </Typography>
                    <FormGroup
                        row
                        sx={{ gap: 2 }}
                    >
                        <TextField
                            type="number"
                            value={startWeight}
                            label="Start"
                            onChange={(e) => setStartWeight(+e.target.value)}
                            required
                            inputProps={{ min: 1 }}
                            sx={{ flex: 1 }}
                        />
                        <TextField
                            type="number"
                            value={servingWeight}
                            label="Serving"
                            onChange={(e) => setServingWeight(+e.target.value)}
                            required
                            inputProps={{ min: 1 }}
                            sx={{ flex: 1 }}
                        />
                        <TextField
                            type="number"
                            value={paymentWeight}
                            label="Payment"
                            onChange={(e) => setPaymentWeight(+e.target.value)}
                            required
                            inputProps={{ min: 1 }}
                            sx={{ flex: 1 }}
                        />
                    </FormGroup>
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
