import React, { useState, useEffect } from "react";
import Select from "react-select";
import UpdatePassword from "../components/UpdatePassword";
import UpdateFullName from "../components/UpdateFullName";
import UpdateUserDescription from "../components/UpdateUserDescription";
import { getUser } from "../components/UserContext";

interface OptionType {
  value: string;
  label: string;
}

const EditUserPreferences: React.FC = () => {
  const [allPreferences, setAllPreferences] = useState<OptionType[]>([]);
  const [userPreferences, setUserPreferences] = useState<OptionType[]>([]);
  const [currentPicture, setCurrentPicture] = useState<string | null>(null);
  const [newPicture, setNewPicture] = useState<File | null>(null);
  const { currentUser } = getUser();

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  // Fetch all available dietary preferences options
  const fetchAllPreferences = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/getpreferences`, {
        credentials: "include",
      });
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

  // Fetch dietary preferences that the user currently has selected
  const fetchUserPreferences = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/getuserpreferences`, {
        credentials: "include",
      });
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

  // Fetches current users profile picture
  const fetchUserPicture = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/getuserpicture?user_id=${currentUser.id}`, {
        credentials: "include",
      });
      const data = await response.json();
      setCurrentPicture(data.picture_url || null); // Set the Base64 picture URL
    } catch (error) {
      console.error("Error fetching user picture:", error);
    }
  };

  // Updates user profile picture in DB
  const handlePictureUpload = async () => {
    if (!newPicture) return;

    const formData = new FormData();
    formData.append("profile_picture", newPicture);

    try {
      const response = await fetch(`${backendUrl}/api/updateuserpicture`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (response.ok) {
        await fetchUserPicture(); // Refresh the profile picture
        alert("Profile picture updated successfully!");
      } else {
        alert("Failed to update the picture.");
      }
    } catch (error) {
      console.error("Error uploading picture:", error);
    }
  };

  // Handles dietary preference changes
  const handlePreferenceChange = (selected: OptionType[]) => {
    setUserPreferences(selected);
  };

  // Updates user preferences in DB
  const updateUserPreferences = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/setuserpreferences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          preferences: userPreferences.map((pref) => pref.value),
        }),
      });

      if (response.ok) {
        alert("Preferences updated successfully!");
      } else {
        alert("Failed to update preferences.");
      }
    } catch (error) {
      console.error("Error updating preferences:", error);
    }
  };

  useEffect(() => {
    fetchAllPreferences();
    fetchUserPreferences();
    fetchUserPicture();
  }, []);

  return (
    <div className="container my-3">
      <div className="row justify-content-center">
        <h1 className="text-center">Edit Profile</h1>
        <hr></hr>

        <div className="col-md-6">
          <h3 className="text-center my-3">Edit Profile Picture</h3>
          <div className="text-center">
            {currentPicture ? (
              <img
                src={currentPicture} // Display Base64-encoded picture
                alt="User Profile"
                style={{
                  width: "150px",
                  height: "150px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  marginBottom: "10px",
                }}
              />
            ) : (
              <div
                style={{
                  width: "150px",
                  height: "150px",
                  borderRadius: "50%",
                  backgroundColor: "#ccc",
                  display: "inline-block",
                  marginBottom: "10px",
                }}
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setNewPicture(e.target.files?.[0] || null)}
              className="form-control my-2"
            />
            <button
              onClick={handlePictureUpload}
              className="btn btn-primary my-2 w-100"
              style={{ marginTop: "10px" }}
              disabled={!newPicture}
            >
              Upload Picture
            </button>
          </div>
        </div>
        <UpdateFullName />
        <UpdateUserDescription />
        <div className="col-md-6">
          <h3 className="text-center mt-3 mb-3">Edit Dietary Preferences</h3>
          <Select
            isMulti
            options={allPreferences}
            value={userPreferences}
            onChange={(selected) => handlePreferenceChange(selected as OptionType[])}
            placeholder="Select dietary preferences"
          />
          <button
            onClick={updateUserPreferences}
            className="btn btn-primary my-2 w-100"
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