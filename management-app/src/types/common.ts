import { Timestamp } from "firebase/firestore";

export type EmployeeStatus =
  | "available"
  | "break"
  | "serving"
  | "off duty"
  | "on Duty"
  | "busy";

export interface Employee {
  employeeEmail: string;
  employeePhoneNo?: string;
  employeeID: string;
  employeeName: string;
  employeeRole: { isEmployee: boolean; isManager: boolean };
  restaurantId: string;
  employeeStatus: EmployeeStatus;
  profileImageURL?: string;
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

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  calories: number;
  selectedCustomizations: CustomizationSelection[];
  quantity: number;
  note: string;
}

export interface Order {
  id: string;
  customerId: string;
  sessionId: string;
  orderItemIds: string[];
  totalPrice: number;
  isPaid: boolean;
  paymentMethod: "Cash" | "Card";
  status: "Received" | "Preparing" | "Serving" | "Payment" | "Done";
  receivedTime: Timestamp | Date;
  preparingTime: Timestamp | Date | null;
  servingTime: Timestamp | Date | null;
  paymentTime: Timestamp | Date | null;
  doneTime: Timestamp | Date | null;
  orderRating: number;
  isRated: boolean;
}

export interface TableSessionData {
  id: string;
  restaurantId: string;
  restaurantName: string;
  tableId: string;
  tableName: string;
  tableNumber: number;
  isActive: boolean;
  inactivityCheck: false;
  startedAt?: { seconds: number };
  completedAt?: { seconds: number };
  customers: Customer[];
  orders: string[];
  assignedEmployeeId?: string | null;
  assignedEmployeeName?: string | null;
}

export interface Customer {
  userId: string;
  name: string;
}

export type TableStatus = 'start' | 'serving' | 'payment';

export interface TableCategory {
  id: string;
  restaurantId: string;
  name: string;
}

export interface Table {
  id: string;
  name: string;
  number: number;
  currentTableSessionId: string | null;
  category: TableCategory;
  capacity: number;
  restaurantId: string;
  restaurantName: string;
  assignedEmployeeId?: string | null;
  assignedEmployeeName?: string | null;
  defaultEmployeeId?: string | null;
  defaultEmployeeName?: string | null;
  orders: string[];
  status: TableStatus;
  expectedWorkWeight: {
    start: number,
    serving: number,
    payment: number,
  }
}

export interface Notification {
  id: string;
  restaurantId: string;
  toEmployeeId: string;
  isCustomerCall: boolean;
  title: string;
  description: string;
  timestamp: Timestamp;
  status: "sent" | "read" | "resolved";
}

export interface Earning {
  id: string;
  type: "menu item" | "min order";
  points: number;
  menuItemName: string | null;
  minOrderAmount: number | null;
  validUntil: Timestamp | Date;
  description: string;
}

export interface Reward {
  id: string;
  menuItemName: string;
  imageUrl: string;
  description: string;
  pointsRequired: number;
}
