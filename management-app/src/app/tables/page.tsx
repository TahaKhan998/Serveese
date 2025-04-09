"use client";
import React, { useState } from 'react';
import {
  Button,
  Box,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { useEmployeesByStatuses } from '@/hooks/employee/useEmloyeesByStatuses';
import { useTables } from '@/hooks/table/useTables';
import TableGridView from '@/components/table/TableGridView';
import TableCreateDialog from '@/components/table/TableCreateDialog';

const TablesPage = () => {
  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;
  const { employees } = useEmployeesByStatuses(['available', 'serving'], {field: 'isEmployee', value: true});
  const { tables } = useTables();
  const [openAddDialog, setOpenAddDialog] = useState(false);

  const handleOpenAddDialog = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
  };

  
  return (
    <Box className="p-8 overflow-y-auto">
      <Box sx={{ p: 3 }}>
        <TableCreateDialog restaurantId={restaurantId} open={openAddDialog} onClose={handleCloseAddDialog} />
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
        >       
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>      
            {/* Add Table Button */}
            <Button
              variant="contained"
              sx={{  fontSize: 18,width: 200, height: 60, borderRadius: 30, bgcolor: "#4caf50", "&:hover": { bgcolor: "#388e3c" } }}
              startIcon={<AddIcon />}
              onClick={handleOpenAddDialog}
            >
              New Table
            </Button>
          </Box>
        </Box>
        <TableGridView tables={tables} employees={employees}/>
      </Box>
    </Box>
  );
};

export default TablesPage;