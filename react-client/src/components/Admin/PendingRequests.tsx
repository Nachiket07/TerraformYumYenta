import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from 'react-router-dom';

interface Recipe {
    id: string;
    name: string;
}

const PendingRequests = () => {
    const navigate = useNavigate(); 
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);

    const useDummyData = false;
    const itemsPerPage = 10;

    const dummyData: Recipe[] = Array.from({ length: 25 }, (_, i) => ({
        id: `R-${String(i + 1).padStart(3, "0")}`,
        name: `Recipe ${i + 1}`,
    }));

    const fetchPendingRecipes = async () => {
        setLoading(true);
        try {
            if (useDummyData) {
                const startIndex = (currentPage - 1) * itemsPerPage;
                const paginatedData = dummyData.slice(startIndex, startIndex + itemsPerPage);
                setRecipes(paginatedData);
            } else {
                const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/pending-recipes?page=${currentPage}&limit=${itemsPerPage}`);
                if (!response.ok) throw new Error("Failed to fetch pending recipes");
                const data = await response.json();
                setRecipes(data);
            }
        } catch (error) {
            console.error("Error fetching pending recipes:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingRecipes();
    }, [currentPage]);

    const handleNextPage = () => setCurrentPage((prev) => prev + 1);
    const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

    if (loading) return <p>Loading...</p>;
    if (recipes.length === 0) return <p>No pending recipes to display.</p>;

    return (
        <div style={{ textAlign: "center" }}>
            <h3>Pending Requests</h3>
            <table
                style={{
                    width: "80%",
                    margin: "0 auto",
                    border: "1px solid black",
                    borderCollapse: "collapse",
                }}
            >
                <thead>
                    <tr>
                        <th style={{ border: "1px solid black", padding: "8px" }}>ID</th>
                        <th style={{ border: "1px solid black", padding: "8px" }}>Name</th>
                    </tr>
                </thead>
                <tbody>
                    {recipes.map((recipe) => (
                        <tr key={recipe.id}>
                            <td style={{ border: "1px solid black", padding: "8px" }}>
                            <a onClick={() => navigate(`/rd?recipe_id=${encodeURIComponent(recipe.id)}`)} style={{ textDecoration: "underline", color: "green", cursor: "pointer" }}>
                                {recipe.id}
                            </a>
                            </td>
                            <td style={{ border: "1px solid black", padding: "8px" }}>
                                {recipe.name}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div style={{ marginTop: "10px" }}>
                <button className="btn btn-primary" onClick={handlePrevPage} disabled={currentPage === 1}>
                    Previous
                </button>
                <span style={{ margin: "0 10px" }}>Page {currentPage}</span>
                <button className="btn btn-primary" onClick={handleNextPage} disabled={currentPage * itemsPerPage >= dummyData.length}>
                    Next
                </button>
            </div>
        </div>
    );
};

export default PendingRequests;
