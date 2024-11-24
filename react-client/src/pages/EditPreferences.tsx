import React, { useState, useEffect } from "react";
import Select from "react-select";
import { MultiValue } from "react-select";
import { getUser } from "../components/UserContext"; // Import the context

interface OptionType {
  value: string;
  label: string;
}

const EditUserPreferences: React.FC = () => {
  const [allPreferences, setAllPreferences] = useState<OptionType[]>([]);
  const [userPreferences, setUserPreferences] = useState<OptionType[]>([]);
  const userId = getUser().currentUser.id; // Replace this with the current user's ID fetched dynamically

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
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto", fontFamily: "Arial, sans-serif" }}>
      <h3 style={{ textAlign: "center", marginBottom: "20px", color: "#2c3e50" }}>Edit Dietary Preferences</h3>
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
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#73877B", // Matches the navigation bar
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          width: "100%",
        }}
      >
        Save Preferences
      </button>
    </div>
  );
};

export default EditUserPreferences;
