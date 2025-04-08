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
} from '@mui/material';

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
    const [assignedEmployeeId, setAssignedEmployeeId] = useState<string | null>(
        null
    );
    const [assignedEmployeeName, setAssignedEmployeeName] = useState<
        string | null
    >(null);
    const [size, setSize] = useState(1);

    useEffect(() => {
        if (table) {
            setName(table.name);
            setAssignedEmployeeId(table.assignedEmployeeId || null);
            setAssignedEmployeeName(table.assignedEmployeeName || null);
            setSize(table.capacity);
        }
    }, [table]);

    const handleSave = () => {
        // Submit logic here
        onClose();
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
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <FormControl sx={{ marginTop: 2, flex: 5 }}>
                        <InputLabel>Assigned To</InputLabel>
                        <Select
                            value={assignedEmployeeName}
                            label="Assigned To"
                            onChange={(e) => {
                                const selectedEmployee = employees.find(
                                    (emp) => emp.employeeID === e.target.value
                                );
                                if (!selectedEmployee)
                                  return ;
                                setAssignedEmployeeName(
                                    selectedEmployee.employeeName
                                );
                                setAssignedEmployeeId(
                                    selectedEmployee.employeeID
                                );
                            }}
                        >
                            {employees.map((emp) => (
                                <MenuItem
                                    key={emp.employeeID}
                                    value={emp.employeeID}
                                >
                                    {emp.employeeName}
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
                <Button
                    onClick={onClose}
                    color="secondary"
                >
                    Cancel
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
