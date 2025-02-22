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



const generateEmployeeData = () => {
  const names = [
    'John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Williams', 
    'David Brown', 'Emily Davis', 'Chris Wilson', 'Amanda Martinez', 
    'Ryan Taylor', 'Jessica Anderson', 'Tom Harris', 'Lisa Rodriguez',
    'Alex Lee', 'Emma Thompson', 'Daniel Clark', 'Olivia White'
  ];

  return names.map((name, index) => ({
    id: index + 1,
    name,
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

const barData = [
  { name: 'Received', time: 4 },
  { name: 'Preparing', time: 14 },
  { name: 'Serving', time: 27 },
  { name: 'Payment', time: 9 },
];

const pieData = [
  { name: 'Received', value: 1 },
  { name: 'Preparing', value: 5 },
  { name: 'Serving', value: 3 },
  { name: 'Payment', value: 1 },
];

const pieCOLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const employees = [
  {
    employeeEmail: "john@example.com",
    employeePhoneNo: "1234567890",
    employeeID: "emp1",
    employeeName: "John Doe",
    employeeRole: { isEmployee: true, isManager: false },
    restaurantId: "r1",
    employeeStatus: "Active",
    tableNumbers: ["T1", "T2"]
  },
  {
    employeeEmail: "jane@example.com",
    employeePhoneNo: "0987654321",
    employeeID: "emp2",
    employeeName: "Jane Smith",
    employeeRole: { isEmployee: true, isManager: true },
    restaurantId: "r1",
    employeeStatus: "Active",
    tableNumbers: ["T3"]
  }
];

const tableSessions = [
  {
    id: "s1",
    restaurantId: "r1",
    restaurantName: "Delicious Dine",
    tableId: "t1",
    tableName: "Table 1",
    tableNumber: 1,
    isActive: true,
    inactivityCheck: false,
    startedAt: { seconds: 1670000000 },
    completedAt: undefined,
    customers: [],
    orders: []
  },
  {
    id: "s2",
    restaurantId: "r1",
    restaurantName: "Delicious Dine",
    tableId: "t2",
    tableName: "Table 2",
    tableNumber: 2,
    isActive: false,
    inactivityCheck: false,
    startedAt: { seconds: 1660000000 },
    completedAt: { seconds: 1660003600 },
    customers: [],
    orders: []
  }
];

const employeePerformanceData = [
    { name: 'John Doe', ordersServed: 120, averageOrderTime: 15, totalTips: 2400, avatar: 'https://i.pravatar.cc/150?img=1' },
    { name: 'Jane Smith', ordersServed: 95, averageOrderTime: 12, totalTips: 1900, avatar: 'https://i.pravatar.cc/150?img=2' },
    { name: 'Mike Johnson', ordersServed: 110, averageOrderTime: 18, totalTips: 2200, avatar: 'https://i.pravatar.cc/150?img=3' }
  ];
  
  const dailyRevenueData = [
    { date: "2025-01-01", revenue: 100, month: "Jan" },
    { date: "2025-01-02", revenue: 120, month: "Jan" },
    { date: "2025-01-03", revenue: 130, month: "Jan" },
    { date: "2025-01-04", revenue: 110, month: "Jan" },
    { date: "2025-01-05", revenue: 140, month: "Jan" },
    { date: "2025-01-06", revenue: 160, month: "Jan" },
    { date: "2025-01-07", revenue: 150, month: "Jan" },
    { date: "2025-01-08", revenue: 155, month: "Jan" },
    { date: "2025-01-09", revenue: 165, month: "Jan" },
    { date: "2025-01-10", revenue: 175, month: "Jan" },
    { date: "2025-01-11", revenue: 180, month: "Jan" },
    { date: "2025-01-12", revenue: 190, month: "Jan" },
    { date: "2025-01-13", revenue: 200, month: "Jan" },
    { date: "2025-01-14", revenue: 210, month: "Jan" },
    { date: "2025-01-15", revenue: 220, month: "Jan" },
    { date: "2025-01-16", revenue: 230, month: "Jan" },
    { date: "2025-01-17", revenue: 240, month: "Jan" },
    { date: "2025-01-18", revenue: 250, month: "Jan" },
    { date: "2025-01-19", revenue: 260, month: "Jan" },
    { date: "2025-01-20", revenue: 270, month: "Jan" },
    { date: "2025-01-21", revenue: 280, month: "Jan" },
    { date: "2025-01-22", revenue: 290, month: "Jan" },
    { date: "2025-01-23", revenue: 300, month: "Jan" },
    { date: "2025-01-24", revenue: 310, month: "Jan" },
    { date: "2025-01-25", revenue: 320, month: "Jan" },
    { date: "2025-01-26", revenue: 330, month: "Jan" },
    { date: "2025-01-27", revenue: 340, month: "Jan" },
    { date: "2025-01-28", revenue: 350, month: "Jan" },
    { date: "2025-01-29", revenue: 360, month: "Jan" },
    { date: "2025-01-30", revenue: 370, month: "Jan" },
    { date: "2025-01-31", revenue: 380, month: "Jan" },

    { date: "2025-02-01", revenue: 150, month: "Feb" },
    { date: "2025-02-02", revenue: 170, month: "Feb" },
    { date: "2025-02-03", revenue: 160, month: "Feb" },
    { date: "2025-02-04", revenue: 180, month: "Feb" },
    { date: "2025-02-05", revenue: 200, month: "Feb" },
    { date: "2025-02-06", revenue: 210, month: "Feb" },
    { date: "2025-02-07", revenue: 220, month: "Feb" },
    { date: "2025-02-08", revenue: 230, month: "Feb" },
    { date: "2025-02-09", revenue: 240, month: "Feb" },
    { date: "2025-02-10", revenue: 250, month: "Feb" },
    { date: "2025-02-11", revenue: 260, month: "Feb" },
    { date: "2025-02-12", revenue: 270, month: "Feb" },
    { date: "2025-02-13", revenue: 280, month: "Feb" },
    { date: "2025-02-14", revenue: 290, month: "Feb" },
    { date: "2025-02-15", revenue: 300, month: "Feb" },
    { date: "2025-02-16", revenue: 310, month: "Feb" },
    { date: "2025-02-17", revenue: 320, month: "Feb" },
    { date: "2025-02-18", revenue: 330, month: "Feb" },
    { date: "2025-02-19", revenue: 340, month: "Feb" },
    { date: "2025-02-20", revenue: 350, month: "Feb" },
    { date: "2025-02-21", revenue: 360, month: "Feb" },
    { date: "2025-02-22", revenue: 370, month: "Feb" },
    { date: "2025-02-23", revenue: 380, month: "Feb" },
    { date: "2025-02-24", revenue: 390, month: "Feb" },
    { date: "2025-02-25", revenue: 400, month: "Feb" },
    { date: "2025-02-26", revenue: 410, month: "Feb" },
    { date: "2025-02-27", revenue: 420, month: "Feb" },
    { date: "2025-02-28", revenue: 430, month: "Feb" }
];
  
  const monthlyRevenueData = [
    { date: "Jan", revenue: 4000, color: "#3B82F6" },
    { date: "Feb", revenue: 3000, color: "#10B981" },
    { date: "Mar", revenue: 5000, color: "#6366F1" },
    { date: "Apr", revenue: 4500, color: "#F43F5E" },
    { date: "May", revenue: 6000, color: "#8B5CF6" },
    { date: "Jun", revenue: 7000, color: "#EAB308" },
    { date: "Jul", revenue: 6500, color: "#9333EA" },
    { date: "Aug", revenue: 8000, color: "#0EA5E9" },
    { date: "Sep", revenue: 4500, color: "#F97316" },
    { date: "Oct", revenue: 5200, color: "#F43F5E" },
    { date: "Nov", revenue: 6000, color: "#8B5CF6" },
    { date: "Dec", revenue: 7100, color: "#3B82F6" },
  ];
  
  const orderProcessingData = [
    { stage: 'Received', avgTime: 2, color: '#10B981' },
    { stage: 'Preparing', avgTime: 12, color: '#F43F5E' },
    { stage: 'Served', avgTime: 5, color: '#3B82F6' },
    { stage: 'Payment', avgTime: 3, color: '#8B5CF6' }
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

interface ActiveOrder {
  id: string;
  customerName: string;
  items: string[];
  total: number;
  currentStep: string;
  startTime: string;
}


const monthlyOrderData: OrderData[] = [
  { step: "2023-01-01", timestamp: "15:53", duration: 15 },
  { step: "2023-02-01", timestamp: "13:39", duration: 18 },
  { step: "2023-03-01", timestamp: "22:30", duration: 19 },
  { step: "2023-04-01", timestamp: "11:12", duration: 9 },
  { step: "2023-05-01", timestamp: "13:03", duration: 13 },
  { step: "2023-06-01", timestamp: "16:20", duration: 7 },
  { step: "2023-07-01", timestamp: "18:05", duration: 2 },
  { step: "2023-08-01", timestamp: "12:45", duration: 5 },
  { step: "2023-09-01", timestamp: "20:10", duration: 3 },
  { step: "2023-10-01", timestamp: "09:50", duration: 6 },
  { step: "2023-11-01", timestamp: "14:25", duration: 4 },
  { step: "2023-12-01", timestamp: "17:10", duration: 8 },
];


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
  const [employees, setEmployees] = useState(generateEmployeeData());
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

  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([
    {
      id: "ORD001",
      customerName: "John Doe",
      items: ["Burger", "Fries", "Coke"],
      total: 15.99,
      currentStep: "Preparing",
      startTime: "2023-07-20 11:30",
    },
    {
      id: "ORD002",
      customerName: "Jane Smith",
      items: ["Pizza", "Salad"],
      total: 22.50,
      currentStep: "Served",
      startTime: "2023-07-20 11:35",
    },
    {
      id: "ORD003",
      customerName: "Mike Johnson",
      items: ["Pasta", "Wine"],
      total: 28.75,
      currentStep: "Payment",
      startTime: "2023-07-20 11:40",
    },
  ]);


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
            <Box className="grid md:grid-cols-3 gap-6 mb-8"> {[ { icon: UserGroupIcon, title: 'Total Employees', value: '16' }, { icon: CurrencyDollarIcon, title: 'Monthly Revenue', value: '$15,400' }, { icon: ChartBarIcon, title: 'Avg Order Time', value: '10 mins' } ].map((stat, index) => (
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
              <Box className="space-y-6">
                <Typography className="text-2xl font-bold text-gray-800">
                  <EmojiEventsIcon className="h-12 w-12 text-blue-600" /> Top Employees</Typography> {employeePerformanceData.map((employee, index) => (
                <Box key={employee.name} className="bg-white rounded-2xl shadow-md p-6 flex items-center space-x-6 hover:shadow-xl transition-all"> <img src={employee.avatar} alt={employee.name} className="w-20 h-20 rounded-full border-4 border-blue-100" />
                  <Box className="flex-grow">
                    <h3 className="text-xl font-semibold text-gray-800">{employee.name}</h3>
                    <Box className="flex justify-between mt-2">
                      <Box>
                        <Typography className="text-sm text-gray-500">Orders</Typography>
                        <Typography className="font-bold text-blue-600">{employee.ordersServed}</Typography>
                      </Box>
                      <Box>
                        <Typography className="text-sm text-gray-500">Avg Time</Typography>
                        <Typography className="font-bold text-green-600">{employee.averageOrderTime} min</Typography>
                      </Box>
                      <Box>
                        <Typography className="text-sm text-gray-500">Revenue</Typography>
                        <Typography className="font-bold text-purple-600">${employee.totalTips}</Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box> ))} 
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
              <Box className="grid md:grid-cols-3 gap-6"> {sortedEmployees.slice(0, visibleEmployees).map((employee, index) => (
                <Box key={employee.id} className="bg-gray-50 rounded-2xl shadow-md p-6 flex items-center space-x-6 hover:shadow-xl transition-all"> <img src={employee.avatar} alt={employee.name} className="w-20 h-20 rounded-full border-4 border-blue-100" />
                  <Box className="flex-grow">
                    <h3 className="text-xl font-semibold text-gray-800">{employee.name}</h3>
                    <Box className="flex justify-between mt-2">
                      <Box>
                        <Typography className="text-sm text-gray-500">Orders</Typography>
                        <Typography className="font-bold text-blue-600">{employee.ordersServed}</Typography>
                      </Box>
                      <Box>
                        <Typography className="text-sm text-gray-500">Avg Time</Typography>
                        <Typography className="font-bold text-green-600">{employee.averageOrderTime} min</Typography>
                      </Box>
                      <Box>
                        <Typography className="text-sm text-gray-500">Tips</Typography>
                        <Typography className="font-bold text-purple-600">${employee.totalTips}</Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box> ))} 
              </Box> 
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
          <Box className="grid md:grid-cols-3 gap-6 mb-8"> {[ { icon: UserGroupIcon, title: 'Total Duration', value: '30 Minutes' }, { icon: CurrencyDollarIcon, title: 'Bottleneck Step', value: 'Serving' }, { icon: ChartBarIcon, title: 'Unusual Lengths', value: '7' } ].map((stat, index) => (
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
    </Box>
  );
}

export default Dashboard;