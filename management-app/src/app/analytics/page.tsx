"use client";
import React, { useMemo, useState } from "react";
import {
  AppBar,
  Tabs,
  Tab,
  Box,
  Typography,
  Paper,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
} from "@mui/material";
import { 
  ChartBarIcon, 
  CurrencyDollarIcon, 
  ClockIcon, 
  UserGroupIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/solid';
import { styled } from "@mui/material/styles";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import useEmployees from "@/hooks/employee/useEmployee";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { Employee } from "@/types/common";
import useOrderAverages from "@/hooks/order/useOrderAverages";
import useOrderRevenue from "@/hooks/order/useOrderRevenue";
import HelpBubble from "@/components/HelpBubble";

type EmployeeData = {
  id: number;
  name: string;
  avatar: string;
  ordersServed: number;
  averageOrderTime: number;
  totalTips: number;
};


const generateEmployeeData = (employees: Employee[]) => {

  return employees.map((emp, index) => ({
    id: index + 1,
    name: emp.employeeName,
    avatar: `https://i.pravatar.cc/150?img=${index + 1}`,
    ordersServed: Math.floor(Math.random() * 150) + 50,
    averageOrderTime: Math.floor(Math.random() * 20) + 5,
    totalTips: Math.floor(Math.random() * 3000) + 1000
  }));
};

const orders = [
  {
    id: "1",
    totalPrice: 50,
    isPaid: true,
    paymentMethod: "Cash",
    status: "Received",
    receivedTime: new Date(),
    preparingTime: new Date(),
    servingTime: new Date(),
    paymentTime: new Date(),
    doneTime: new Date(),
    orderRating: 5,
    isRated: true,
    customerId: "c1",
    sessionId: "s1",
    orderItemIds: []
  },
  {
    id: "2",
    totalPrice: 80,
    isPaid: false,
    paymentMethod: "Card",
    status: "Preparing",
    receivedTime: new Date(),
    preparingTime: new Date(),
    servingTime: new Date(),
    paymentTime: new Date(),
    doneTime: new Date(),
    orderRating: 4,
    isRated: false,
    customerId: "c2",
    sessionId: "s2",
    orderItemIds: []
  }
];

const pieCOLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];


const employeePerformanceData = [
    { name: 'John Doe', ordersServed: 120, averageOrderTime: 15, totalTips: 2400, avatar: 'https://i.pravatar.cc/150?img=1' },
    { name: 'Jane Smith', ordersServed: 95, averageOrderTime: 12, totalTips: 1900, avatar: 'https://i.pravatar.cc/150?img=2' },
    { name: 'Mike Johnson', ordersServed: 110, averageOrderTime: 18, totalTips: 2200, avatar: 'https://i.pravatar.cc/150?img=3' }
  ];
  
  

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
      className="p-4"
    >
      {value === index && <Box>{children}</Box>}
    </Box>
  );
}

function a11yProps(index: number) {
  return {
    id: `dashboard-tab-${index}`,
    "aria-controls": `dashboard-tabpanel-${index}`,
  };
}

interface OrderData {
  step: string;
  timestamp: string;
  duration: number;
}


const DashboardContainer = styled(Paper)(({ theme }) => ({
  margin: theme.spacing(3),
  padding: theme.spacing(3),
  borderRadius: theme.spacing(1),
  backgroundColor: "#FFFFFF"
}));

