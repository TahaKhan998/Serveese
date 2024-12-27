"use client";
import React, { useState, ChangeEvent } from 'react';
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
  SelectChangeEvent
} from '@mui/material';
import { Table } from '@/types/common';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';

const TablesPage = () => {
  const [tables, setTables] = useState<Table[]>([
    // Main Hall
    { id: 0, category: 'Main Hall', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 1, category: 'Main Hall', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 2, category: 'Main Hall', size: 4, occupied: true, assignedEmployee: 'Alice', orders: ['Order 1', 'Order 2'] },
    { id: 3, category: 'Main Hall', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 4, category: 'Main Hall', size: 10, occupied: true, assignedEmployee: 'Bob', orders: ['Order 3'] },
    { id: 5, category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
    { id: 6, category: 'Main Hall', size: 2, occupied: true, assignedEmployee: 'Charlie', orders: ['Order 4'] },
    { id: 7, category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
    { id: 8, category: 'Main Hall', size: 10, occupied: false, assignedEmployee: null, orders: [] },
    { id: 9, category: 'Main Hall', size: 2, occupied: true, assignedEmployee: 'Alice', orders: ['Order 5', 'Order 6'] },
    { id: 10, category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
  
    // Yard
    { id: 11, category: 'Yard', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 12, category: 'Yard', size: 4, occupied: true, assignedEmployee: 'Charlie', orders: ['Order 7'] },
    { id: 13, category: 'Yard', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 14, category: 'Yard', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 15, category: 'Yard', size: 4, occupied: true, assignedEmployee: 'Eve', orders: ['Order 8'] },
  
    // Terrace
    { id: 16, category: 'Terrace', size: 2, occupied: true, assignedEmployee: 'Alice', orders: ['Order 9'] },
    { id: 17, category: 'Terrace', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 18, category: 'Terrace', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 19, category: 'Terrace', size: 8, occupied: true, assignedEmployee: 'Eve', orders: ['Order 10', 'Order 11'] },
    { id: 20, category: 'Terrace', size: 4, occupied: false, assignedEmployee: null, orders: [] },
  ]);

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [newTableCategory, setNewTableCategory] = useState<'Main Hall' | 'Yard' | 'Terrace' | string>('Main Hall');
  const [newTableSize, setNewTableSize] = useState<number | null>(null);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [newAssignedEmployee, setNewAssignedEmployee] = useState<string>('');
  const [newOrder, setNewOrder] = useState<string>('');
  const [newCategory, setNewCategory] = useState<boolean>(false);
  const [categories, setCategories] = useState<Array<'Main Hall' | 'Yard' | 'Terrace' | string>>(['Main Hall', 'Yard', 'Terrace']);
  const [newCategoryName, setNewCategoryName] = useState<string>('');

  const getWidthClasses = (size: number) => {
    if (size < 3) {
      return 'w-32';
    } else if (size >= 4 && size <= 6) {
      return 'w-48';
    } else if (size >= 7 && size <= 9) {
      return 'w-64';
    } else {
      return 'w-80';
    }
  };

  const handleOpenAddDialog = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setNewTableCategory('Main Hall');
    setNewTableSize(null);
    setNewCategoryName('');
  };

  const handleAddTable = () => {
    const newId = tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1;
    const newTable: Table = {
      id: newId,
      category: newTableCategory,
      size: newTableSize ?? 2,
      occupied: false,
      assignedEmployee: null,
      orders: [],
    };
    setTables([...tables, newTable]);
    handleCloseAddDialog();
  };

  const handleOpenAssignDialog = (table: Table) => {
    setSelectedTable(table);
    setNewAssignedEmployee(table.assignedEmployee || '');
    setOpenAssignDialog(true);
  };

  const handleCloseAssignDialog = () => {
    setOpenAssignDialog(false);
  };

  const handleAssignEmployee = () => {
    if (selectedTable) {
      setTables(tables.map(table =>
        table.id === selectedTable.id
          ? { ...table, assignedEmployee: newAssignedEmployee }
          : table
      ));
    }
    handleCloseAssignDialog();
  };

  const handleAddOrder = () => {
    if (selectedTable && newOrder.trim() !== '') {
      setTables(tables.map((table) =>
        table.id === selectedTable.id
          ? { ...table, orders: [...table.orders, newOrder] }
          : table
      ));
      setNewOrder('');
    } else {
      alert('Please enter a valid order.');
    }
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim() && !categories.includes(newCategoryName)) {
      setCategories([...categories, newCategoryName]);
      setNewTableCategory(newCategoryName); 
      setNewCategoryName(''); 
      setNewCategory(false)
    } else {
      alert('Category name must be unique and not empty.');
    }
  };

  React.useEffect(() => {
    if (selectedTable) {
      const updatedTable = tables.find(table => table.id === selectedTable.id);
      if (updatedTable) {
        setSelectedTable(updatedTable);
      }
    }
  }, [tables]);

  return (
    <Box className="p-8 overflow-y-auto">
      <Box sx={{ p: 3 }}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: "#EEA734",
            color: "#FFFFFF",
            borderRadius: "12px",
            fontWeight: "bold",
            fontSize: "1.8rem",
            padding: "12px 24px",
            marginBottom: "20px",
            "&:hover": {
              backgroundColor: "#FFC700",
            },
          }}
          onClick={handleOpenAddDialog}
        >
          Add New Table
        </Button>
        <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="md" fullWidth>
          <DialogTitle>Add New Table</DialogTitle>
          <DialogContent className="flex flex-col gap-4">
            <Box sx={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                {newCategory === false ? 
                <>
                    <FormControl sx={{ marginTop: 2, flex: 5 }}>
                        <InputLabel id="category-label">Category</InputLabel>
                        <Select
                            labelId="category-label"
                            value={newTableCategory}
                            label="Category"
                            onChange={(e: SelectChangeEvent<string>) => setNewTableCategory(e.target.value)}
                        >
                            {categories.map((category, index) => (
                            <MenuItem key={index} value={category}>{category}</MenuItem>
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
                        marginTop: 2
                    }}
                    >
                    <AddIcon />
                    </IconButton>
                </>
                :<>
                    <TextField
                    label="New Category Name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    fullWidth
                    sx={{ mt: 2 }}
                    />
                    <IconButton
                    onClick={handleAddCategory }
                    sx={{
                        backgroundColor: 'green',
                        color: 'white',
                        '&:hover': {
                        backgroundColor: '#388e3c',
                        },
                        margin: 1,
                        marginTop: 2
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
                        marginTop: 2
                    }}
                    >
                    <ClearIcon />
                    </IconButton>
                </>}
            </Box>
            <FormControl fullWidth>
              <TextField
                id="size-input"
                type="number"
                value={newTableSize}
                label="Size"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTableSize(+e.target.value)}
                />
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog} color="secondary">Cancel</Button>
            <Button onClick={handleAddTable} color="primary" variant="contained">Add</Button>
          </DialogActions>
        </Dialog>
        {categories.map(category => (
          <Box key={category} className="mb-8">
            <Typography
              variant="h5"
              sx={{
                mb: 2,
                color: "#663399",
                fontWeight: "bold",
                fontSize: "2.3rem",
              }}
            >
              {category}
            </Typography>
            <Box className="flex flex-wrap gap-4">
              {tables.filter(table => table.category === category).map(table => (
                <Paper
                  key={table.id}
                  onClick={() => table.occupied && handleOpenAssignDialog(table)}
                  className={`${getWidthClasses(table.size ?? 6)} h-32 flex items-center justify-center cursor-pointer transition transform hover:scale-105 ${table.occupied ? 'bg-red-500' : 'bg-green-500'}`}
                  elevation={3}
                >
                  <Typography variant="subtitle1" className="text-white font-semibold">
                    Table {table.id} ({table.size})
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default TablesPage;
