import React, { useState, useEffect } from "react";
import { getUser } from "../components/UserContext";

const UpdateFullName: React.FC = () => {
    const [fullName, setFullName] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const userId = getUser().currentUser.id;
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    // Fetch the current users full name from DB
    const fetchFullName = async () => {
        try {
            const response = await fetch(`${backendUrl}/api/getFullName`, {
                credentials: "include",
            });
            const data = await response.json();
            setFullName(data.full_name || null);
        } catch (error) {
            console.error("Error fetching user picture:", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/setFullName`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: userId,
                    fullName: fullName
                }),
            });

            if (response.ok) {
                setMessage("Full Name updated successfully.");
            } else {
                const data = await response.json();
                setError(data.message || "An error occurred. Please try again.");
            }
        } catch (error) {
            setError("An error occurred. Please check your connection and try again.");
        }
    };

    useEffect(() => {
        fetchFullName();
    }, []);

    return (
        <div className="container mt-5 mb-5 justify-content-center">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <h3 className="text-center">Edit Full Name</h3>
                    {message && <div className="alert alert-success">{message}</div>}
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <input
                                type="text"
                                id="fullName"
                                className="form-control bg-white"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary w-100">
                            Update Full Name
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UpdateFullName;
