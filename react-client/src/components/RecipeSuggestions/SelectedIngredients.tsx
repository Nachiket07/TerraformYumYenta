import React from 'react';

interface SelectedIngredientsProps {
  ingredients: string[]; // Only passing names
  onRemoveIngredient: (name: string) => void;
}

const SelectedIngredients: React.FC<SelectedIngredientsProps> = ({ ingredients, onRemoveIngredient }) => (
  <div style={{ marginTop: '10px', textAlign: 'left' }}>
    <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '10px' }}>Selected Ingredients:</h3>
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '10px',
      border: '1px solid #ccc',
      padding: '10px',
      borderRadius: '8px',
      backgroundColor: '#f9f9f9',
      width: '100%',
      maxWidth: '600px',
      maxHeight: '120px',
      overflowY: 'auto',
      boxSizing: 'border-box'
    }}>
      {ingredients.map((ingredient, index) => (
        <div
          key={index}
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#73877B',
            color: 'white',
            borderRadius: '4px',
            padding: '5px 10px',
            position: 'relative',
            whiteSpace: 'nowrap',
          }}
        >
          {ingredient}
          <span
            onClick={() => onRemoveIngredient(ingredient)}
            style={{
              marginLeft: '8px',
              cursor: 'pointer',
              color: 'white',
              fontWeight: 'bold',
            }}
          >
            ✕
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default SelectedIngredients;
