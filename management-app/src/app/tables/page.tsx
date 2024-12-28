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
  SelectChangeEvent,
  Grid,
  Stack,
  Chip,
  Autocomplete,
} from '@mui/material';
import { Employee, Table } from '@/types/common';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';
import PersonIcon from '@mui/icons-material/Person';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import { employeesDummy } from '../data';

const TablesPage = () => {
  const [tables, setTables] = useState<Table[]>([
    // Main Hall
    { id: 0, category: 'Main Hall', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 1, category: 'Main Hall', size: 2, occupied: false, assignedEmployee: null, orders: []},
    { id: 2, category: 'Main Hall', size: 4, occupied: true, assignedEmployee: 'Mary Kong', orders: ['Order 1', 'Order 2'] , status: "payment"},
    { id: 3, category: 'Main Hall', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 4, category: 'Main Hall', size: 10, occupied: true, assignedEmployee: 'Jane Smith', orders: ['Order 3'], status: "payment" },
    { id: 5, category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
    { id: 6, category: 'Main Hall', size: 2, occupied: true, assignedEmployee: 'Kane Lynch', orders: ['Order 4'] , status: "received"},
    { id: 7, category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
    { id: 8, category: 'Main Hall', size: 10, occupied: false, assignedEmployee: null, orders: [] },
    { id: 9, category: 'Main Hall', size: 2, occupied: true, assignedEmployee: 'Mary Kong', orders: ['Order 5', 'Order 6'], status: "serving" },
    { id: 10, category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
  
    // Yard
    { id: 11, category: 'Yard', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 12, category: 'Yard', size: 4, occupied: true, assignedEmployee: 'Jane Smith', orders: ['Order 7'], status: "serving" },
    { id: 13, category: 'Yard', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 14, category: 'Yard', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 15, category: 'Yard', size: 4, occupied: true, assignedEmployee: 'Kane Lynch', orders: ['Order 8'] , status: "received"},
  
    // Terrace
    { id: 16, category: 'Terrace', size: 2, occupied: true, assignedEmployee: 'Mary Kong', orders: ['Order 9'], status: "serving" },
    { id: 17, category: 'Terrace', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 18, category: 'Terrace', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 19, category: 'Terrace', size: 8, occupied: true, assignedEmployee: 'Jane Smith', orders: ['Order 10', 'Order 11'] , status: "payment" },
    { id: 20, category: 'Terrace', size: 4, occupied: false, assignedEmployee: null, orders: [] },
  ]);

  const [employees, setEmployees] = useState<Employee[]>(employeesDummy as Employee[]);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [newTableCategory, setNewTableCategory] = useState<'Main Hall' | 'Yard' | 'Terrace' | string>('Main Hall');
  const [newTableSize, setNewTableSize] = useState<number | null>(null);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [newOrder, setNewOrder] = useState<string>('');
  const [newCategory, setNewCategory] = useState<boolean>(false);
  const [categories, setCategories] = useState<Array<'Main Hall' | 'Yard' | 'Terrace' | string>>(['Main Hall', 'Yard', 'Terrace']);
  const [newCategoryName, setNewCategoryName] = useState<string>('');

  // Function to map 'occupied' boolean to status
  const getTableStatus = (occupied: boolean): 'available' | 'occupied' => {
    return occupied ? 'occupied' : 'available';
  };

  const getStatusColor = (status: 'available' | 'occupied') => {
    switch (status) {
      case 'available':
        return 'success';
      case 'occupied':
        return 'error';
      default:
        return 'default';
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
    if (table.assignedEmployee) {
      const employee = employees.find(emp => emp.employeeName === table.assignedEmployee);
      setSelectedEmployee(employee || null);
    } else {
      setSelectedEmployee(null);
    }
    setOpenAssignDialog(true);
  };

  const handleCloseAssignDialog = () => {
    setOpenAssignDialog(false);
    setSelectedEmployee(null);
    setSelectedTable(null);
  };

  const handleAssignEmployee = () => {
    if (selectedTable && selectedEmployee) {
      setTables(tables.map(table =>
        table.id === selectedTable.id
          ? { ...table, assignedEmployee: selectedEmployee.employeeName, occupied: true }
          : table
      ));
      handleCloseAssignDialog();
    } else {
      alert('Please select an employee to assign.');
    }
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim() && !categories.includes(newCategoryName)) {
      setCategories([...categories, newCategoryName]);
      setNewTableCategory(newCategoryName);
      setNewCategoryName('');
      setNewCategory(false);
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

  const availableEmployees = employees.filter(emp => emp.employeeStatus === 'available' || emp.employeeStatus === 'serving');

  return (
    <Box className="p-8 overflow-y-auto">
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" fontWeight="bold" color="textPrimary">
            Tables Manager
          </Typography>
          {/* Add Employee Button */}
          <Button
            variant="contained"
            sx={{ bgcolor: "#4caf50", "&:hover": { bgcolor: "#388e3c" } }}
            onClick={handleOpenAddDialog}
          >
            Add New Table
          </Button>
        </Box>
        <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="md" fullWidth>
          <DialogTitle>Add New Table</DialogTitle>
          <DialogContent className="flex flex-col gap-4">
            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
                :
                <>
                  <TextField
                    label="New Category Name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    fullWidth
                    sx={{ mt: 2 }}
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
                </>
              }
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

        {/* Render Categories and Tables */}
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
            <Grid container spacing={3}>
              {tables.filter(table => table.category === category).map(table => {
                const status = getTableStatus(table.occupied);
                return (
                  <Grid item xs={12} sm={6} md={4} key={table.id}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: 3,
                        transition: 'transform 0.3s',
                        '&:hover': {
                          transform: 'scale(1.05)',
                        },
                        cursor: table.occupied ? 'pointer' : 'default',
                        borderRadius: 2,
                        bgcolor: `${getStatusColor(status)}.light`,
                        border: `2px solid`,
                        borderColor: `${getStatusColor(status)}.main`,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '100%',
                      }}
                      onClick={() => table.occupied && handleOpenAssignDialog(table)}
                    >
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <TableRestaurantIcon sx={{color: '#eee'}} color="action" />
                          <Typography sx={{color: '#eee'}} variant="subtitle1" fontWeight="bold">
                            Table {table.id}
                          </Typography>
                        </Stack>

                        <Stack direction="row" alignItems="center" spacing={1}>
                          <PersonIcon sx={{color: '#eee'}} color="action" />
                          <Typography sx={{color: '#eee'}} variant="subtitle1">
                            {table.size} seats
                          </Typography>
                        </Stack>
                      </Box>

                      <Box sx={{ width: '100%', height: 10, bgcolor: 'grey.300', borderRadius: 5, overflow: 'hidden', mt: 2 }}>
                        <Box
                          sx={{
                            width:
                              status === 'available' ? '0%':
                              table.status === 'received' ? '33%' :
                              table.status === 'serving' ? '66%' :
                              table.status === 'payment' ? '100%' :
                              '100%',
                            height: '100%',
                            bgcolor: `${getStatusColor(status)}.main`,
                            transition: 'width 0.3s ease-in-out',
                          }}
                        />
                      </Box>

                      <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                        {table.occupied && (
                        <Chip
                          label={table.status}
                          sx={{color: '#eee', backgroundColor: '#444'}}
                          color={getStatusColor(status)}
                          variant="outlined"
                        />)}
                        {table.assignedEmployee && (
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <SupportAgentIcon sx={{color: '#eee'}} fontSize="small" color="action" />
                            <Typography sx={{color: '#eee'}} variant="body2">
                              {table.assignedEmployee}
                            </Typography>
                          </Stack>
                        )}
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        ))}

        {/* Assign Employee Dialog */}
        <Dialog open={openAssignDialog} onClose={handleCloseAssignDialog} maxWidth="sm" fullWidth>
          <DialogTitle>Assign Employee</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <Autocomplete
                options={availableEmployees}
                getOptionLabel={(option) => option.employeeName}
                value={selectedEmployee}
                onChange={(event: any, newValue: Employee | null) => {
                  setSelectedEmployee(newValue);
                }}
                renderInput={(params) => <TextField {...params} label="Select Employee" />}
                noOptionsText="No available employees"
              />
            </FormControl>
            {/* Optional: Add functionality to add orders or other details */}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAssignDialog} color="secondary">Cancel</Button>
            <Button onClick={handleAssignEmployee} color="primary" variant="contained">Assign</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default TablesPage;