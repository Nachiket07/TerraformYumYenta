import React, { useState } from "react";

interface Recipe {
    id: string;
    name: string;
    approvalDate?: string; // Optional for approval date
    rejectionDate?: string; // Optional for rejection date
}

const SearchRecipes = () => {
    const [searchType, setSearchType] = useState<string>("id");
    const [searchInput, setSearchInput] = useState<string>("");
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");
    const [searchResults, setSearchResults] = useState<Recipe[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [searchTriggered, setSearchTriggered] = useState(false);

    // Boolean to toggle between server search and dummy data
    const useServerSearch = false;

    // Items per page for pagination
    const itemsPerPage = 10;

    // Dummy data for search
    const dummySearchData: Recipe[] = Array.from({ length: 25 }, (_, i) => ({
        id: `R-${String(i + 1).padStart(3, "0")}`,
        name: `Recipe ${i + 1}`,
        approvalDate: `2024-11-${String((i % 30) + 1).padStart(2, "0")}`, // Dummy approval dates
        rejectionDate: `2024-10-${String((i % 30) + 1).padStart(2, "0")}`, // Dummy rejection dates
    }));

    // Reset search fields and results when dropdown changes
    const handleSearchTypeChange = (newSearchType: string) => {
        setSearchType(newSearchType);
        setSearchInput(""); // Clear ID input
        setStartDate(""); // Clear start date
        setEndDate(""); // Clear end date
        setSearchResults([]); // Reset results
        setCurrentPage(1); // Reset pagination
        setSearchTriggered(false); // Reset search triggered state
    };

    const fetchPaginatedResults = () => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return searchResults.slice(startIndex, startIndex + itemsPerPage);
    };

    const filterDummyDataByDate = (startDate: string, endDate: string, dateKey: "approvalDate" | "rejectionDate") => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        return dummySearchData.filter((recipe) => {
            const date = new Date(recipe[dateKey]!); // Get the approval or rejection date
            return date >= start && date <= end;
        });
    };

    const handleSearch = async () => {
        setLoading(true);
        setSearchTriggered(true); // Mark that a search has been triggered
        try {
            if (useServerSearch) {
                // Fetch data from server based on search type
                let query = "";
                if (searchType === "id") {
                    query = `id=${searchInput}`;
                } else if (searchType === "approval_date") {
                    query = `startDate=${startDate}&endDate=${endDate}&type=approval`;
                } else if (searchType === "rejected_date") {
                    query = `startDate=${startDate}&endDate=${endDate}&type=rejected`;
                }

                const response = await fetch(`/api/search-recipes?${query}`);
                if (!response.ok) throw new Error("Failed to search recipes");
                const data = await response.json();
                setSearchResults(data);
            } else {
                // Use dummy data
                if (searchType === "id" && searchInput) {
                    const filteredResults = dummySearchData.filter((recipe) =>
                        recipe.id.toLowerCase().includes(searchInput.toLowerCase())
                    );
                    setSearchResults(filteredResults);
                } else if (searchType === "approval_date" && startDate && endDate) {
                    const filteredResults = filterDummyDataByDate(startDate, endDate, "approvalDate");
                    setSearchResults(filteredResults);
                } else if (searchType === "rejected_date" && startDate && endDate) {
                    const filteredResults = filterDummyDataByDate(startDate, endDate, "rejectionDate");
                    setSearchResults(filteredResults);
                }
            }
        } catch (error) {
            console.error("Error searching recipes:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleNextPage = () => setCurrentPage((prev) => prev + 1);
    const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

    const isSearchButtonDisabled =
        (searchType === "id" && !searchInput) || ((searchType === "approval_date" || searchType === "rejected_date") && (!startDate || !endDate));

    const paginatedResults = fetchPaginatedResults();

    return (
        <div style={{ textAlign: "center", width: "80%", margin: "0 auto" }}>
            <h3>Search Recipes</h3>
            <div>
                <label htmlFor="searchType">Search by:</label>
                <select
                    id="searchType"
                    value={searchType}
                    onChange={(e) => handleSearchTypeChange(e.target.value)} // Handle dropdown change
                    style={{ marginLeft: "10px" }}
                >
                    <option value="id">ID</option>
                    <option value="approval_date">Approval Date</option>
                    <option value="rejected_date">Rejected Date</option>
                </select>
            </div>
            <div style={{ marginTop: "10px" }}>
                {searchType === "id" && (
                    <input
                        type="text"
                        placeholder="Enter Recipe ID"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                )}
                {(searchType === "approval_date" || searchType === "rejected_date") && (
                    <div>
                        <label>
                            Start Date:
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                style={{ marginLeft: "10px" }}
                            />
                        </label>
                        <label style={{ marginLeft: "20px" }}>
                            End Date:
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                style={{ marginLeft: "10px" }}
                            />
                        </label>
                    </div>
                )}
            </div>
            <button
                onClick={handleSearch}
                disabled={isSearchButtonDisabled}
                style={{
                    marginTop: "10px",
                    backgroundColor: "blue",
                    color: "white",
                    padding: "5px 10px",
                    border: "none",
                    borderRadius: "4px",
                }}
            >
                Search
            </button>

            {/* Render Search Results */}
            {loading && <p>Loading...</p>}
            {!loading && searchTriggered && searchResults.length === 0 && (
                <p style={{ marginTop: "20px" }}>No results found.</p>
            )}
            {!loading && paginatedResults.length > 0 && (
                <table
                    style={{
                        width: "80%",
                        margin: "20px auto",
                        border: "1px solid black",
                        borderCollapse: "collapse",
                    }}
                >
                    <thead>
                        <tr>
                            <th style={{ border: "1px solid black", padding: "8px" }}>ID</th>
                            <th style={{ border: "1px solid black", padding: "8px" }}>Name</th>
                            {searchType === "approval_date" && <th style={{ border: "1px solid black", padding: "8px" }}>Approval Date</th>}
                            {searchType === "rejected_date" && <th style={{ border: "1px solid black", padding: "8px" }}>Rejection Date</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedResults.map((recipe) => (
                            <tr key={recipe.id}>
                                <td style={{ border: "1px solid black", padding: "8px" }}>
                                    <a href={`/recipe-details?title=${recipe.name}`}>{recipe.id}</a>
                                </td>
                                <td style={{ border: "1px solid black", padding: "8px" }}>
                                    {recipe.name}
                                </td>
                                {searchType === "approval_date" && (
                                    <td style={{ border: "1px solid black", padding: "8px" }}>{recipe.approvalDate}</td>
                                )}
                                {searchType === "rejected_date" && (
                                    <td style={{ border: "1px solid black", padding: "8px" }}>{recipe.rejectionDate}</td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {/* Pagination Controls */}
            {!loading && searchResults.length > 0 && (
                <div style={{ marginTop: "10px" }}>
                    <button onClick={handlePrevPage} disabled={currentPage === 1}>
                        Previous
                    </button>
                    <span style={{ margin: "0 10px" }}>Page {currentPage}</span>
                    <button onClick={handleNextPage} disabled={currentPage * itemsPerPage >= searchResults.length}>
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default SearchRecipes;
