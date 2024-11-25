import React, { useState, useEffect } from 'react';
import ToggleButtons from '../components/RecipeSuggestions/ToggleButtons';
import InputWithSuggestions from '../components/RecipeSuggestions/InputWithSuggestions';
import SelectedIngredients from '../components/RecipeSuggestions/SelectedIngredients';
import { Suggestion } from '../components/RecipeSuggestions/types';
import { default as FavButton } from '../components/favButton';
<<<<<<< HEAD
<<<<<<< HEAD
=======
import { useNavigate } from 'react-router-dom';
>>>>>>> remotes/origin/release/Iteration-2
=======
>>>>>>> 2734e2c82dfc799e7c6d36ce0dcae1c0e9325966


const RecipeSuggestion: React.FC = () => {
  const [searchType, setSearchType] = useState('ingredient');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [suggestEnabled, setSuggestEnabled] = useState(false);
  const [recipeNameSuggestions, setRecipeNameSuggestions] = useState<Suggestion[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [noSuggestions, setNoSuggestions] = useState(false);
  const [ingredientSearchResults, setIngredientSearchResults] = useState<any[]>([]);
  const [nameSearchResults, setNameSearchResults] = useState<any | null>(null); // For single recipe result
  const [recipes, setRecipes] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showPagination, setShowPagination] = useState(false);
  const [noDataMessage, setNoDataMessage] = useState(''); // To display when no data is returned
<<<<<<< HEAD
<<<<<<< HEAD
=======

  const navigate = useNavigate(); // useNavigate for programmatic navigation
>>>>>>> remotes/origin/release/Iteration-2
=======
>>>>>>> 2734e2c82dfc799e7c6d36ce0dcae1c0e9325966

  const useApiForIngredients = true;
  const useApiForRecipes = true;

  const fetchIngredientSuggestions = async (input: string): Promise<string[]> => {
    if (useApiForIngredients) {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/ingredients?query=${input}`);
      const data = await response.json();
      return data || [];
    } else {
      const mockData = ['Tomato', 'Onion', 'Garlic', 'Carrot', 'Pepper'];
      return mockData.filter(item => item.toLowerCase().includes(input.toLowerCase()));
    }
  };

  const fetchRecipeNameSuggestions = async (input: string): Promise<string[]> => {
    if (useApiForRecipes) {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/recipes?query=${input}`);
      const data = await response.json();
      return data || [];
    } else {
      const mockRecipes = ['Spaghetti Bolognese', 'Chicken Curry', 'Vegetable Stir Fry'];
      return mockRecipes.filter(recipe => recipe.toLowerCase().includes(input.toLowerCase()));
    }
  };

  const handleToggle = (type: string) => {
    setSearchType(type);
    setRecipeNameSuggestions([]);
    setInputValue('');
    setNoSuggestions(false);
    setSuggestEnabled(selectedIngredients.length > 0);

    if (type === 'ingredient') {
      setRecipes(ingredientSearchResults); // Restore ingredient search results
      setShowPagination(true); // Show pagination for ingredient search
    } else {
      setRecipes([]); // Clear ingredient search results
      setShowPagination(false); // Hide pagination for name search
      if (nameSearchResults) setRecipes([nameSearchResults]); // Show name search result if it exists
    }
  };

  const handleIngredientSelect = (ingredient: string) => {
    if (!selectedIngredients.includes(ingredient)) {
      setSelectedIngredients([...selectedIngredients, ingredient]);
      setSuggestEnabled(true);
    }
  };

  const handleRemoveIngredient = (ingredient: string) => {
    const updatedIngredients = selectedIngredients.filter(item => item !== ingredient);
    setSelectedIngredients(updatedIngredients);
    setSuggestEnabled(updatedIngredients.length > 0);
  };

  const handleInputChange = async (input: string) => {
    setInputValue(input);
    if (searchType === 'ingredient') {
      const suggestions = await fetchIngredientSuggestions(input);
      setNoSuggestions(suggestions.length === 0);
    } else {
      const suggestions = await fetchRecipeNameSuggestions(input);
      setRecipeNameSuggestions(suggestions);
      setNoSuggestions(suggestions.length === 0);
    }
  };

  const sendIngredients = async () => {
    try {
      const ingredientsQuery = selectedIngredients.join(',');
<<<<<<< HEAD
<<<<<<< HEAD
      const response = await fetch(`http://localhost:5000/api/pagination/ingredients?ingredients=${encodeURIComponent(ingredientsQuery)}&page=${currentPage}&per_page=10`);
      
=======
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/pagination/ingredients?ingredients=${encodeURIComponent(ingredientsQuery)}&page=${currentPage}&per_page=10`);

>>>>>>> remotes/origin/release/Iteration-2
=======
      const response = await fetch(`http://localhost:5000/api/pagination/ingredients?ingredients=${encodeURIComponent(ingredientsQuery)}&page=${currentPage}&per_page=10`);
      
>>>>>>> 2734e2c82dfc799e7c6d36ce0dcae1c0e9325966
      if (!response.ok) {
        throw new Error('Failed to fetch recipes');
      }

      const data = await response.json();
      setRecipes(data.recipes);
      setIngredientSearchResults(data.recipes); // Store ingredient search results
      setTotalPages(data.total_pages);
      setShowPagination(true); // Show pagination only after "Suggest" is clicked
      setNoDataMessage(data.recipes.length === 0 ? 'No recipes found for the selected ingredients.' : '');
    } catch (error) {
      console.error('Error:', error);
      setNoDataMessage('An error occurred while fetching recipes.');
    }
  };

  const sendSelectedRecipe = async (recipeName: string) => {
    try {
<<<<<<< HEAD
<<<<<<< HEAD
      const response = await fetch(`http://localhost:5000/api/pagination/recipe?recipes=${encodeURIComponent(recipeName)}`);
      
=======
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/pagination/recipe?recipes=${encodeURIComponent(recipeName)}`);

>>>>>>> remotes/origin/release/Iteration-2
=======
      const response = await fetch(`http://localhost:5000/api/pagination/recipe?recipes=${encodeURIComponent(recipeName)}`);
      
>>>>>>> 2734e2c82dfc799e7c6d36ce0dcae1c0e9325966
      if (!response.ok) {
        throw new Error('Failed to fetch recipe details');
      }

      const data = await response.json();
      setRecipes([data.recipes[0]]); // Display single recipe in table format
      setNameSearchResults(data.recipes[0]); // Store result for Name Search
      setShowPagination(false); // Hide pagination for single recipe result
      setNoDataMessage(data.recipes.length === 0 ? 'No recipe found for the selected name.' : '');
    } catch (error) {
      console.error('Error:', error);
      setNoDataMessage('An error occurred while fetching the recipe.');
    }
  };

  const loadPage = async (page: number) => {
    setCurrentPage(page);
    if (searchType === 'ingredient') {
      await sendIngredients();
    }
  };

  const getPaginationNumbers = () => {
    const pages = [];
    const start = Math.max(currentPage - 1, 1);
    const end = Math.min(currentPage + 1, totalPages);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h1 style={{ marginBottom: '20px' }}>Search Recipe</h1>

      <ToggleButtons onToggle={handleToggle} activeType={searchType} />

      <div style={{ marginTop: '20px', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
        {searchType === 'ingredient' ? (
          <>
            <InputWithSuggestions
              placeholder="Enter ingredient"
              fetchSuggestions={fetchIngredientSuggestions}
              onSelectSuggestion={handleIngredientSelect}
              style={{
                width: '100%',
                borderColor: noSuggestions ? 'red' : 'initial',
              }}
              inputValue={inputValue}
              onInputChange={handleInputChange}
            />
            {noSuggestions && (
              <div style={{ color: 'red', marginTop: '10px' }}>No suggestions found</div>
            )}
            <SelectedIngredients ingredients={selectedIngredients} onRemoveIngredient={handleRemoveIngredient} />
            <button
              onClick={() => loadPage(1)}
              disabled={!suggestEnabled}
              style={{
                marginTop: '10px',
                padding: '10px 20px',
                backgroundColor: suggestEnabled ? '#73877B' : '#ccc',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: suggestEnabled ? 'pointer' : 'not-allowed',
                display: 'block',
                marginLeft: 'auto',
                marginRight: '0',
              }}
            >
              Suggest
            </button>
          </>
        ) : (
          <>
            <InputWithSuggestions
              placeholder="Enter recipe name"
              fetchSuggestions={fetchRecipeNameSuggestions}
              onSelectSuggestion={(recipe) => {
                sendSelectedRecipe(recipe);
              }}
              style={{
                width: '100%',
                borderColor: noSuggestions ? 'red' : 'initial',
              }}
              inputValue={inputValue}
              onInputChange={handleInputChange}
            />
            {noSuggestions && (
              <div style={{ color: 'red', marginTop: '10px' }}>No suggestions found</div>
            )}
          </>
        )}

        {/* No Data Message */}
        {noDataMessage && (
          <div style={{ color: 'red', marginTop: '20px' }}>{noDataMessage}</div>
        )}


<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 2734e2c82dfc799e7c6d36ce0dcae1c0e9325966
     
{/* Recipe Table Display */}
{recipes.length > 0 && (
  <table style={{
    width: '100%',
    marginTop: '20px',
    borderCollapse: 'collapse',
    border: '2px solid black'
  }}>
    <thead>
      <tr>
        <th style={{ borderBottom: '2px solid #ccc', padding: '10px', borderRight: '2px solid black' }}>Title</th>
        <th style={{ borderBottom: '2px solid #ccc', padding: '10px', borderRight: '2px solid black' }}>Image</th>
        <th style={{ borderBottom: '2px solid #ccc', padding: '10px' }}>Like</th>
      </tr>
    </thead>
    <tbody>
      {recipes.map((recipe, index) => (
        <tr key={index} style={{ borderBottom: '1px solid #ccc' }}>
          <td style={{ padding: '10px', borderRight: '2px solid black' }}>
            <a href={`/recipe/${encodeURIComponent(recipe.title)}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              {recipe.title}
            </a>
          </td>
          <td style={{ padding: '10px', borderRight: '2px solid black' }}>
            <img src={recipe.image} alt={recipe.title} style={{ maxWidth: '100px', maxHeight: '100px' }} />
          </td>
          <td style={{ padding: '10px' }}>
            <FavButton />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
)}
<<<<<<< HEAD
=======

        {/* Recipe Table Display */}
        {recipes.length > 0 && (
          <table style={{
            width: '100%',
            marginTop: '20px',
            borderCollapse: 'collapse',
            border: '2px solid black'
          }}>
            <thead>
              <tr>
                <th style={{ borderBottom: '2px solid #ccc', padding: '10px', borderRight: '2px solid black' }}>Title</th>
                <th style={{ borderBottom: '2px solid #ccc', padding: '10px', borderRight: '2px solid black' }}>Image</th>
                <th style={{ borderBottom: '2px solid #ccc', padding: '10px' }}>Like</th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #ccc' }}>
                  <td style={{ padding: '10px', borderRight: '2px solid black' }}>
                    <a onClick={() => navigate(`/rd?title=${encodeURIComponent(recipe.title)}`)} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {recipe.title}
                    </a>
                  </td>
                  <td style={{ padding: '10px', borderRight: '2px solid black' }}>
                    <img src={recipe.image} alt={recipe.title} style={{ maxWidth: '100px', maxHeight: '100px' }} />
                  </td>
                  <td style={{ padding: '10px' }}>
                    <FavButton />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
>>>>>>> remotes/origin/release/Iteration-2
=======
>>>>>>> 2734e2c82dfc799e7c6d36ce0dcae1c0e9325966



        {/* Pagination Controls */}
        {showPagination && (
          <div style={{ marginTop: '20px' }}>
            <button onClick={() => loadPage(currentPage - 1)} disabled={currentPage === 1}>
              Prev
            </button>
            {getPaginationNumbers().map(page => (
              <button
                key={page}
                onClick={() => loadPage(page)}
                disabled={page === currentPage}
                style={{ margin: '0 5px', fontWeight: page === currentPage ? 'bold' : 'normal' }}
              >
                {page}
              </button>
            ))}
            <button onClick={() => loadPage(currentPage + 1)} disabled={currentPage === totalPages}>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeSuggestion;