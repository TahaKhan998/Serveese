import { useState, useEffect } from 'react';
import { collection, doc, getDocs, Timestamp } from 'firebase/firestore';
import { db } from "@/app/firebase/config"
import { MenuItem, Category } from "@/types/common";

const useCategories = () => {
  const getCategories = async (restId: string) => {
    try {
      const categoryRef = collection(db, `restaurant/${restId}/foodCategories`);
      const categorySnapshot = await getDocs(categoryRef);
      const categories: Category[] = categorySnapshot.docs.map((doc) => {
        const data = doc.data() as MenuItem;
        return {
          ...data,
          id: doc.id,
          dateAdded:
            data.dateAdded instanceof Timestamp ? data.dateAdded.toDate() : data.dateAdded,
        };
      }) as Category[];

      return categories;
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }
  return getCategories;
};

export default useCategories;
