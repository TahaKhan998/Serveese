"use client";
import React, { useState, ChangeEvent, useEffect } from 'react';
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
import { Employee, Table } from '@/types/common';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';
import PersonIcon from '@mui/icons-material/Person';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import { dummyTables, employeesDummy } from '../data';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { useEmployeesByStatuses } from '@/hooks/employee/useEmloyeesByStatus';
import { useTables } from '@/hooks/table/useTables';
import TableGridView from '@/components/table/TableGridView';

const TablesPage = () => {
  const { authEmployee } = useUserAuth();
  const { employees } = useEmployeesByStatuses(['available', 'serving']);
  // const [tables, setTables] = useState<Table[]>(dummyTables);
  const { tables } = useTables();
  // const [employees, setEmployees] = useState<Employee[]>(employeesDummy as Employee[]);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editTable, setEditTable] = useState<Table | null>(null);
  const [editTableName, setEditTableName] = useState<string>('');
  const [editTableCategory, setEditTableCategory] = useState<string>('Main Hall');
  const [editTableSize, setEditTableSize] = useState<number | null>(0);
  const [editAssignedEmployee, setEditAssignedEmployee] = useState<Employee | null>(null);
  const [editDefaultEmployee, setEditDefaultEmployee] = useState<Employee | null>(null);
  const [newTableCategory, setNewTableCategory] = useState<'Main Hall' | 'Yard' | 'Terrace' | string>('Main Hall');
  const [newTableSize, setNewTableSize] = useState<number | null>(0);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [newCategory, setNewCategory] = useState<boolean>(false);
  const [categories, setCategories] = useState<Array<'Main Hall' | 'Yard' | 'Terrace' | string>>(['Main Hall', 'Yard', 'Terrace']);
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [newTableName, setNewTableName] = useState<string>('');
  const [defaultEmployee, setDefaultEmployee] = useState<Employee | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(categories);
  const [tableSizeFilter, setTableSizeFilter] = useState<string>('All');

  
  const handleOpenAddDialog = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setNewTableName('');
    setNewTableCategory('Main Hall');
    setNewTableSize(null);
    setNewCategoryName('');
    setDefaultEmployee(null);
  };

  const handleAddTable = () => {
    if (!newTableName.trim()) {
      alert('Table name is required.');
      return;
    }
    
    // const newId = tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1;
    const assignedEmployee = defaultEmployee ? defaultEmployee.employeeName : null;
    
    // const newTable: Table = {
    //   id: newId,
    //   name: newTableName.trim(),
    //   category: newTableCategory,
    //   size: newTableSize ?? 2,
    //   occupied: assignedEmployee ? true : false,
    //   assignedEmployee: assignedEmployee,
    //   orders: [],
    // };
    // setTables([...tables, newTable]);
    handleCloseAddDialog();
  };

  const handleOpenEditDialog = (table: Table) => {
    setEditTable(table);
    setEditTableName(table.name);
    setEditTableCategory(table.category);
    // setEditTableSize(table.size);
    // const employee = employees.find(emp => emp.employeeName === table.assignedEmployee) || null;
    // const defEmployee = employees.find(emp => emp.employeeName === table.defaultEmployee) || null;
    // setEditDefaultEmployee(defEmployee);
    // setEditAssignedEmployee(employee);
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setOpenEditDialog(false);
    setEditTable(null);
    setEditTableName('');
    setEditTableCategory('Main Hall');
    setEditTableSize(null);
    setEditAssignedEmployee(null);
    setEditDefaultEmployee(null);
  };

  const handleSaveEditTable = () => {
    if (!editTableName.trim()) {
      alert('Table name is required.');
      return;
    }
    
    if (editTableSize === null || editTableSize <= 0) {
      alert('Please enter a valid table size.');
      return;
    }
  
    if (editTable) {
      const updatedTables = tables.map(table =>
        table.id === editTable.id
          ? {
              ...table,
              name: editTableName.trim(),
              category: editTableCategory,
              size: editTableSize,
              assignedEmployee: editAssignedEmployee ? editAssignedEmployee.employeeName : null,
              occupied: editAssignedEmployee ? true : false,
            }
          : table
      );
      // setTables(updatedTables);
      console.log('Updated Tables:', updatedTables); // Log the updated tables
    }
    
    handleCloseEditDialog();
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

  const handleCategoryChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value;
    if (value.includes('all')) {
      return;
    }

    setSelectedCategories([...value]);
  };

  const handleSelectAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories);
    }
  };

  const handleTableFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value;
    setTableSizeFilter(value)
    // if(value == 'All')
    //   setTables(dummyTables);
  };

  // const availableEmployees = employees.filter(emp => emp.employeeStatus === 'available' || emp.employeeStatus === 'serving');

  return (
    <Box className="p-8 overflow-y-auto">
      <Box sx={{ p: 3 }}>
      {employees.map( emp => (
        <div key={emp.employeeID}>
        <h1>{emp.employeeName}</h1>
        <h2>{emp.employeeStatus}</h2>
        </div>
      ))}

        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
            flexWrap: 'wrap',
            gap: 2
          }}
        ><Box sx={{
          justifyContent: "flex-start",
        }}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="category-filter-label">Filter by Category</InputLabel>
              <Select
                labelId="category-filter-label"
                multiple
                displayEmpty
                value={selectedCategories || []}
                sx={{backgroundColor: 'white', width: 350, height: 60}}
                onChange={handleCategoryChange}
                input={<OutlinedInput label="Filter by Category" />}
                renderValue={(selected) => {
                  if (selected.length === 0) {
                    return 'None';
                  }
                  if (selected.length === 1) {
                    return selected;
                  }
                  if(selected.length > 1 && selected.length < categories.length){
                    return 'Few Selected'
                  }
                  if (selected.length === categories.length) {
                    return `All Categories`;
                  }
                  if (selected.length >= 3) {
                    return `${selected.length}+ selected`;
                  }
                  
                }}

                inputProps={{ 'aria-label': 'Without label' }}
              >
                <MenuItem
                  value="all"
                  onClick={handleSelectAll}
                  style={{ fontWeight: selectedCategories.length === categories.length ? 'bold' : 'normal' }}
                >
                  <Checkbox checked={selectedCategories.length === categories.length} />
                  <ListItemText primary={"All"} />
                </MenuItem>
                
                <Divider />

                {categories.map((category) => (
                  <MenuItem key={category} value={category || ''}>
                    <Checkbox checked={selectedCategories.includes(category)} />
                    <ListItemText primary={category} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200, marginLeft: 5 }}>
              <InputLabel id="category-filter-label">Filter by Size</InputLabel>
              <Select
                labelId="category-filter-label"
                value={tableSizeFilter || ''}
                sx={{ backgroundColor: 'white', width: 350, height: 60 }}
                onChange={(e) => setTableSizeFilter(e.target.value)}
                input={<OutlinedInput label="Filter by Size" />}
                inputProps={{ 'aria-label': 'Without label' }}
              >
                <MenuItem value="All">
                  All
                </MenuItem>
                <MenuItem value="Small">Small</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Large">Large</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>      
            {/* Add Table Button */}
            <Button
              variant="contained"
              sx={{  fontSize: 18,width: 200, height: 60, bgcolor: "#4caf50", "&:hover": { bgcolor: "#388e3c" } }}
              onClick={handleOpenAddDialog}
            >
              Add New Table
            </Button>
          </Box>
        </Box>
        {/* <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="md" fullWidth>
          <DialogTitle>Add New Table</DialogTitle>
          <DialogContent className="flex flex-col gap-4">
            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {newCategory === false ?
                <>
                  <FormControl sx={{ marginTop: 2, flex: 5 }}>
                    <InputLabel id="category-label">Category</InputLabel>
                    <Select
                      labelId="category-label"
                      value={newTableCategory || ''}
                      label="Category"
                      onChange={(e: SelectChangeEvent<string>) => setNewTableCategory(e.target.value)}
                    >
                      {categories.map((category, index) => (
                        <MenuItem key={index} value={category || ''}>{category}</MenuItem>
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
                    value={newCategoryName || ''}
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
                value={newTableSize || 0}
                label="Size"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTableSize(+e.target.value)}
              />
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog} color="secondary">Cancel</Button>
            <Button onClick={handleAddTable} color="primary" variant="contained">Add</Button>
          </DialogActions>
        </Dialog> */}
        <TableGridView tables={tables} employees={employees}/>
      </Box>
    </Box>
  );
};

export default TablesPage;