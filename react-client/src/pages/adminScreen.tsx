import React, { useState, useEffect } from "react";
import PendingRequests from "../components/Admin/PendingRequests";
import SearchRecipes from "../components/Admin/SearchRecipe";

const AdminScreen = () => {
    return (
        <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", backgroundColor: "#f9f9f9" }}>
            {/* Header */}
            <h2 style={{ textAlign: "center", marginBottom: "30px", color: "#2f4f4f" }}>
                Admin Approval Panel
            </h2>

            {/* Horizontal Separation */}
            <hr style={{ border: "1px solid #ccc", marginBottom: "20px" }} />

            {/* Main Content */}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "20px 10px" }}>
                {/* Left-hand side: Pending Requests */}
                <div
                    style={{
                        flex: 1,
                        marginRight: "20px",
                        backgroundColor: "#fff",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "20px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                >
                    <PendingRequests />
                </div>

                {/* Right-hand side: Search */}
                <div
                    style={{
                        flex: 1,
                        marginLeft: "20px",
                        backgroundColor: "#fff",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "20px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                >
                    <SearchRecipes />
                </div>
            </div>

            {/* Horizontal Separation */}
            <hr style={{ border: "1px solid #ccc", marginTop: "20px" }} />

            {/* Footer */}
            <footer style={{ textAlign: "center", marginTop: "20px", color: "#2f4f4f", fontSize: "14px" }}>
                © 2024 YumYenta Admin Panel. All rights reserved.
            </footer>
        </div>
    );
};

export default AdminScreen;
