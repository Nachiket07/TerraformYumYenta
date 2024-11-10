import React, { useState } from 'react';
import ToggleButtons from '../components/RecipeSuggestions/ToggleButtons';
import InputWithSuggestions from '../components/RecipeSuggestions/InputWithSuggestions';
import SelectedIngredients from '../components/RecipeSuggestions/SelectedIngredients';
import { Suggestion } from '../components/RecipeSuggestions/types';

const RecipeSuggestion: React.FC = () => {
  const [searchType, setSearchType] = useState('ingredient');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [suggestEnabled, setSuggestEnabled] = useState(false);
  const [recipeNameSuggestions, setRecipeNameSuggestions] = useState<Suggestion[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [noSuggestions, setNoSuggestions] = useState(false);

  // Flags to toggle between API and local mock data for testing
  const useApiForIngredients = true;
  const useApiForRecipes = true;

  // Function to fetch ingredient suggestions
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

  // Function to fetch recipe name suggestions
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

  // Toggle between search types and clear suggestions/input accordingly
  const handleToggle = (type: string) => {
    setSearchType(type);
    setRecipeNameSuggestions([]);
    setInputValue('');
    setNoSuggestions(false);
    setSuggestEnabled(selectedIngredients.length > 0);
  };

  // Add selected ingredient to the list and enable the suggest button
  const handleIngredientSelect = (ingredient: string) => {
    if (!selectedIngredients.includes(ingredient)) {
      setSelectedIngredients([...selectedIngredients, ingredient]);
      setSuggestEnabled(true);
    }
  };

  // Remove selected ingredient from the list
  const handleRemoveIngredient = (ingredient: string) => {
    const updatedIngredients = selectedIngredients.filter(item => item !== ingredient);
    setSelectedIngredients(updatedIngredients);
    setSuggestEnabled(updatedIngredients.length > 0);
  };

  // Fetch suggestions based on input value and update the noSuggestions flag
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

  // Send selected ingredients to the backend
  const sendIngredients = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/suggest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ingredients: selectedIngredients }),
      });

      if (!response.ok) {
        throw new Error('Failed to send ingredients');
      }

      const data = await response.json();
      console.log('Response from API:', data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Send selected recipe name to the backend
  const sendSelectedRecipe = async (recipeName: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/selectedRecipe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ recipeName }),
      });

      if (!response.ok) {
        throw new Error('Failed to send selected recipe');
      }

      const data = await response.json();
      console.log('Response from API for selected recipe:', data);
    } catch (error) {
      console.error('Error:', error);
    }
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
              onClick={sendIngredients}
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
                console.log('Selected Recipe:', recipe);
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
      </div>
    </div>
  );
};

export default RecipeSuggestion;
