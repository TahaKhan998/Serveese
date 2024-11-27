"use client"
import { useEffect, useState } from "react"
import { Customization, Category, CustomizationOption } from "../types/common"
import { db } from "@/app/firebase/config"
import { useUserAuth } from "../contexts/UserAuthContext";
import { collection, doc, getDocs, setDoc, Timestamp } from "firebase/firestore";


const AddMenuItemForm = () => {
  const [name, setName] = useState<string>("")
  const [price, setPrice] = useState<number>(0)
  const [calories, setCalories] = useState<number>(0)
  const [category, setCategory] = useState<Category | null>(null)
  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [customizations, setCustomizations] = useState<Customization[]>([])
  const [allCustomizations, setAllCustomizations] = useState<Customization[]>([])

  const [errors, setErrors] = useState({
    name: "",
    price: "",
    calories: "",
    category: "",
    general: "",
  });

  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;

  useEffect(() => {
    console.log("restaurantId:", restaurantId)
    const fetchCustomizations = async () => {
      if (!restaurantId) {
        throw new Error('Restaurant ID is undefined');
      }
      try {
        const customizationRef = collection(db, `restaurant/${restaurantId}/customizations`);
        const customizationSnapshot = await getDocs(customizationRef)

        const customizationsWithOptions: Customization[] = await Promise.all(
          customizationSnapshot.docs.map(async (custDoc) => {
            const customizationData = custDoc.data() as Customization;

            const optionsRef = collection(db, `restaurant/${restaurantId}/customizations/${custDoc.id}/options`);
            const optionsSnapshot = await getDocs(optionsRef);
            const options = optionsSnapshot.docs.map(optionDoc => ({
              id: optionDoc.id,
              ...optionDoc.data(),
            })) as CustomizationOption[];

            return {
              ...customizationData,
              id: custDoc.id,
              options,
            };
          })
        )

        setAllCustomizations(customizationsWithOptions);
      } catch (error) {
        console.error(error);
      }

    }

    const fetchCategories = async () => {
      if (!restaurantId) {
        throw new Error('Restaurant ID is undefined');
      }
      try {
        const categoryRef = collection(db, `restaurant/${restaurantId}/foodCategories`);
        const categorySnapshot = await getDocs(categoryRef)

        const fetchedCategories = categorySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Category[];

        setAllCategories(fetchedCategories);
      } catch (error) {
        console.error(error);
      }

    }

    fetchCustomizations();
    fetchCategories();


  }, [restaurantId]);


  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setErrors({ name: "", price: "", calories: "", category: "", general: "" });
    if (!restaurantId || !authEmployee?.employeeID) {
      console.error("Restaurant ID or employee ID is missing.");
      return;
    }
    let hasErrors = false
    if (!name) {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!price) {
      setErrors((prev) => ({ ...prev, price: "This field cannot be empty." }))
      hasErrors = true;
    }
    if (!category) {
      setErrors((prev) => ({ ...prev, category: "This field cannot be empty." }))
      hasErrors = true;
    }

    if (!hasErrors) {
      try {
        const newMenuItemRef = doc(collection(db, `restaurant/${restaurantId}/menuItems`));

        const newMenuItem = {
          id: newMenuItemRef.id,
          name,
          price,
          calories,
          categoryId: category?.id || "",
          customizationIds: customizations.map(cust => cust.id),
          addedBy: authEmployee.employeeID,
          dateAdded: Timestamp.now(),
        };

        await setDoc(newMenuItemRef, newMenuItem);
        console.log("Menu item added successfully:", newMenuItem);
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
          placeholder="Food Name"
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        {errors.name && <p className="text-red-500 text-sm mb-4">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="price" className="block text-sm font-semibold text-gray-700">Price:</label>
        <input
          id="price"
          type="number"
          value={price}
          onChange={(e) => setPrice(parseFloat(e.target.value))}
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        {errors.price && <p className="text-red-500 text-sm mb-4">{errors.price}</p>}
      </div>

      <div>
        <label htmlFor="calories" className="block text-sm font-semibold text-gray-700">Calories (optional):</label>
        <input
          id="calories"
          type="number"
          value={calories}
          onChange={(e) => setCalories(parseFloat(e.target.value))}
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-semibold text-gray-700">Category:</label>
        <select
          id="category"
          value={category?.id || ""}
          onChange={(e) =>
            setCategory(allCategories.find(cat => cat.id === e.target.value) || null)
          }
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">Select a category</option>
          {allCategories.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.category && <p className="text-red-500 text-sm mb-4">{errors.category}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700">Customizations:</label>
        <div className="space-y-2">
          {allCustomizations.map(cust => (
            <div key={cust.id} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={customizations.some(selected => selected.id === cust.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setCustomizations([...customizations, cust]);
                  } else {
                    setCustomizations(customizations.filter(selected => selected.id !== cust.id));
                  }
                }}
                className="h-4 w-4 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">{cust.name} {cust.isMandatory && "(Mandatory)"}</span>
            </div>
          ))}
        </div>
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

export default AddMenuItemForm;