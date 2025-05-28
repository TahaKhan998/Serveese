'use client';
import React, { useEffect, useState } from 'react';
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
import AddIcon from '@mui/icons-material/Add';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { useEmployeesByStatuses } from '@/hooks/employee/useEmloyeesByStatuses';
import { useTables } from '@/hooks/table/useTables';
import TableGridView from '@/components/table/TableGridView';
import TableCreateDialog from '@/components/table/TableCreateDialog';
import { useTableCategories } from '@/hooks/table/useTableCategory';
import { TableCategory } from '@/types/common';

const TablesPage = () => {
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;
  if (!restaurantId) return ;
  const { employees } = useEmployeesByStatuses(['available', 'serving'], {
    field: 'isEmployee',
    value: true,
  });
  const { categories } = useTableCategories();
  const [selectedCategories, setSelectedCategories] =
    useState<TableCategory[]>(categories);
  const { tables } = useTables();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [tableSizeFilter, setTableSizeFilter] = useState<string>('All');

  const handleOpenAddDialog = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
  };


  const handleCategoryChange = (event: SelectChangeEvent<string[]>) => {
    const selectedIds = event.target.value;
    if (selectedIds.includes('all')) {
      setSelectedCategories(categories);
    } else {
      const selected = categories.filter((cat) => selectedIds.includes(cat.id));
      setSelectedCategories(selected);
    }
  };

  useEffect(() => {
    if (categories.length > 0) {
      setSelectedCategories(categories); // Select all by default
    }
  }, [categories]);

  return (
    <Box className="p-8 overflow-y-auto">
      <Box sx={{ p: 3 }}>
        <TableCreateDialog
          restaurantId={restaurantId}
          open={openAddDialog}
          onClose={handleCloseAddDialog}
        />
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 4,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box
            sx={{
              justifyContent: 'flex-start',
            }}
          >
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="category-filter-label">
                Filter by Category
              </InputLabel>
              <Select<string[]>
                labelId="category-filter-label"
                multiple
                displayEmpty
                value={selectedCategories.map((cat) => cat.id)}
                sx={{ backgroundColor: 'white' }}
                onChange={handleCategoryChange}
                input={<OutlinedInput label="Filter by Category" />}
                renderValue={(selected) => {
                  if (selected.length === 0) {
                    return 'None';
                  }
                  if (selected.length === categories.length) {
                    return `All Categories`;
                  }
                  if (selected.length >= 3) {
                    return `${selected.length} selected`;
                  }
                }}
                inputProps={{ 'aria-label': 'Without label' }}
              >
                <MenuItem
                  value="all"
                  style={{
                    fontWeight:
                      selectedCategories.length === categories.length
                        ? 'bold'
                        : 'normal',
                  }}
                >
                  <Checkbox
                    checked={selectedCategories.length === categories.length}
                  />
                  <ListItemText primary={'All'} />
                </MenuItem>

                <Divider />

                {categories.map((category) => (
                  <MenuItem
                    key={category.id}
                    value={category.id}
                  >
                    <Checkbox
                      checked={selectedCategories.some(
                        (cat) => cat.id === category.id
                      )}
                    />
                    <ListItemText primary={category.name} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200, marginLeft: 5 }}>
              <InputLabel id="category-filter-label">Filter by Size</InputLabel>
              <Select
                labelId="category-filter-label"
                value={tableSizeFilter}
                sx={{ backgroundColor: 'white' }}
                onChange={(e) => setTableSizeFilter(e.target.value)}
                input={<OutlinedInput label="Filter by Size" />}
                inputProps={{ 'aria-label': 'Without label' }}
              >
                <MenuItem value="All">All</MenuItem>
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
              sx={{
                fontSize: { md: '0.9rem', lg: '1rem', xl: '1.05rem' }, // Adjusted font sizes
                padding: { md: '8px 16px', lg: '10px 20px', xl: '12px 24px' }, // Responsive padding
                bgcolor: '#4caf50',
                '&:hover': {
                  bgcolor: '#388e3c',
                },
              }}
              onClick={handleOpenAddDialog}
            >
              Add New Table
            </Button>
          </Box>
        </Box>
        <TableGridView
          restaurantId={restaurantId}
          tables={tables}
          employees={employees}
          selectedCategories={selectedCategories}
          tableSizeFilter={tableSizeFilter}
        />
      </Box>
    </Box>
  );
};

export default TablesPage;
