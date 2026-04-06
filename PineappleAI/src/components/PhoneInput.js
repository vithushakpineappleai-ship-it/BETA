// PhoneInput Component
import React, { useState, useRef, useEffect, useMemo } from 'react';
import ReactCountryFlag from 'react-country-flag';
import '../styles/phoneInput.css';
import countries from '../data/countries';
import { formatPhoneNumber, getPatternByCountryCode, createMaskedNumberFormat } from '../utils/phonePatterns';

const PhoneInput = ({ countryCode, phone, onCountryCodeChange, onPhoneChange, variant = 'default', isValid = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setFilterText(''); // Clear filter when closing dropdown
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle keyboard input to filter countries by first letter when dropdown is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only respond to letter keys when dropdown is open
      if (isOpen && e.key.length === 1 && e.key.match(/[a-zA-Z]/)) {
        // Set the filter text to just the new letter, replacing the previous one
        setFilterText(e.key);
      } else if (isOpen && e.key === 'Backspace') {
        setFilterText(''); // Clear filter on backspace
      } else if (isOpen && e.key === 'Escape') {
        setFilterText('');
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Filter countries based on filter text matching the beginning of country names
  const displayedCountries = useMemo(() => {
    return filterText 
      ? countries.filter(country =>
          country.name.toLowerCase().startsWith(filterText.toLowerCase())
        )
      : countries; // Show all countries if no filter text
  }, [filterText]);

  // Find the selected country and get its ISO code
  const selectedCountry = countries.find(country => country.code === countryCode) || countries.find(country => country.code === '+94'); // Default to Sri Lanka
  const selectedCountryISO = selectedCountry ? selectedCountry.flag : 'LK'; // Default to Sri Lanka's ISO code
  const patternInfo = getPatternByCountryCode(countryCode);
  const placeholder = patternInfo.placeholder;

  // Determine validation class based on isValid prop only if it's not null/undefined
  // This prevents showing validation states by default before user interaction
  const validationClass = isValid === true ? 'valid-field' : isValid === false ? 'invalid-field' : '';
  
  return (
    <div className={`phone-input-container ${variant}`}>
      <div className={`phone-input-wrapper ${validationClass}`}>
        {/* Country Code Selector */}
        <div className='country-code-selector' onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setFilterText(''); // Clear filter when opening dropdown
          }
        }}>
          <div className='flag-wrapper'>
            <ReactCountryFlag 
              countryCode={selectedCountryISO} 
              svg 
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '83px'
              }}
              title={selectedCountry ? selectedCountry.name : 'Sri Lanka'}
            />
            <span className='country-code'>{countryCode}</span>
          </div>
          <span className={`chevron-down ${isOpen ? 'rotated' : ''}`} onClick={(e) => {
            e.stopPropagation(); // Prevent event bubbling to parent
            setIsOpen(!isOpen);
            if (!isOpen) {
              setFilterText(''); // Clear filter when opening dropdown
            }
          }}></span>
        </div>

        {/* Dropdown for country codes */}
        {isOpen && (
          <div className='country-dropdown' ref={dropdownRef}>
            {/* Filtered country list */}
            {displayedCountries.length > 0 ? (
              displayedCountries.map((country) => (
                <div 
                  key={country.code} 
                  className='country-option'
                  onClick={() => {
                    onCountryCodeChange(country.code);
                    setIsOpen(false);
                    setFilterText(''); // Clear filter after selection
                  }}
                >
                  <ReactCountryFlag 
                    countryCode={country.flag} 
                    svg 
                    style={{
                      width: '20px',
                      height: '20px'
                    }}
                    title={country.name}
                  />
                  <span className='country-name'>{country.name}</span>
                  <span className='country-code-dropdown'>{country.code}</span>
                </div>
              ))
            ) : (
              <div className='no-results' style={{
                padding: '10px',
                textAlign: 'center',
                color: '#A3A3A3',
                fontStyle: 'italic'
              }}>
                No countries found
              </div>
            )}
          </div>
        )}

        {/* Phone Number Input */}
        <input
          type='tel'
          placeholder={phone === undefined || phone === '' ? createMaskedNumberFormat(countryCode) : placeholder}
          className='phone-number-input'
          value={phone}
          onChange={(e) => {
            const input = e.target;
            const start = input.selectionStart;
            
            const value = e.target.value;
            // Store the original length before formatting
            const originalLength = value.length;
            
            // Format the phone number as the user types
            const formattedValue = formatPhoneNumber(value, countryCode);
            
            // Update the value
            onPhoneChange(formattedValue);
            
            // Calculate the cursor position after formatting
            // Account for characters added during formatting (like hyphens, spaces)
            let newCursorPosition = start;
            if (start <= originalLength) {
              // If cursor was within the original input, adjust for formatting
              const originalBeforeCursor = value.substring(0, start);
              const formattedBeforeCursor = formatPhoneNumber(originalBeforeCursor, countryCode);
              newCursorPosition = formattedBeforeCursor.length;
            } else {
              // If cursor was at the end, position it at the end of formatted value
              newCursorPosition = formattedValue.length;
            }
            
            // Restore cursor position after formatting to prevent cursor jumping
            // Use requestAnimationFrame to ensure DOM update is complete
            requestAnimationFrame(() => {
              const finalPosition = Math.min(newCursorPosition, formattedValue.length);
              input.setSelectionRange(finalPosition, finalPosition);
            });
          }}
        />
      </div>
    </div>
  );
};

export default PhoneInput;
