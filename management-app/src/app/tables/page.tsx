'use client';
import React, { useState } from 'react';
import { Button, Box, keyframes } from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { useEmployeesByStatuses } from '@/hooks/employee/useEmloyeesByStatus';
import { useTables } from '@/hooks/table/useTables';
import TableGridView from '@/components/table/TableGridView';
import TableCreateDialog from '@/components/table/TableCreateDialog';
import HelpBubble from '@/components/HelpBubble';

const wiggle = keyframes`
  0% { transform: translateX(0); }
  25% { transform: translateX(5px); }
  50% { transform: translateX(0); }
  75% { transform: translateX(-5px); }
  100% { transform: translateX(0); }
`;

const TablesPage = () => {
    const { authEmployee } = useUserAuth();
    const restaurantId = authEmployee?.restaurantId;
    const { employees } = useEmployeesByStatuses(['available', 'serving']);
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {/* Add Table Button */}
                        <Button
                            variant="contained"
                            sx={{
                                fontSize: 18,
                                width: 200,
                                height: 60,
                                bgcolor: '#4caf50',
                                animation: 'pulse 2s infinite',
                                '@keyframes pulse': {
                                    '0%': {
                                        transform: 'scale(1)',
                                        boxShadow:
                                            '0 0 0 0 rgba(76, 175, 80, 0.7)',
                                    },
                                    '70%': {
                                        transform: 'scale(1.05)',
                                        boxShadow:
                                            '0 0 0 10px rgba(76, 175, 80, 0)',
                                    },
                                    '100%': {
                                        transform: 'scale(1)',
                                        boxShadow:
                                            '0 0 0 0 rgba(76, 175, 80, 0)',
                                    },
                                },
                                '&:hover': {
                                    bgcolor: '#388e3c',
                                },
                            }}
                            onClick={handleOpenAddDialog}
                        >
                            Add New Table
                        </Button>
                        <Box
                            sx={{
                                position: 'absolute',
                                top: -20,
                                right: -30,
                                fontSize: 32,
                                animation: `${wiggle} 1.5s infinite`,
                            }}
                        >
                            👆
                        </Box>
                    </Box>
                </Box>
                <TableGridView
                    tables={tables}
                    employees={employees}
                />
            </Box>
            <HelpBubble message={
              "Welcome to the Tables page!\\n" +
              "Here you can view and manage all your tables.\\n" +
              "Green means the table is available, while red indicates it’s currently occupied.\\n" +
              "Click on any table to edit its details or assign an employee.\\n" +
              "To create a new table, just click the button at the top left."
            } />
        </Box>
    );
};

export default TablesPage;
