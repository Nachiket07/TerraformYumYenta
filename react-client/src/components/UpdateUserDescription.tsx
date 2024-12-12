import React, { useState, useEffect } from "react";
import { getUser } from "../components/UserContext";

const UpdateUserDescription: React.FC = () => {
    const [description, setDescription] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const userId = getUser().currentUser.id;
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    // Fetch the current users full name from DB
    const fetchUserDescription = async () => {
        try {
            const response = await fetch(`${backendUrl}/api/getUserDescription`, {
                credentials: "include",
            });
            const data = await response.json();
            setDescription(data.description || null);
        } catch (error) {
            console.error("Error fetching user picture:", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/setUserDescription`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: userId,
                    description: description
                }),
            });

            if (response.ok) {
                setMessage("Description updated successfully.");
            } else {
                const data = await response.json();
                setError(data.message || "An error occurred. Please try again.");
            }
        } catch (error) {
            setError("An error occurred. Please check your connection and try again.");
        }
    };

    useEffect(() => {
        fetchUserDescription();
    }, []);

    return (
        <div className="container mt-3 mb-5 justify-content-center">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <h3 className="text-center">Edit User Description</h3>
                    {message && <div className="alert alert-success">{message}</div>}
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <textarea
                                id="fullName"
                                rows={3}
                                className="form-control bg-white"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            ></textarea>
                        </div>

                        <button type="submit" className="btn btn-primary w-100">
                            Update User Description
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UpdateUserDescription;
