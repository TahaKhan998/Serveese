import { useState } from 'react';
import { Paper, Typography, Box, Stack, Grid, Chip } from '@mui/material';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';
import PersonIcon from '@mui/icons-material/Person';
import { Table, Employee } from '@/types/common';
import TableEditDialog from '@/components/table/TableEditDialog';

const TableGridView = ({ tables, employees }: { tables: Table[], employees: Employee[]}) => {
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

    const getTableStatus = (currentTableSessionId: string | null) => {
        return currentTableSessionId ? 'occupied' : 'available';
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

    const handleOpenEditDialog = (id: string) => {
        setSelectedTableId(id);
        setOpenEditDialog(true);
    };

    const handleCloseEditDialog = () => {
        setOpenEditDialog(false);
        setSelectedTableId(null);
    };

    return (
        <>
        <Grid
            container
            spacing={3}
        >
            {tables.map((table) => {
                const status = getTableStatus(table.currentTableSessionId);
                return (
                    <Grid
                        item
                        xs={12}
                        sm={6}
                        md={4}
                        key={table.id}
                    >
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
                            onClick={() => handleOpenEditDialog(table.id)}
                        >
                            <Box
                                display="flex"
                                justifyContent="space-between"
                                alignItems="center"
                                mb={2}
                            >
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={1}
                                >
                                    <TableRestaurantIcon
                                        sx={{ color: '#eee' }}
                                    />
                                    <Typography
                                        sx={{ color: '#eee' }}
                                        variant="subtitle1"
                                        fontWeight="bold"
                                    >
                                        {table.name}
                                    </Typography>
                                </Stack>

                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={1}
                                >
                                    <PersonIcon sx={{ color: '#eee' }} />
                                    <Typography
                                        sx={{ color: '#eee' }}
                                        variant="subtitle1"
                                    >
                                        {table.capacity} seats
                                    </Typography>
                                </Stack>
                            </Box>

                            <Box
                                sx={{
                                    width: '100%',
                                    height: 10,
                                    bgcolor: 'grey.300',
                                    borderRadius: 5,
                                    overflow: 'hidden',
                                    mt: 2,
                                }}
                            >
                                <Box
                                    sx={{
                                        width:
                                            status === 'available'
                                                ? '0%'
                                                : table.status === 'received'
                                                ? '33%'
                                                : table.status === 'serving'
                                                ? '66%'
                                                : table.status === 'payment'
                                                ? '100%'
                                                : '100%',
                                        height: '100%',
                                        bgcolor: `${getStatusColor(
                                            status
                                        )}.main`,
                                        transition: 'width 0.3s ease-in-out',
                                    }}
                                />
                            </Box>

                            <Box
                                display="flex"
                                justifyContent="flex-end"
                                alignItems="right"
                                mt={2}
                            >
                                {table.assignedEmployeeName && (
                                    <Chip
                                        icon={<PersonIcon sx={{ "&&": { color: "white" } }} />}
                                        label={table.assignedEmployeeName}
                                        size="small"
                                        sx={{
                                            bgcolor: 'primary.light',
                                            color: 'primary.contrastText',
                                        }}
                                    />
                                )}
                            </Box>
                        </Paper>
                    </Grid>
                );
            })}
        </Grid>
        {selectedTableId && (
          <TableEditDialog
            open={openEditDialog}
            onClose={handleCloseEditDialog}
            tableId={selectedTableId}
            employees={employees}
          />
        )}
        </>
    );
};

export default TableGridView;
