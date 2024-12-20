import { Timestamp } from "firebase/firestore";

export interface Employee {
  employeeEmail: string;
  employeePhoneNo: string;
  employeeID: string;
  employeeName: string;
  employeeRole: { isEmployee: boolean, isManager: boolean };
  restaurantId: string;
}

export interface Restaurant {
  id: string;
  name: string;
  contact: string;
  contractNo: string;
  rating: number;
  employeeCount: number;
  customCategoryIds: string[];
  menuItemIds: string[];
  customizationIds: string[];
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  calories: number;
  categoryId: string;
  customizationIds: string[];
  description: string;
  addedBy: string;
  dateAdded: Timestamp | Date;
  imageURL: string;
  isAvailable: boolean;
}

export interface CustomizationSelection {
  customizationName: string;
  customizationOptions: CustomizationOption[];
}

export interface Customization {
  id: string;
  name: string;
  isMandatory: boolean;
  options: CustomizationOption[];
  addedBy: string;
  dateAdded: Timestamp | Date;
}

export interface CustomizationOption {
  id: string;
  name: string;
  price: number;
  extraCalories: number;
}


export interface Category {
  id: string;
  name: string;
  addedBy: string;
  dateAdded: Timestamp | Date;
  imageURL: string;
}

export interface Table {
  id: string;
  name: string;
  number: number;
  capacity: number;
  expectedWorkload: {
    start: number;
    serving: number;
    payment: number;   
    complete: number;
  };
  restaurantId: string;
  restaurantName: string;  
  currentTableSessionId: string | null;
}


export interface BriefCustomerInfo {
  userId: string;
  name: string;
}

export interface TableWorkload {
  tableId: string;
  workload: number;
}

export interface WaiterInfo {
  employeeId: string;
  name: string;
  isActive: boolean;
  workload: number;
  assignedTables: TableWorkload[];
}

export interface BriefWaiterInfo {
  employeeId: string;
  name: string;
}

export interface TableSession {
  id: string;
  table: Table;
  status: 'start' | 'serving' | 'payment' | 'complete';
  isActive: boolean;
  assignedTo: BriefWaiterInfo;
  startedAt: Timestamp;
  completedAt: Timestamp | null;
  customers: BriefCustomerInfo[];
  orders: string[];
}



