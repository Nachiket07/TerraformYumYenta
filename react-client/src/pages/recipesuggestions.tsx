import React, { useState } from 'react';
import ToggleButtons from '../components/RecipeSuggestions/ToggleButtons';
import InputWithSuggestions from '../components/RecipeSuggestions/InputWithSuggestions';
import SelectedIngredients from '../components/RecipeSuggestions/SelectedIngredients';
import { default as FavButton } from '../components/favButton';
import { useNavigate } from 'react-router-dom';
import { useLocation } from "react-router-dom";
import { getUser } from "../components/UserContext";
import Pagination from 'react-bootstrap/Pagination';

const RecipeSuggestion: React.FC = () => {
  const [searchType, setSearchType] = useState('ingredient');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [suggestEnabled, setSuggestEnabled] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [noSuggestions, setNoSuggestions] = useState(false);
  const [ingredientSearchResults, setIngredientSearchResults] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showPagination, setShowPagination] = useState(false);
  const [noDataMessage, setNoDataMessage] = useState('');
  const [usePrefs, setUsePrefs] = useState(1);

  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const user_id = searchParams.get("user_id") || "";
  const { currentUser } = getUser();

  // Fetches ingredient suggestions based on user input
  const fetchIngredientSuggestions = async (input: string): Promise<string[]> => {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/ingredients?query=${input}`);
    const data = await response.json();
    return data || [];
  };

  // Fetches recipe name suggestions based on user input
  const fetchRecipeNameSuggestions = async (input: string): Promise<string[]> => {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/recipes?query=${input}`);
    const data = await response.json();
    return data || [];
  };

  // Handles toggling between ingredient search and recipe name search
  const handleToggle = (type: string) => {
    setSearchType(type);
    setInputValue('');
    setNoSuggestions(false);
    setSuggestEnabled(selectedIngredients.length > 0);
    if (type === 'ingredient') {
      setRecipes(ingredientSearchResults);
      setShowPagination(true);
    } else {
      setRecipes([]);
      setShowPagination(false);
    }
  };

  // Adds an ingredient to the selected list
  const handleIngredientSelect = (ingredient: string) => {
    if (!selectedIngredients.includes(ingredient)) {
      setSelectedIngredients([...selectedIngredients, ingredient]);
      setSuggestEnabled(true);
    }
  };

  // Removes an ingredient from the selected list
  const handleRemoveIngredient = (ingredient: string) => {
    const updatedIngredients = selectedIngredients.filter(item => item !== ingredient);
    setSelectedIngredients(updatedIngredients);
    setSuggestEnabled(updatedIngredients.length > 0);
  };

  // Handles input changes and fetches suggestions based on the search type
  const handleInputChange = async (input: string) => {
    setInputValue(input);
    if (searchType === 'ingredient') {
      const suggestions = await fetchIngredientSuggestions(input);
      setNoSuggestions(suggestions.length === 0);
    } else {
      const suggestions = await fetchRecipeNameSuggestions(input);
      setNoSuggestions(suggestions.length === 0);
    }
  };

  // Sends the selected ingredients to fetch recipes
  const sendIngredients = async (page = currentPage) => {
    try {
      const ingredientsQuery = selectedIngredients.join(',');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/pagination/ingredients?use_prefs=${usePrefs}&user_id=${currentUser.id}&ingredients=${encodeURIComponent(ingredientsQuery)}&page=${page}&per_page=10`);

      if (!response.ok) {
        throw new Error('Failed to fetch recipes');
      }

      const data = await response.json();
      setRecipes(data.recipes);
      setIngredientSearchResults(data.recipes);
      setTotalPages(data.total_pages);
      setShowPagination(true);
      setNoDataMessage(data.recipes.length === 0 ? 'No recipes found for the selected ingredients.' : '');
    } catch (error) {
      console.error('Error:', error);
      setNoDataMessage('No recipes match your search parameters');
    }
  };


  // Sends the selected recipe name to fetch recipe details.
  const sendSelectedRecipe = async (recipeName: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/pagination/recipe?recipes=${encodeURIComponent(recipeName)}`);

      if (!response.ok) {
        throw new Error('Failed to fetch recipe details');
      }

      const data = await response.json();
      setRecipes([data.recipes[0]]);
      setShowPagination(false);
      setNoDataMessage(data.recipes.length === 0 ? 'No recipe found for the selected name.' : '');
    } catch (error) {
      console.error('Error:', error);
      setNoDataMessage('An error occurred while fetching the recipe.');
    }
  };

  // Loads recipes for the specified page.
  const loadPage = async (page: number) => {
    setCurrentPage(page);
    if (searchType === 'ingredient') {
      await sendIngredients(page);
    }
  };

  // Generates pagination numbers for navigation.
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
              style={{ width: '100%', borderColor: noSuggestions ? 'red' : 'initial' }}
              inputValue={inputValue}
              onInputChange={handleInputChange}
            />
            {noSuggestions && <div style={{ color: 'red', marginTop: '10px' }}>No suggestions found</div>}
            <SelectedIngredients ingredients={selectedIngredients} onRemoveIngredient={handleRemoveIngredient} />
            <div className="form-check" style={{ textAlign: 'left', marginTop: '10px' }}>
              <input
                className="form-check-input"
                type="checkbox"
                id="usePrefsCheckbox"
                checked={usePrefs === 1}
                onChange={() => setUsePrefs(usePrefs === 1 ? 0 : 1)}
              />
              <label className="form-check-label" htmlFor="usePrefsCheckbox">
                Use Dietary Preferences
              </label>
            </div>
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
              onSelectSuggestion={(recipe) => sendSelectedRecipe(recipe)}
              style={{ width: '100%', borderColor: noSuggestions ? 'red' : 'initial' }}
              inputValue={inputValue}
              onInputChange={handleInputChange}
            />
            {noSuggestions && <div style={{ color: 'red', marginTop: '10px' }}>No suggestions found</div>}
          </>
        )}
        {noDataMessage && <div style={{ color: 'red', marginTop: '20px' }}>{noDataMessage}</div>}
        {recipes.length > 0 && (
          <table style={{ width: '100%', marginTop: '20px', borderCollapse: 'collapse', border: '2px solid black' }}>
            <thead>
              <tr>
                <th style={{ borderBottom: '2px solid #ccc', padding: '10px' }}>Title</th>
                <th style={{ borderBottom: '2px solid #ccc', padding: '10px' }}>Image</th>
                <th style={{ borderBottom: '2px solid #ccc', padding: '10px' }}>Like</th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe, index) => (
                <tr key={index}>
                  <td style={{ padding: '10px' }}>
                    <a onClick={() => navigate(`/rd?recipe_id=${encodeURIComponent(recipe.recipe_id)}`)} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {recipe.title}
                    </a>
                  </td>
                  <td style={{ padding: '10px' }}>
                    <img src={recipe.image} alt={recipe.title} style={{ maxWidth: '100px', maxHeight: '100px' }} />
                  </td>
                  <td style={{ padding: '10px' }}>
                    <FavButton user_id={currentUser.id} recipe_id={Number(recipe.recipe_id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {showPagination &&

          <div className="mt-2 d-flex justify-content-center">
            <Pagination>
              <Pagination.Prev
                onClick={() => loadPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Prev
              </Pagination.Prev>

              {getPaginationNumbers().map((page) => (
                <Pagination.Item
                  key={page}
                  active={page === currentPage}
                  onClick={() => loadPage(page)}
                >
                  {page}
                </Pagination.Item>
              ))}

              <Pagination.Next
                onClick={() => loadPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Pagination.Next>
            </Pagination>
          </div>

        }
      </div>
    </div>
  );
};

export default RecipeSuggestion;
