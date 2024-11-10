import React from 'react';

interface ToggleButtonsProps {
  onToggle: (type: string) => void;
  activeType: string;
}

const ToggleButtons: React.FC<ToggleButtonsProps> = ({ onToggle, activeType }) => {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
      <button
        onClick={() => onToggle('ingredient')}
        style={{
          padding: '10px 20px',
          backgroundColor: activeType === 'ingredient' ? '#73877B' : '#ccc',
          color: 'white',
          border: 'none',
          borderRadius: '4px 0 0 4px',
          cursor: 'pointer',
        }}
      >
        Ingredient Search
      </button>
      <button
        onClick={() => onToggle('name')}
        style={{
          padding: '10px 20px',
          backgroundColor: activeType === 'name' ? '#73877B' : '#ccc',
          color: 'white',
          border: 'none',
          borderRadius: '0 4px 4px 0',
          cursor: 'pointer',
        }}
      >
        Name Search
      </button>
    </div>
  );
};

export default ToggleButtons;