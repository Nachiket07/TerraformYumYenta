import React, { useState, useEffect } from "react";
import Select from "react-select";
import { MultiValue } from "react-select";
import { getUser } from "../components/UserContext";
import UpdatePassword from "../components/UpdatePassword"
import { Container } from "react-bootstrap";

interface OptionType {
  value: string;
  label: string;
}

const EditUserPreferences: React.FC = () => {
  const [allPreferences, setAllPreferences] = useState<OptionType[]>([]);
  const [userPreferences, setUserPreferences] = useState<OptionType[]>([]);
  const userId = getUser().currentUser.id;

  // Fetch all available dietary preferences
  const fetchAllPreferences = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/getpreferences`);
      if (!response.ok) throw new Error("Failed to fetch dietary preferences");
      const data = await response.json();
      setAllPreferences(
        data.map((pref: { id: number; name: string }) => ({
          value: String(pref.id),
          label: pref.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching preferences:", error);
    }
  };

  // Fetch user-specific dietary preferences
  const fetchUserPreferences = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/getuserpreferences?user_id=${userId}`);
      if (!response.ok) throw new Error("Failed to fetch user preferences");
      const data = await response.json();
      setUserPreferences(
        data.map((pref: { id: number; name: string }) => ({
          value: String(pref.id),
          label: pref.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching user preferences:", error);
    }
  };

  // Update user-specific dietary preferences
  const updateUserPreferences = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/setuserpreferences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          preferences: userPreferences.map((pref) => pref.value), // Send only the IDs
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update preferences");
      }
      alert("Preferences updated successfully!");
    } catch (error) {
      console.error("Error updating preferences:", error);
      alert(`Failed to update preferences: ${error}`);
    }
  };

  // Handle changes in the Select component
  const handlePreferenceChange = (selected: MultiValue<OptionType>) => {
    setUserPreferences(selected as OptionType[]);
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchAllPreferences();
    fetchUserPreferences();
  }, []);

  return (
    <div className="container my-3">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <h3 className="text-center">Edit Dietary Preferences</h3>
          <Select
            isMulti
            options={allPreferences}
            value={userPreferences}
            onChange={handlePreferenceChange}
            placeholder="Select dietary preferences"
            noOptionsMessage={() => "No match found"}
            styles={{
              control: (base) => ({
                ...base,
                borderColor: "#bdc3c7",
                borderRadius: "5px",
                boxShadow: "none",
                "&:hover": { borderColor: "#34495e" },
              }),
              multiValue: (base) => ({
                ...base,
                backgroundColor: "#ecf0f1",
              }),
              multiValueLabel: (base) => ({
                ...base,
                color: "#2c3e50",
              }),
              multiValueRemove: (base) => ({
                ...base,
                color: "#e74c3c",
                "&:hover": {
                  backgroundColor: "#e74c3c",
                  color: "white",
                },
              }),
            }}
          />
          <button
            onClick={updateUserPreferences}
            className="btn btn-primary my-2"
          >
            Save Preferences
          </button>
        </div>
      </div>
      <UpdatePassword />
    </div >
  );
};

export default EditUserPreferences;
