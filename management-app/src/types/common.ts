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

export interface FoodCategory {
  id: string;
  name: string;
  addedBy: string;
  dateAdded: Timestamp;
}


export interface MenuItem {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  customizationIds: string[];
  addedBy: string;
  dateAdded: Timestamp;
}

export interface Customization {
  id: string;
  name: string;
  isMandatory: boolean;
  options: CustomizationOption[];
  addedBy: string;
  dateAdded: Timestamp;
}

export interface CustomizationOption {
  id: string;
  name: string;
  price: number;
}

export interface Category {
  id: string;
  name: string;
  addedBy: string;
  dateAdded: Timestamp;
}



