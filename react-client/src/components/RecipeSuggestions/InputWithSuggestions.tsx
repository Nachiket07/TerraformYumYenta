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
  const [debouncedInput, setDebouncedInput] = useState(inputValue);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Debounce inputValue to prevent frequent fetch calls
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedInput(inputValue), 200); // 300ms debounce delay
    return () => clearTimeout(handler);
  }, [inputValue]);

  const fetchSuggestionsIfNeeded = async (input: string) => {
    if (input) {
      const results = await fetchSuggestions(input);
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  };

  // Trigger suggestion fetch only when the debounced value changes
  useEffect(() => {
    fetchSuggestionsIfNeeded(debouncedInput);
  }, [debouncedInput]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setSuggestions([]);
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleFocus = () => {
    setIsFocused(true);
    if (inputValue && suggestions.length === 0) {
      fetchSuggestionsIfNeeded(inputValue);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="position-relative"
      style={style}
    >
      <input
        type="text"
        className={`bg-white form-control ${noSuggestions ? 'is-invalid' : ''}`}
        placeholder={placeholder}
        value={inputValue}
        onChange={(e) => onInputChange(e.target.value)}
        onFocus={handleFocus}
      />
      {noSuggestions && suggestions.length === 0 && (
        <div className="invalid-feedback d-block">No suggestions found</div>
      )}
      {suggestions.length > 0 && (
        <div
          className="position-absolute bg-white border shadow-sm rounded w-100"
          style={{
            top: '100%',
            zIndex: 10,
            maxHeight: '150px',
            overflowY: 'auto',
          }}
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="dropdown-item"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                onSelectSuggestion(suggestion);
                setSuggestions([]);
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
