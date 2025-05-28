import { useState } from 'react';
import { Paper, Typography, Box, Stack, Grid, Chip } from '@mui/material';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';
import PersonIcon from '@mui/icons-material/Person';
import { Table, Employee, TableCategory } from '@/types/common';
import TableEditDialog from '@/components/table/TableEditDialog';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

const TableGridView = ({
  restaurantId,
  tables,
  employees,
  selectedCategories,
  tableSizeFilter,
}: {
  restaurantId: string;
  tables: Table[];
  employees: Employee[];
  selectedCategories: TableCategory[];
  tableSizeFilter: string,
}) => {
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
      {selectedCategories.map((category) => (
        <Box
          key={category.id}
          className="mb-8"
        >
          <Typography
            variant="h5"
            sx={{
              mb: 2,
              color: '#663399',
              fontWeight: 'bold',
              fontSize: { md: '1.2rem', lg: '1.4rem', xl: '1.6rem' },
            }}
          >
            {category.name}
          </Typography>
          <Grid
            container
            spacing={3}
          >
            {tables
              .filter(
                (table) => table.category?.id === category.id &&
                (
                  (tableSizeFilter === "Small" && table.capacity <= 4) ||
                  (tableSizeFilter === "Medium" && table.capacity <= 8 && table.capacity > 4) ||
                  (tableSizeFilter === "Large" && table.capacity > 8) ||
                  tableSizeFilter === "All"
                )
              )
              .map((table) => {
                const status = getTableStatus(table.currentTableSessionId);
                return (
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    md={4}
                    lg={4}
                    key={table.id}
                  >
                    <Paper
                      elevation={3}
                      sx={{
                        p: { xs: 1.5, sm: 2, md: 2.5 },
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
                            color="action"
                          />
                          <Typography
                            sx={{ color: '#eee' }}
                            variant="subtitle2"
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
                          <PersonIcon
                            sx={{ color: '#eee' }}
                            color="action"
                          />
                          <Typography
                            sx={{ color: '#eee' }}
                            variant="subtitle2"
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
                                : table.status === 'start'
                                ? '33%'
                                : table.status === 'serving'
                                ? '66%'
                                : table.status === 'payment'
                                ? '100%'
                                : '100%',
                            height: '100%',
                            bgcolor: `${getStatusColor(status)}.main`,
                            transition: 'width 0.3s ease-in-out',
                          }}
                        />
                      </Box>

                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mt={2}
                      >
                        {table.assignedEmployeeId && (
                          <Chip
                            label={table.status}
                            size="small"
                            sx={{
                              fontSize: { xs: '0.65rem', md: '0.7rem' },
                              color: '#eee',
                              backgroundColor: '#444',
                            }}
                            color={getStatusColor(status)}
                            variant="outlined"
                          />
                        )}
                        {table.assignedEmployeeId && (
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                          >
                            <SupportAgentIcon
                              sx={{ color: '#eee' }}
                              fontSize="small"
                              color="action"
                            />
                            <Typography
                              sx={{ color: '#eee' }}
                              variant="body2"
                            >
                              {table.assignedEmployeeName}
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

      {selectedTableId && (
        <TableEditDialog
          open={openEditDialog}
          onClose={handleCloseEditDialog}
          restaurantId={restaurantId}
          tableId={selectedTableId}
          employees={employees}
        />
      )}
    </>
  );
};

export default TableGridView;
