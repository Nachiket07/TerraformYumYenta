import React, { useState } from 'react';

interface PaginatedListProps {
  data: {
    title: string;
    description: string;
    image?: string; // Image is optional
  }[];
  perPage?: number; // Optional, default set to 10
  initialPage?: number; // Optional, default set to 1
}

const PaginatedList: React.FC<PaginatedListProps> = ({ data, perPage = 10, initialPage = 1 }) => {
  // State to manage current page
  const [currentPage, setCurrentPage] = useState(initialPage);

  // Calculate pagination data
  const totalPages = Math.ceil(data.length / perPage);

  // Get the current page data
  const startIndex = (currentPage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, data.length);
  const currentData = data.slice(startIndex, endIndex);

  // Handle pagination
  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div>
      {currentData.map((recipe, index) => (
        <div key={index} style={{ marginBottom: '20px', textAlign: 'left' }}>
          <h3>{recipe.title}</h3>
          <p><strong>Description:</strong> {recipe.description}</p>
          {recipe.image && (
            <img src={recipe.image} alt={recipe.title} style={{ width: '100%', maxWidth: '300px', height: 'auto' }} />
          )}
        </div>
      ))}

      {/* Pagination controls */}
      <div style={{ marginTop: '20px' }}>
        <button onClick={handlePrevious} disabled={currentPage === 1}>
          Previous
        </button>
        <span style={{ margin: '0 10px' }}>Page {currentPage} of {totalPages}</span>
        <button onClick={handleNext} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>
    </div>
  );
};

export default PaginatedList;

