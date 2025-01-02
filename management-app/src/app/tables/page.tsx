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
import { employeesDummy } from '../data';

const TablesPage = () => {
  const [tables, setTables] = useState<Table[]>([
    // Main Hall
    { id: 0, name:"Table 0" , category: 'Main Hall', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 1, name:"Table 1" , category: 'Main Hall', size: 2, occupied: false, assignedEmployee: null, orders: []},
    { id: 2, name:"Table 2" , category: 'Main Hall', size: 4, occupied: true, assignedEmployee: 'Mary Kong', orders: ['Order 1', 'Order 2'] , status: "payment"},
    { id: 3, name:"Table 3" , category: 'Main Hall', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 4, name:"Table 4" , category: 'Main Hall', size: 10, occupied: true, assignedEmployee: 'Jane Smith', orders: ['Order 3'], status: "payment" },
    { id: 5, name:"Table 5" , category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
    { id: 6, name:"Table 6" , category: 'Main Hall', size: 2, occupied: true, assignedEmployee: 'Kane Lynch', orders: ['Order 4'] , status: "received"},
    { id: 7, name:"Table 7" , category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
    { id: 8, name:"Table 8" , category: 'Main Hall', size: 10, occupied: false, assignedEmployee: null, orders: [] },
    { id: 9, name:"Table 9" , category: 'Main Hall', size: 2, occupied: true, assignedEmployee: 'Mary Kong', orders: ['Order 5', 'Order 6'], status: "serving" },
    { id: 10, name:"Table 10" , category: 'Main Hall', size: 4, occupied: false, assignedEmployee: null, orders: [] },
  
    // Yard
    { id: 11, name:"Table 11" , category: 'Yard', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 12, name:"Table 12" , category: 'Yard', size: 4, occupied: true, assignedEmployee: 'Jane Smith', orders: ['Order 7'], status: "serving" },
    { id: 13, name:"Table 13" , category: 'Yard', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 14, name:"Table 14" , category: 'Yard', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 15, name:"Table 15" , category: 'Yard', size: 4, occupied: true, assignedEmployee: 'Kane Lynch', orders: ['Order 8'] , status: "received"},
  
    // Terrace
    { id: 16, name:"Table 16" ,category: 'Terrace', size: 2, occupied: true, assignedEmployee: 'Mary Kong', orders: ['Order 9'], status: "serving" },
    { id: 17, name:"Table 17" , category: 'Terrace', size: 12, occupied: false, assignedEmployee: null, orders: [] },
    { id: 18, name:"Table 18" , category: 'Terrace', size: 2, occupied: false, assignedEmployee: null, orders: [] },
    { id: 19, name:"Table 19" , category: 'Terrace', size: 8, occupied: true, assignedEmployee: 'Jane Smith', orders: ['Order 10', 'Order 11'] , status: "payment" },
    { id: 20, name:"Table 20" , category: 'Terrace', size: 4, occupied: false, assignedEmployee: null, orders: [] },
  ]);

  const [employees, setEmployees] = useState<Employee[]>(employeesDummy as Employee[]);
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
    
    const newId = tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1;
    const assignedEmployee = defaultEmployee ? defaultEmployee.employeeName : null;
    
    const newTable: Table = {
      id: newId,
      name: newTableName.trim(),
      category: newTableCategory,
      size: newTableSize ?? 2,
      occupied: assignedEmployee ? true : false,
      assignedEmployee: assignedEmployee,
      orders: [],
    };
    setTables([...tables, newTable]);
    handleCloseAddDialog();
  };

  const handleOpenEditDialog = (table: Table) => {
    setEditTable(table);
    setEditTableName(table.name);
    setEditTableCategory(table.category);
    setEditTableSize(table.size);
    const employee = employees.find(emp => emp.employeeName === table.assignedEmployee) || null;
    const defEmployee = employees.find(emp => emp.employeeName === table.defaultEmployee) || null;
    setEditDefaultEmployee(defEmployee);
    setEditAssignedEmployee(employee);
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
      setTables(updatedTables);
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
    if(value == 'All')
      setTables
  };

  const availableEmployees = employees.filter(emp => emp.employeeStatus === 'available' || emp.employeeStatus === 'serving');

  return (
    <Box className="p-8 overflow-y-auto">
      <Box sx={{ p: 3 }}>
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
        </Dialog>

        {/* Render Categories and Tables */}
        {selectedCategories.map(category => (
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
              {tables.filter(table => table.category === category && 
                (
                  (tableSizeFilter === "Small" && table.size <= 4) ||
                  (tableSizeFilter === "Medium" && table.size <= 8 && table.size > 4) ||
                  (tableSizeFilter === "Large" && table.size > 8) ||
                  tableSizeFilter === "All"
                )
              ).map(table => {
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
                        cursor: 'pointer',
                        borderRadius: 2,
                        bgcolor: `${getStatusColor(status)}.light`,
                        border: `2px solid`,
                        borderColor: `${getStatusColor(status)}.main`,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '100%',
                      }}
                      onClick={() => handleOpenEditDialog(table)}
                    >
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <TableRestaurantIcon sx={{color: '#eee'}} color="action" />
                          <Typography sx={{color: '#eee'}} variant="subtitle1" fontWeight="bold">
                            {table.name}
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
        <Dialog open={openEditDialog} onClose={handleCloseEditDialog} maxWidth="md" fullWidth>
          <DialogTitle>Edit Table</DialogTitle>
          <DialogContent className="flex flex-col gap-4">
            <TextField
              label="Table Name"
              value={editTableName || ''}
              onChange={(e) => setEditTableName(e.target.value)}
              fullWidth
              required
              sx={{ mt: 2 }}
            />
            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {/* Category Selection */}
              <FormControl sx={{ marginTop: 2, flex: 5 }}>
                <InputLabel id="edit-category-label">Category</InputLabel>
                <Select
                  labelId="edit-category-label"
                  value={editTableCategory || ''}
                  label="Category"
                  onChange={(e: SelectChangeEvent<string>) => setEditTableCategory(e.target.value)}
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
            </Box>
            <FormControl fullWidth>
              <TextField
                id="edit-size-input"
                type="number"
                value={editTableSize || 0}
                label="Size"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditTableSize(+e.target.value)}
                required
                inputProps={{ min: 1 }}
              />
            </FormControl>
            {editTable?.occupied && (
            <FormControl fullWidth>
              <Autocomplete
                options={availableEmployees}
                getOptionLabel={(option) => option.employeeName}
                value={editAssignedEmployee || undefined}
                onChange={(event: any, newValue: Employee | null) => {
                  setEditAssignedEmployee(newValue);
                }}
                renderInput={(params) => <TextField {...params} label="Assigned Employee" />}
                noOptionsText="No available employees"
              />
            </FormControl>)}
            <FormControl fullWidth>
              <Autocomplete
                options={availableEmployees}
                getOptionLabel={(option) => option.employeeName}
                value={editDefaultEmployee|| undefined}
                onChange={(event: any, newValue: Employee | null) => {
                  setEditDefaultEmployee(newValue);
                }}
                renderInput={(params) => <TextField {...params} label="Default Employee (Optional)" />}
                noOptionsText="No available employees"
              />
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseEditDialog} color="secondary">Cancel</Button>
            <Button onClick={handleSaveEditTable} color="primary" variant="contained">Save</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default TablesPage;