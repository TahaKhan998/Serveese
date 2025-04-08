import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControl,
    Typography,
} from '@mui/material';
import { db } from '@/app/firebase/config';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';

interface TableCreateDialogProps {
    restaurantId: string | undefined,
    open: boolean;
    onClose: () => void;
}

const TableCreateDialog: React.FC<TableCreateDialogProps> = ({ restaurantId, open, onClose }) => {
    const [name, setName] = useState('');
    const [size, setSize] = useState(1);

    const handleCreate = async () => {
        if (!restaurantId)
            return ;
        try {
            // Get restaurant name
            const restaurantDocRef = doc(db, 'restaurant', restaurantId);
            const docSnapshot = await getDoc(restaurantDocRef);

            if (docSnapshot.exists()) {
                const restaurantName = docSnapshot.data()?.name;
                // Reference to the 'tables' collection in Firestore
                const tableRef = collection(db, 'tables');
                const newTable = {
                    name,
                    capacity: size,
                    restaurantId,
                    restaurantName
                };

                // Add the new table to Firestore
                await addDoc(tableRef, newTable);
                console.log('Table created successfully!');
                setName('');
                setSize(1);
                onClose(); 
                }
            
        } catch (error) {
            console.error('Error creating table:', error);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Create Table</DialogTitle>
            <DialogContent className="flex flex-col gap-4">
                <TextField
                    label="Table Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    fullWidth
                    required
                    sx={{ mt: 2 }}
                />
                <FormControl fullWidth>
                    <TextField
                        id="create-size-input"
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
                <Button onClick={handleCreate} color="primary" variant="contained">
                    Create
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TableCreateDialog;
