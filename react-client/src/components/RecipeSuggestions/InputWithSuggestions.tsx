import React, { useState, useEffect, useRef } from 'react';

type InputWithSuggestionsProps = {
  placeholder: string;
  fetchSuggestions: (input: string) => Promise<string[]>;
  onSelectSuggestion: (suggestion: string) => void;
  style?: React.CSSProperties;
  inputValue: string;
  onInputChange: (value: string) => void;
  noSuggestions?: boolean;
};

const InputWithSuggestions: React.FC<InputWithSuggestionsProps> = ({
  placeholder,
  fetchSuggestions,
  onSelectSuggestion,
  style,
  inputValue,
  onInputChange,
  noSuggestions = false,
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const fetchSuggestionsIfNeeded = async (input: string) => {
    if (input) { // Only fetch suggestions if the input is not empty
      const results = await fetchSuggestions(input);
      setSuggestions(results);
    } else {
      setSuggestions([]); // Clear suggestions if input is empty
    }
  };

  useEffect(() => {
    fetchSuggestionsIfNeeded(inputValue);
  }, [inputValue]);

  // Effect to handle clicks outside the suggestion box
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setSuggestions([]); // Clear suggestions when clicking outside
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch suggestions again if the field is refocused with non-empty content
  const handleFocus = () => {
    setIsFocused(true);
    if (inputValue && suggestions.length === 0) {
      fetchSuggestionsIfNeeded(inputValue);
    }
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', ...style }}>
      <input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={(e) => onInputChange(e.target.value)}
        onFocus={handleFocus}
        style={{
          width: '100%',
          padding: '10px',
          fontSize: '16px',
          borderColor: noSuggestions ? 'red' : 'initial',
          outline: noSuggestions ? '1px solid red' : 'initial',
        }}
      />
      {noSuggestions && suggestions.length === 0 && (
        <div style={{ color: 'red', marginTop: '10px' }}>No suggestions found</div>
      )}
      {suggestions.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: 'white',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            borderRadius: '4px',
            maxHeight: '150px', // Limit height for scrollbar (approx. 3 suggestions)
            overflowY: 'auto',
            zIndex: 10,
          }}
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              onClick={() => {
                onSelectSuggestion(suggestion);
                setSuggestions([]); // Clear suggestions on selection
              }}
              style={{
                padding: '10px',
                cursor: 'pointer',
                borderBottom: '1px solid #eee',
              }}
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InputWithSuggestions;