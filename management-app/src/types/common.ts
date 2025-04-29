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
  tableNumbers?: string[];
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
}

export interface Customer {
  userId: string;
  name: string;
}

export interface User {
  id: string;
  avatarUrl: string;
  email: string;
  name: string;
  phoneNumber: string;
}

export type TableStatus = "received" | "serving" | "payment";

export interface Table {
  id: string;
  name: string;
  currentTableSessionId: string | null;
  category: string; //must come from a predefined set of given values by manager (cant be random strings)
  capacity: number;
  assignedEmployeeId?: string | null;
  assignedEmployeeName?: string | null;
  defaultEmployee?: string | null;
  orders: string[];
  status?: TableStatus;
}

export interface Notification {
  id: number;
  title: string;
  description?: string;
  timestamp: string;
  read: boolean;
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

export interface Announcement {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
  createdBy: string;
}