function Dashboard() {
  const [tabValue, setTabValue] = useState(0);
  const [selectedPeriod, setSelectedPeriod] = useState("This Month");
  const [selectedMonth, setSelectedMonth] = useState("Feb");
  const [employeeData, setEmployeeData] = useState<Employee[]>([]);
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [visibleEmployees, setVisibleEmployees] = useState(12);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof typeof employees[0] | null, 
    direction: 'ascending' | 'descending'
  }>({ key: null, direction: 'ascending' });
  const [orderData, setOrderData] = useState<OrderData[]>([
    { step: "Received", timestamp: "2023-07-20 10:00", duration: 0 },
    { step: "Preparing", timestamp: "2023-07-20 10:05", duration: 5 },
    { step: "Served", timestamp: "2023-07-20 10:20", duration: 15 },
    { step: "Payment", timestamp: "2023-07-20 10:25", duration: 5 },
    { step: "Complete", timestamp: "2023-07-20 10:30", duration: 5 },
  ]);

    const getEmployees = useEmployees()
    const { authEmployee } = useUserAuth();
    const restaurantId = authEmployee?.restaurantId;

    const getOrderAverages = useOrderAverages();
    const getOrderRevenue = useOrderRevenue();
    const [totalTime, setTotalTime] = useState(0);
    const [bottleneckStep, setBottleneckStep] = useState("");
    const [monthlyRevenue, setMonthlyRevenue] = useState(0);

    const [orderProcessingData, setOrderProcessingData] = useState([
      { stage: 'Received', avgTime: 0, color: '#10B981' },
      { stage: 'Preparing', avgTime: 0, color: '#F43F5E' },
      { stage: 'Served', avgTime: 0, color: '#3B82F6' },
      { stage: 'Payment', avgTime: 0, color: '#8B5CF6' }
    ]);

    const [barData, setBarData] = useState([
      { name: "Received", time: 0 },
      { name: "Preparing", time: 0 },
      { name: "Serving", time: 0 },
      { name: "Payment", time: 0 },
    ]);
    
    const [pieData, setPieData] = useState([
      { name: "Received", value: 0 },
      { name: "Preparing", value: 0 },
      { name: "Serving", value: 0 },
      { name: "Payment", value: 0 },
    ]);

    const [dailyRevenueData, setDailyRevenueData] = useState<{ date: string; revenue: number; month: string }[]>([]);
    
    const [monthlyRevenueData, setMonthlyRevenueData] = useState<{ date: string; revenue: number; color: string }[]>([]);

    React.useEffect(() => {
      const fetchRevenue = async () => {
        const { dailyOrderRevenue, monthlyOrderRevenue } = await getOrderRevenue(restaurantId);
        setDailyRevenueData(dailyOrderRevenue);
        setMonthlyRevenueData(monthlyOrderRevenue);
        if (monthlyOrderRevenue.length > 0) {
          setMonthlyRevenue(monthlyOrderRevenue[monthlyOrderRevenue.length - 1].revenue);
        }
        console.log(dailyOrderRevenue,monthlyOrderRevenue )
      }
      fetchRevenue()
      const fetchEmployees = async () => {
        const data = await getEmployees(restaurantId);
        if (data)
          setEmployeeData(data);
      };
  
      fetchEmployees();

      const fetchAverages = async () => {
        const data = await getOrderAverages(restaurantId);
        console.log(data)
        if (data) {
          const received = Math.round(data.receivedAverage);
          const preparing = Math.round(data.preparingAverage);
          const serving = Math.round(data.servingAverage);
          const payment = Math.round(data.paymentAverage);
          const total = received + preparing + serving + payment;
          setTotalTime(total);
      
          setBarData([
            { name: "Received", time: received },
            { name: "Preparing", time: preparing },
            { name: "Serving", time: serving },
            { name: "Payment", time: payment },
          ]);
          setPieData([
            { name: "Received", value: total ? received / total : 0 },
            { name: "Preparing", value: total ? preparing / total : 0 },
            { name: "Serving", value: total ? serving / total : 0 },
            { name: "Payment", value: total ? payment / total : 0 },
          ]);
          
          setOrderProcessingData(prev => prev.map(item => ({
            ...item,
            avgTime: item.stage === "Received" ? received :
                     item.stage === "Preparing" ? preparing :
                     item.stage === "Served" ? serving :
                     item.stage === "Payment" ? payment : item.avgTime
          })));

      
      
          let bottleneck = "Received";
          let maxTime = received;

          if (preparing > maxTime) {
            bottleneck = "Preparing";
            maxTime = preparing;
          }
          if (serving > maxTime) {
            bottleneck = "Serving";
            maxTime = serving;
          }
          if (payment > maxTime) {
            bottleneck = "Payment";
            maxTime = payment;
          }
          setBottleneckStep(bottleneck);
        }
      }
      fetchAverages()

    },[])

    React.useEffect(() => {
      setEmployees(generateEmployeeData(employeeData))
    },[employeeData])




  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const filterData = (selected: string, selectedMonth: string) => {
    const currentMonth = selectedMonth || "May"; 
    
    switch (selected) {
      case "This Month":
        return dailyRevenueData.filter((data) => data.month === currentMonth);
      case "Last Month":
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        const lastMonthName = lastMonth.toLocaleString("default", { month: "short" });
        return dailyRevenueData.filter((data) => data.month === lastMonthName);
      case "Last Year":
        return monthlyRevenueData;
      default:
        return monthlyRevenueData;
    }
  };

  const MonthlyRevenueChart = () => {
    const data = filterData(selectedPeriod, selectedMonth);

    return (
      <Box className="bg-white rounded-2xl shadow-md p-6 h-full">
        <Box className="flex justify-between items-center mb-4">
          <Typography className="text-2xl font-bold text-gray-800">Revenue</Typography>
          <FormControl className="w-40" variant="outlined">
            <InputLabel>Time Period</InputLabel>
            <Select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              label="Time Period"
            >
              <MenuItem value="This Month">This Month</MenuItem>
              <MenuItem value="Last Month">Last Month</MenuItem>
              <MenuItem value="Last Year">Last Year</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#8884d8" />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    );
  };


  const sortedEmployees = useMemo(() => {
    if (!sortConfig.key) return employees;
    
    return [...employees].sort((a, b) => {
      if (a[sortConfig.key!] < b[sortConfig.key!]) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (a[sortConfig.key!] > b[sortConfig.key!]) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
  }, [employees, sortConfig]);

  const handleSort = (key: keyof typeof employees[0]) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'ascending' 
        ? 'descending' 
        : 'ascending'
    }));
  };

  const loadMoreEmployees = () => {
    setVisibleEmployees(prev => Math.min(prev + 6, employees.length));
  };
  

  return (
  <Box className="p-1">
    <DashboardContainer elevation={4}>
      <AppBar position="static" color="transparent" elevation={0} className="rounded-t-md">
        <Tabs value={tabValue} onChange={handleTabChange} indicatorColor="primary" textColor="primary" variant="scrollable" scrollButtons="auto">
          <Tab label="Overview" {...a11yProps(0)} />
          <Tab label="Employee Performance" {...a11yProps(1)} />
          <Tab label="Order Timestamps" {...a11yProps(2)} /> </Tabs>
      </AppBar>
      <TabPanel value={tabValue} index={0}>
        <Box className="p-1">
          <Box className="mx-auto">
            <Box className="flex items-center justify-between mb-12 bg-white shadow-lg rounded-2xl p-6">
              <Box className="flex items-center space-x-4">
                <ChartBarIcon className="h-12 w-12 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-800">
                                Restaurant Performance Dashboard
                            </h1> </Box>
              <Box className="flex items-center space-x-2 text-gray-600">
                <ClockIcon className="h-6 w-6" />
                <Typography>{new Date().toLocaleDateString()}</Typography>
              </Box>
            </Box>
            <Box className="grid md:grid-cols-3 gap-6 mb-8"> {[ { icon: UserGroupIcon, title: 'Total Employees', value: employeeData.length }, { icon: CurrencyDollarIcon, title: 'Monthly Revenue', value: `$${monthlyRevenue}` }, { icon: ChartBarIcon, title: 'Avg Order Time', value: `${totalTime} mins` } ].map((stat, index) => (
              <Box key={stat.title} className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all">
                <Box className="flex items-center space-x-4">
                  <stat.icon className="h-12 w-12 text-blue-600" />
                  <Box>
                    <Typography className="text-gray-500 text-sm">{stat.title}</Typography>
                    <Typography className="text-2xl font-bold text-gray-800">{stat.value}</Typography>
                  </Box>
                </Box>
              </Box> ))} 
            </Box>
            <Box className="grid md:grid-cols-2 gap-8">
            <Box sx={{ py: { xs: 2, md: 3 } }}> 
              <Typography
                variant="h4" 
                component="h2" 
                className="text-gray-800"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  fontWeight: 'bold',
                  fontSize: { xs: '1.5rem', sm: '1.75rem', md: '1.875rem', lg: '2rem' }, 
                }}
              >
                <EmojiEventsIcon className="text-blue-600" sx={{
                  fontSize: { xs: '2.25rem', sm: '2.5rem', md: '2.75rem', lg: '3rem' }, 
                  mr: { xs: 1, sm: 1.5 }, 
                }} />
                Top Employees
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 } }}> {/* Replaces space-y-6 for cards */}
                {employeePerformanceData.map((employee, index) => (
                  <Box
                    key={employee.name}
                    className="shadow-md hover:shadow-xl"
                    sx={{
                      backgroundColor: 'background.paper', 
                      borderRadius: '16px', 
                      p: { xs: 2, sm: 2.5, md: 3 },
                      display: 'flex',
                      alignItems: 'center',
                      gap: { xs: 2, sm: 2.5, md: 3 },
                      transition: 'all 0.3s ease-in-out',
                    }}
                  >
                    {/* Avatar */}
                    <Box
                      component="img"
                      src={employee.avatar}
                      alt={employee.name}
                      className="border-4 border-blue-100"
                      sx={{
                        // Responsive avatar size
                        width: { xs: 56, sm: 64, md: 72, lg: 80 }, 
                        height: { xs: 56, sm: 64, md: 72, lg: 80 },
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />

                    {/* Employee Info */}
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography
                        variant="h6" // Suitable for a name heading within a card
                        component="h3"
                        sx={{
                          fontWeight: 'semibold', // MUI uses 'medium' or 'bold'
                          color: 'text.primary', // "text-gray-800"
                          // Responsive font size for employee name
                          fontSize: { xs: '1rem', sm: '1.1rem', md: '1.15rem', lg: '1.25rem' }, // Tailwind text-xl is 1.25rem
                          mb: 0.5, // Small margin below name
                        }}
                      >
                        {employee.name}
                      </Typography>

                      {/* Stats Container */}
                      <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between', // Keeps items spaced out
                        alignItems: 'baseline', // Aligns text nicely
                        mt: { xs: 1, sm: 1.5 }, // "mt-2"
                        flexWrap: 'wrap', // Allow stats to wrap on smaller laptop screens
                        gap: { xs: 2, md: 3 } // Spacing between stat items when inline or wrapped
                      }}>
                        {/* Stat Block 1: Orders */}
                        <Box sx={{ textAlign: { xs: 'left', sm: 'left' }, minWidth: {xs: '70px', sm:'80px'} /* Help with wrapping */ }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: {xs: '0.7rem', sm: '0.75rem', md: '0.8rem'} }}> {/* Tailwind text-sm */}
                            Orders
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'primary.main', fontSize: {xs: '0.85rem', sm: '0.9rem', md: '1rem'} }}>
                            {employee.ordersServed}
                          </Typography>
                        </Box>

                        {/* Stat Block 2: Avg Time */}
                        <Box sx={{ textAlign: { xs: 'left', sm: 'left' }, minWidth: {xs: '70px', sm:'80px'} }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: {xs: '0.7rem', sm: '0.75rem', md: '0.8rem'} }}>
                            Avg Time
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'success.main', fontSize: {xs: '0.85rem', sm: '0.9rem', md: '1rem'} }}> {/* text-green-600 */}
                            {employee.averageOrderTime} min
                          </Typography>
                        </Box>

                        {/* Stat Block 3: Revenue */}
                        <Box sx={{ textAlign: { xs: 'left', sm: 'left' }, minWidth: {xs: '70px', sm:'80px'} }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: {xs: '0.7rem', sm: '0.75rem', md: '0.8rem'} }}>
                            Revenue
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'secondary.main', /* Assuming purple is secondary */ fontSize: {xs: '0.85rem', sm: '0.9rem', md: '1rem'} }}> {/* text-purple-600 */}
                            ${employee.totalTips} {/* Assuming totalTips is the revenue metric */}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
              <MonthlyRevenueChart /> 
              </Box>
          </Box>
        </Box>
      </TabPanel>
      <TabPanel value={tabValue} index={1}>
        <Box className="p-1">
          <Box className="mx-auto">
            <Box className="flex items-center justify-between mb-12 bg-white shadow-lg rounded-2xl p-6">
              <Box className="flex items-center space-x-4">
                <ChartBarIcon className="h-12 w-12 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-800">
                              Employee Performance Details
                              </h1> </Box>
              <Box className="flex items-center space-x-2 text-gray-600">
                <ClockIcon className="h-6 w-6" />
                <Typography>{new Date().toLocaleDateString()}</Typography>
              </Box>
            </Box> 
            <Box className="bg-white rounded-2xl shadow-md p-6 mb-8">
              <Box className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Employee Performance</h2>
                <Box className="flex space-x-4"> {(['ordersServed', 'averageOrderTime', 'totalTips'] as const).map((key) => (
                  <Button key={key} onClick={()=> handleSort(key)} className="flex items-center space-x-1 text-gray-600 hover:text-blue-600" >
                    <Typography className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</Typography> {sortConfig.key === key && ( sortConfig.direction === 'ascending' ?
                    <ArrowUpIcon className="h-4 w-4" /> :
                    <ArrowDownIcon className="h-4 w-4" /> )} </Button> ))} </Box>
              </Box>
              <Grid container spacing={{ xs: 2, md: 3 }}> 
                {sortedEmployees.slice(0, visibleEmployees).map((employee, index) => (
                  <Grid item xs={12} sm={12} md={6} lg={4} key={employee.id}>
                    <Box
                      sx={{
                        backgroundColor: '#f9fafb', 
                        borderRadius: '1rem', 
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', 
                        p: { xs: 2, sm: 2.5, md: 3 },
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 2, sm: 2.5, md: 3 }, 
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', 
                        },
                        height: '100%', 
                      }}
                    >
                      {/* Avatar */}
                      <Box
                        component="img"
                        src={employee.avatar}
                        alt={employee.name}
                        sx={{
                          width: { xs: 56, sm: 64, md: 72, lg: 80 },  
                          height: { xs: 56, sm: 64, md: 72, lg: 80 }, 
                          borderRadius: '50%',
                          border: '4px solid #dbeafe', 
                          objectFit: 'cover',
                        }}
                      />

                      <Box sx={{ flexGrow: 1 }}>
                        <Typography 
                          variant="h6" 
                          component="h3"
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.1rem', md: '1.15rem', lg: '1.25rem' }, 
                            fontWeight: 600, 
                            color: '#1f2937',    
                            mb: 0.5, 
                          }}
                        >
                          {employee.name}
                        </Typography>

                        <Box sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          mt: { xs: 1, sm: 1.5 },
                          flexWrap: 'wrap',  
                          gap: { xs: 1.5, md: 2 } 
                        }}>
                          <Box sx={{ textAlign: { xs: 'left', sm: 'left' }, minWidth: {xs: '70px', sm: '80px'} }}>
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' }, 
                                color: '#6b7280', 
                              }}
                            >
                              Orders
                            </Typography>
                            <Typography
                              variant="subtitle1" 
                              sx={{
                                fontWeight: 'bold',
                                color: '#2563eb', 
                                fontSize: { xs: '0.85rem', sm: '0.9rem', md: '1rem' },
                              }}
                            >
                              {employee.ordersServed}
                            </Typography>
                          </Box>

                          <Box sx={{ textAlign: { xs: 'left', sm: 'left' }, minWidth: {xs: '70px', sm: '80px'} }}>
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' },
                                color: '#6b7280',
                              }}
                            >
                              Avg Time
                            </Typography>
                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontWeight: 'bold',
                                color: '#16a34a', 
                                fontSize: { xs: '0.85rem', sm: '0.9rem', md: '1rem' },
                              }}
                            >
                              {employee.averageOrderTime} min
                            </Typography>
                          </Box>

                          <Box sx={{ textAlign: { xs: 'left', sm: 'left' }, minWidth: {xs: '70px', sm: '80px'} }}>
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' },
                                color: '#6b7280',
                              }}
                            >
                              Tips
                            </Typography>
                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontWeight: 'bold',
                                color: '#9333ea', 
                                fontSize: { xs: '0.85rem', sm: '0.9rem', md: '1rem' },
                              }}
                            >
                              ${employee.totalTips}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
              {visibleEmployees < employees.length && (
                <Box className="flex justify-center mt-8">
                  <Button onClick={loadMoreEmployees} className="bg-blue-600 text-white px-6 py-3 rounded-full shadow-md hover:bg-blue-700 transition-all"> Load More Employees </Button>
                </Box> )} </Box>
        </Box>
      </Box>
    </TabPanel>
    <TabPanel value={tabValue} index={2}>
      <Box className="p-1">
        <Box className="flex items-center justify-between mb-12 bg-white shadow-lg rounded-2xl p-6">
          <Box className="flex items-center space-x-4">
            <ChartBarIcon className="h-12 w-12 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">
                    Order Timestamps Analytics
                  </h1> </Box>
          <Box className="flex items-center space-x-2 text-gray-600">
            <ClockIcon className="h-6 w-6" />
            <Typography>{new Date().toLocaleDateString()}</Typography>
          </Box>
        </Box>
        <Box className="mx-auto">
          <Box className="grid md:grid-cols-3 gap-6 mb-8"> {[ { icon: UserGroupIcon, title: 'Total Duration', value: totalTime }, { icon: CurrencyDollarIcon, title: 'Bottleneck Step', value: bottleneckStep }, { icon: ChartBarIcon, title: 'Unusual Lengths', value: '7' } ].map((stat, index) => (
            <Box key={stat.title} className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all">
              <Box className="flex items-center space-x-4">
                <stat.icon className="h-12 w-12 text-blue-600" />
                <Box>
                  <Typography className="text-gray-500 text-sm">{stat.title}</Typography>
                  <Typography className="text-2xl font-bold text-gray-800">{stat.value}</Typography>
                </Box>
              </Box>
            </Box> ))} </Box>
          <Box className="grid md:grid-cols-2 gap-8">
            <Paper elevation={3} sx={{ p: 2, borderRadius: 2, mb: 8 }}>
              <Typography variant="h6" sx={{fontWeight: 'bolder', marginBottom: 6}} gutterBottom> Average Time Spent per Step </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="time" fill="#0088FE" /> </BarChart>
              </ResponsiveContainer>
            </Paper>
            <Paper elevation={3} sx={{ p: 2, borderRadius: 2, mb: 8 }}>
              <Typography variant="h6" sx={{fontWeight: 'bolder', marginBottom: 6}} gutterBottom> Order Status Duration Distribution </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value"> {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieCOLORS[index % pieCOLORS.length]} /> ))} </Pie>
                  <Tooltip />
                  <Legend /> </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Box>
          <Box className="bg-white rounded-2xl shadow-md p-6 mt-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Processing Averages</h2>
            <Box className="grid grid-cols-4 gap-4"> {orderProcessingData.map(stage => (
              <Box key={stage.stage} className="text-center p-4 rounded-lg" style={{ backgroundColor: `${stage.color}20` }}>
                <Typography className="text-lg font-semibold" style={{ color: stage.color }}> {stage.stage} </Typography>
                <Typography className="text-2xl font-bold" style={{ color: stage.color }}> {stage.avgTime} min </Typography>
              </Box> ))} 
            </Box>
          </Box> {/*
          <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" color="textSecondary" gutterBottom> Archived Orders </Typography>
            <Grid container spacing={4}> {activeOrders.map((order) => (
              <Grid item xs={12} md={6} lg={4} key={order.id}>
                <Paper elevation={3} sx={{ p: 2, borderRadius: 2, display: "flex", flexDirection: "column", alignItems: "flex-start", position: "relative", "&:hover": { borderColor: "primary.main", }, }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                    <Typography variant="body2" fontWeight="medium"> {order.id} </Typography>
                    <Chip label={order.currentStep} color="primary" size="small" /> </Box>
                  <Typography variant="body2" color="textSecondary" mb={1}> {order.customerName} </Typography>
                  <Typography variant="body1" color="primary" fontWeight="bold"> ${order.total.toFixed(2)} </Typography>
                  <Box className="order-details-tooltip" sx={{ position: "absolute", top: "-100%", left: "50%", transform: "translateX(-50%)", bgcolor: "grey.800", color: "white", p: 2, borderRadius: 1, boxShadow: 2, opacity: 0, transition: "opacity 0.2s", "&:hover": { opacity: 1, }, }}>
                    <Typography variant="body2" fontWeight="medium" mb={1}> Order Details </Typography>
                    <Typography variant="body2" mb={1}> <strong>Customer:</strong> {order.customerName} </Typography>
                    <Typography variant="body2" mb={1}> <strong>Started:</strong> {order.startTime} </Typography>
                    <Typography variant="body2" mb={1}> <strong>Items:</strong> {order.items.join(", ")} </Typography>
                    <Typography variant="body2"> <strong>Total:</strong> ${order.total.toFixed(2)} </Typography>
                  </Box>
                </Paper>
              </Grid> ))} </Grid>
          </Paper>*/} 
        </Box>
      </Box>
    </TabPanel>
    </DashboardContainer>
    <HelpBubble message={
      "Welcome to Analytics page.\\n" +
      "See how your restaurant is doing — your revenue, employee performance, and other statistics.\\n" +
      "Dive into the numbers and spot new opportunities!"}/>
    </Box>
  );
}

export default Dashboard;