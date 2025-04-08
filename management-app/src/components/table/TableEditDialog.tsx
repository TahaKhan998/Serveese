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
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Chip,
    IconButton
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore'; // Import deleteDoc
import { db } from '@/app/firebase/config';
import { Employee, Table } from '@/types/common';

interface TableEditDialogProps {
    open: boolean;
    onClose: () => void;
    table: Table;
    employees: Employee[];
}

const TableEditDialog: React.FC<TableEditDialogProps> = ({
    open,
    onClose,
    table,
    employees,
}) => {
    const [name, setName] = useState('');
    const [assignedEmployeeId, setAssignedEmployeeId] = useState<string | null>(null);
    const [assignedEmployeeName, setAssignedEmployeeName] = useState<string | null>(null);
    const [size, setSize] = useState(1);

    useEffect(() => {
        if (table) {
            setName(table.name);
            setAssignedEmployeeId(table.assignedEmployeeId || null); // Set to null if no employee assigned
            setAssignedEmployeeName(table.assignedEmployeeName || null); // Set to null if no employee assigned
            setSize(table.capacity);
        }
    }, [table]);

    const handleSave = async () => {
        // Firestore reference to the table document
        const tableRef = doc(db, 'tables', table.id);

        // Update the table document with new values
        try {
            await updateDoc(tableRef, {
                name,
                assignedEmployeeId,
                assignedEmployeeName,
                capacity: size,
            });

            console.log('Table updated successfully!');
            onClose();
        } catch (error) {
            console.error('Error updating table:', error);
        }
    };

    const handleClearAssignment = () => {
        setAssignedEmployeeId(null);
        setAssignedEmployeeName(null);
    };

    // Delete table function
    const handleDelete = async () => {
        try {
            const tableRef = doc(db, 'tables', table.id);
            await deleteDoc(tableRef);  // Delete the table from Firestore

            console.log('Table deleted successfully!');
            onClose();
        } catch (error) {
            console.error('Error deleting table:', error);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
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
                
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                    <Typography variant="body2" sx={{ marginRight: 2 }}>
                        Assigned To:
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {assignedEmployeeName ? (
                            <>
                                <Chip
                                    label={assignedEmployeeName}
                                    color="primary"
                                    sx={{ marginRight: 2 }}
                                />
                                <IconButton
                                    onClick={handleClearAssignment}
                                    color="error"
                                    sx={{
                                        borderRadius: '50%', 
                                        backgroundColor: 'white',  
                                        '&:hover': {
                                            backgroundColor: 'lightcoral',  
                                        },
                                    }}
                                >
                                    <DeleteOutlineIcon sx={{ color: 'red' }} /> 
                                </IconButton>
                            </>
                        ) : (
                            <Typography variant="body2" sx={{ color: 'gray' }}>
                                No one assigned
                            </Typography>
                        )}
                    </Box>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <FormControl sx={{ marginTop: 2, flex: 5 }}>
                        <InputLabel>Assign To</InputLabel>
                        <Select
                            value={assignedEmployeeId || ''}
                            label="Assigned To"
                            onChange={(e) => {
                                const selectedEmployee = employees.find(
                                    (emp) => emp.employeeID === e.target.value
                                );
                                if (selectedEmployee) {
                                    setAssignedEmployeeName(selectedEmployee.employeeName);
                                    setAssignedEmployeeId(selectedEmployee.employeeID);
                                }
                            }}
                        >
                            {employees.map((emp) => (
                                <MenuItem key={emp.employeeID} value={emp.employeeID}>
                                    {emp.employeeName} {/* Display employee name */}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                <FormControl fullWidth>
                    <TextField
                        id="edit-size-input"
                        type="number"
                        value={size}
                        label="Size"
                        onChange={(e) => setSize(+e.target.value)}
                        required
                        inputProps={{ min: 1 }}
                    />
                </FormControl>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="secondary">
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
                <Button onClick={handleSave} color="primary" variant="contained">
                    Save
                </Button>               
            </DialogActions>
        </Dialog>
    );
};

export default TableEditDialog;
