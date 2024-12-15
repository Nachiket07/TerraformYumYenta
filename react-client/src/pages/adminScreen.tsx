import React from "react";
import PendingRequests from "../components/Admin/PendingRequests";
import SearchRecipes from "../components/Admin/SearchRecipe";

const AdminScreen = () => {
    return (
        <div className="container py-4">
            <h2 className="text-center mb-4" style={{ color: "#2f4f4f" }}>
                Admin Approval Panel
            </h2>
            <hr className="mb-4" style={{ borderColor: "#ccc" }} />
            <div className="row">
                <div className="col-12 col-md-6 mb-4">
                    <div
                        className="border rounded p-3 shadow-sm"
                        style={{
                            borderColor: "#ddd",
                        }}
                    >
                        <PendingRequests />
                    </div>
                </div>
                <div className="col-12 col-md-6">
                    <div
                        className="border rounded p-3 shadow-sm"
                        style={{
                            borderColor: "#ddd",
                        }}
                    >
                        <SearchRecipes />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminScreen;
