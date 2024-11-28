"use client"
import { useState } from "react"
import { db } from "@/app/firebase/config"
import { useUserAuth } from "../contexts/UserAuthContext";
import { collection, doc, setDoc, Timestamp } from "firebase/firestore";


const AddFoodCategoryForm = () => {
  const [name, setName] = useState<string>("")

  const [errors, setErrors] = useState({
    name: "",
    general: "",
  });

  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;


  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setErrors({ name: "", general: "" });
    if (!restaurantId || !authEmployee?.employeeID) {
      console.error("Restaurant ID or employee ID is missing.");
      return;
    }
    let hasErrors = false
    if (!name) {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }))
      hasErrors = true;
    }

    if (!hasErrors) {
      try {
        const newFoodCategoryRef = doc(collection(db, `restaurant/${restaurantId}/foodCategories`));

        const newFoodCategory = {
          id: newFoodCategoryRef.id,
          name,
          addedBy: authEmployee.employeeID,
          dateAdded: Timestamp.now(),
        };

        await setDoc(newFoodCategoryRef, newFoodCategory);
        console.log("Category added successfully:", newFoodCategory);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setErrors((prev) => ({ ...prev, general: err.message }));
        } else {
          setErrors((prev) => ({ ...prev, general: "Unexpected error." }));
        }
      }
    }
  };



  return (
    <form className="max-w-lg mx-auto p-6 bg-white rounded-lg shadow-md space-y-6">
      {errors.general && <p className="text-red-500 text-sm mb-4">{errors.general}</p>}
      <div>
        <label htmlFor="name" className="block text-sm font-semibold text-gray-700">Name:</label>
        <input
          id="name"
          type="text"
          value={name}
          placeholder="Category Name"
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        {errors.name && <p className="text-red-500 text-sm mb-4">{errors.name}</p>}
      </div>


      <button
        type="button"
        onClick={handleSubmit}
        className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      >
        Submit
      </button>
    </form>

  );
};

export default AddFoodCategoryForm;