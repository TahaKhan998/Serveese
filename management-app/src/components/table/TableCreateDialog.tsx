import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Typography,
  Box,
  Paper,
  OutlinedInput,
  SelectChangeEvent,
  Grid,
  Stack,
  Chip,
  Autocomplete,
  ListItemText,
  Checkbox,
  Divider,
} from '@mui/material';

import { db } from '@/app/firebase/config';
import {
  doc,
  getDoc,
  getDocs,
  addDoc,
  collection,
  query,
  where,
} from 'firebase/firestore';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import { useTableCategories } from '@/hooks/table/useTableCategory';
import { TableCategory } from '@/types/common';

interface TableCreateDialogProps {
  restaurantId: string | undefined;
  open: boolean;
  onClose: () => void;
}

const TableCreateDialog: React.FC<TableCreateDialogProps> = ({
  restaurantId,
  open,
  onClose,
}) => {
  const { categories } = useTableCategories();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TableCategory | null>(null);
  const [size, setSize] = useState(1);

  const [newCategory, setNewCategory] = useState<boolean>(false);
  const [newCategoryName, setNewCategoryName] = useState<string>('');

  const handleAddCategory = async () => {
    if (newCategoryName.trim()) {
      const catRef = collection(db, 'tableCategories');
      // Check for existing category with the same name and restaurantId
      const q = query(
        catRef,
        where('restaurantId', '==', restaurantId),
        where('name', '==', newCategoryName)
      );
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        return alert('Category name must be unique.');
      }

      await addDoc(catRef, {
        restaurantId,
        name: newCategoryName,
      });
      setNewCategoryName('');
      setNewCategory(false);
    } else {
      alert('Category name must not be empty.');
    }
  };

  const handleCreate = async () => {
    if (!restaurantId) return;
    try {
      // Get restaurant name
      const restaurantDocRef = doc(db, 'restaurant', restaurantId);
      const docSnapshot = await getDoc(restaurantDocRef);

      if (docSnapshot.exists()) {
        const restaurantName = docSnapshot.data()?.name;
        const tableRef = collection(db, 'tables');
        const newTable = {
          name,
          category,
          capacity: size,
          restaurantId,
          restaurantName,
          expectedWorkWeight: {
            start: 5,
            serving: 4,
            payment: 1,
          },
        };

        // Add the new table to Firestore
        await addDoc(tableRef, newTable);
        console.log('Table created successfully!');
        setName('');
        setCategory(null);
        setSize(1);
        onClose();
      }
    } catch (error) {
      console.error('Error creating table:', error);
    }
  };

  const handleCategorySelect = (selectedId: string) => {
    if (!selectedId) {
      setCategory(null);
      return;
    }

    const selectedCategory =
      categories.find((cat) => cat.id === selectedId) || null;
    setCategory(selectedCategory);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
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
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {newCategory === false ? (
            <>
              <FormControl sx={{ flex: 5 }}>
                <InputLabel
                  id="category-label"
                  required
                >
                  Category
                </InputLabel>
                <Select
                  labelId="category-label"
                  value={category?.id || ''}
                  label="Category"
                  onChange={(e: SelectChangeEvent<string>) =>
                    handleCategorySelect(e.target.value)
                  }
                >
                  {/* <MenuItem value="">
                    <em>None</em>
                  </MenuItem> */}
                  {categories.map((category) => (
                    <MenuItem
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <IconButton
                onClick={() => setNewCategory(true)}
                sx={{
                  backgroundColor: 'green',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: '#388e3c',
                  },
                  margin: 1,
                }}
              >
                <AddIcon />
              </IconButton>
            </>
          ) : (
            <>
              <TextField
                label="New Category Name"
                value={newCategoryName || ''}
                onChange={(e) => setNewCategoryName(e.target.value)}
                fullWidth
                sx={{}}
              />
              <IconButton
                onClick={handleAddCategory}
                sx={{
                  backgroundColor: 'green',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: '#388e3c',
                  },
                  margin: 1,
                }}
              >
                <CheckIcon />
              </IconButton>
              <IconButton
                onClick={() => setNewCategory(false)}
                sx={{
                  backgroundColor: 'red',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: '#9e0b00',
                  },
                  margin: 1,
                }}
              >
                <ClearIcon />
              </IconButton>
            </>
          )}
        </Box>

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
        <Button
          onClick={onClose}
          color="secondary"
          variant="outlined"
        >
          Cancel
        </Button>
        <Button
          onClick={handleCreate}
          color="primary"
          variant="contained"
        >
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TableCreateDialog;
