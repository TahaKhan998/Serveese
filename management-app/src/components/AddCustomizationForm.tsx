"use client"
import { useState } from "react"
import { db } from "@/app/firebase/config"
import { useUserAuth } from "../contexts/UserAuthContext";
import { addDoc, collection, doc, setDoc, Timestamp } from "firebase/firestore";
import { CustomizationOption } from "../types/common";


const AddCustomizationForm = () => {
  const [name, setName] = useState<string>("")
  const [isMandatory, setIsMandatory] = useState<boolean>(false);
  const [options, setOptions] = useState<CustomizationOption[]>([{ id: '', name: '', price: 0, extraCalories: 0 }]);

  const [errors, setErrors] = useState({
    name: "",
    options: "",
    general: "",
  });

  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;

  const handleOptionChange = (index: number, field: keyof CustomizationOption, value: string | number) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setOptions(newOptions);
  };

  const addOption = () => {
    setOptions([...options, { id: '', name: '', price: 0, extraCalories: 0 }]);
  };

  const removeOption = (index: number) => {
    if (options.length > 1) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({ name: "", options: "", general: "" });

    if (!restaurantId || !authEmployee?.employeeID) {
      console.error("Restaurant ID or employee ID is missing.");
      return;
    }

    let hasErrors = false;

    if (!name) {
      setErrors((prev) => ({ ...prev, name: "This field cannot be empty." }));
      hasErrors = true;
    }

    if (options.length === 0) {
      setErrors((prev) => ({ ...prev, options: "At least one option must be specified" }));
      hasErrors = true;
    }
    if (options.some(option => !option.name || option.price < 0)) {
      setErrors((prev) => ({ ...prev, options: "Each option must have a valid name and price." }));
      hasErrors = true;
    }

    if (!hasErrors) {
      try {
        const customizationRef = doc(collection(db, `restaurant/${restaurantId}/customizations`));

        const newCustomization = {
          id: customizationRef.id,
          name,
          isMandatory,
          addedBy: authEmployee.employeeID,
          dateAdded: Timestamp.now(),
        };

        await setDoc(customizationRef, newCustomization);
        console.log("Customization added successfully:", newCustomization);

        const optionsCollectionRef = collection(customizationRef, "options");
        await Promise.all(
          options.map((option) =>
            addDoc(optionsCollectionRef, {
              name: option.name,
              price: option.price,
              extraCalories: option.extraCalories,
            })
          )
        );

        console.log("Options added successfully.");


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
      <div>
        <label htmlFor="name" className="block text-sm font-semibold text-gray-700">Name:</label>
        <input
          type="text"
          id="name"
          value={name}
          placeholder="Customization Name"
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full mt-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      <div className="flex items-center space-x-2">
        <label className="block text-sm font-semibold text-gray-700">Is Mandatory:</label>
        <input
          type="checkbox"
          checked={isMandatory}
          onChange={(e) => setIsMandatory(e.target.checked)}
          className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700">Options:</label>
        {options.map((option, index) => (
          <div key={index} className="flex items-center space-x-3 mt-2">
            <input
              type="text"
              placeholder="Option Name"
              value={option.name}
              onChange={(e) => handleOptionChange(index, 'name', e.target.value)}
              required
              className="w-1/2 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="number"
              aria-label="Price"
              value={option.price}
              onChange={(e) => handleOptionChange(index, 'price', Number(e.target.value))}
              required
              className="w-1/3 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="number"
              placeholder="Extra Calories"
              value={option.price}
              onChange={(e) => handleOptionChange(index, 'extraCalories', Number(e.target.value))}
              required
              className="w-1/3 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => removeOption(index)}
              className="text-red-500 hover:text-red-700 font-semibold"
            >
              Delete
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addOption}
          className="mt-3 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          ➕ Add Option
        </button>
        {errors.options && <p className="text-red-500 text-sm mt-2">{errors.options}</p>}
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      >
        Submit
      </button>

      {errors.general && <p className="text-red-500 text-sm mt-4 text-center">{errors.general}</p>}
    </form>

  );
};

export default AddCustomizationForm;