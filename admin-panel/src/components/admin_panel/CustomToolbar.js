import React, { useEffect, useContext, createContext } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "../../styles/admin_panel/custom_toolbar.css";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Image,
  Paperclip,
  ListOrdered,
  List,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Subscript,
  Superscript,
} from "lucide-react";

// Create a context to share the Quill instance
const QuillContext = createContext(null);

// Provider component to wrap the toolbar and provide Quill instance
export const QuillProvider = ({ quillInstance, children }) => {
  return (
    <QuillContext.Provider value={quillInstance}>
      {children}
    </QuillContext.Provider>
  );
};

// Hook to use the Quill instance
const useQuill = () => {
  return useContext(QuillContext);
};

// Enhanced custom formatting handler for bold, italic, underline, strikethrough
const handleFormatToggle = (formatType, quill) => {
  console.log('=== handleFormatToggle START ===');
  console.log('Format type:', formatType);
  console.log('Quill instance provided:', quill ? 'FOUND' : 'NOT FOUND');
  
  // Validate that we have a proper Quill instance
  if (!quill) {
    console.error('No Quill instance provided!');
    return;
  }
  
  // Check if the provided object has the required Quill methods
  const hasGetSelection = typeof quill.getSelection === 'function';
  const hasGetLength = typeof quill.getLength === 'function';
  const hasFormat = typeof quill.format === 'function';
  
  if (!hasGetSelection || !hasGetLength || !hasFormat) {
    console.error('Provided object is not a valid Quill instance!');
    return;
  }
  
  try {
    console.log('Attempting to focus editor...');
    quill.focus();
    
    // Get current selection
    console.log('Getting current selection...');
    let range = quill.getSelection();
    console.log('Current selection:', range);
    
    // If no selection, create one at the end
    if (!range) {
      console.log('No selection found, creating selection at end...');
      const length = quill.getLength();
      range = { index: Math.max(0, length - 1), length: 0 };
      quill.setSelection(range.index, 0);
      console.log('Created selection:', range);
    }
    
    // Get current format state
    const currentFormat = quill.getFormat(range.index, range.length);
    console.log('Current format:', currentFormat);
    
    // Toggle the format: if currently active, remove it; if inactive, apply it
    const isActive = currentFormat[formatType] === true;
    const newValue = isActive ? false : true;
    
    console.log(`${formatType} is currently ${isActive ? 'active' : 'inactive'}, setting to ${newValue}`);
    
    // Apply the format with explicit true/false
    quill.format(formatType, newValue, 'user');
    console.log(`${formatType} format applied successfully!`);
    
    // Verify the format was applied
    const newFormat = quill.getFormat(range.index, range.length);
    console.log('New format:', newFormat);
    
  } catch (error) {
    console.error('Error in handleFormatToggle:', error);
  }
  
  console.log('=== handleFormatToggle END ===');
};

// Enhanced custom list handler that accepts quill instance as parameter
const handleListClick = (type, quill) => {
  console.log('=== handleListClick START ===');
  console.log('Type requested:', type);
  console.log('Quill instance provided:', quill ? 'FOUND' : 'NOT FOUND');
  
  // Validate that we have a proper Quill instance
  if (!quill) {
    console.error('No Quill instance provided!');
    alert('Editor not ready. Please wait for the editor to load completely and try again.');
    return;
  }
  
  // Check if the provided object has the required Quill methods
  const hasGetSelection = typeof quill.getSelection === 'function';
  const hasGetLength = typeof quill.getLength === 'function';
  const hasFormat = typeof quill.format === 'function';
  
  console.log('Quill instance validation:');
  console.log('- getSelection method:', hasGetSelection);
  console.log('- getLength method:', hasGetLength);
  console.log('- format method:', hasFormat);
  
  if (!hasGetSelection || !hasGetLength || !hasFormat) {
    console.error('Provided object is not a valid Quill instance!');
    console.error('Object keys:', Object.keys(quill));
    console.error('Object type:', typeof quill);
    console.error('Object constructor:', quill.constructor?.name);
    
    // Comprehensive extraction logic
    let actualEditor = null;
    
    // Direct property access methods
    const potentialPaths = [
      'editor',
      'unprivilegedEditor',
      '_editor',
      '__quill'
    ];
    
    // Try each potential path
    for (const path of potentialPaths) {
      if (quill[path] && typeof quill[path].getSelection === 'function') {
        console.log(`Found valid editor in ${path} property`);
        actualEditor = quill[path];
        break;
      }
    }
    
    // Try method calls if property access didn't work
    if (!actualEditor && typeof quill.getEditor === 'function') {
      console.log('Attempting to get editor via getEditor() method...');
      try {
        const editorFromMethod = quill.getEditor();
        if (editorFromMethod && typeof editorFromMethod.getSelection === 'function') {
          console.log('Successfully got editor from getEditor() method');
          actualEditor = editorFromMethod;
        }
      } catch (e) {
        console.error('Error calling getEditor():', e);
      }
    }
    
    // Last resort: try to find editor in nested objects
    if (!actualEditor) {
      console.log('Searching deeply for editor instance...');
      // Recursively search object properties
      const searchForObjectWithMethods = (obj, depth = 0) => {
        if (depth > 3) return null; // Prevent infinite recursion
        
        if (obj && typeof obj === 'object') {
          // Check if this object has the required methods
          if (typeof obj.getSelection === 'function' && typeof obj.getLength === 'function') {
            return obj;
          }
          
          // Recursively search properties
          for (const key in obj) {
            if (obj.hasOwnProperty(key) && typeof obj[key] === 'object') {
              const result = searchForObjectWithMethods(obj[key], depth + 1);
              if (result) return result;
            }
          }
        }
        return null;
      };
      
      actualEditor = searchForObjectWithMethods(quill);
      if (actualEditor) {
        console.log('Found editor through deep search');
      }
    }
    
    if (actualEditor) {
      console.log('Successfully extracted actual Quill editor instance');
      console.log('Editor constructor:', actualEditor.constructor?.name);
      console.log('Editor methods:');
      console.log('- getSelection:', typeof actualEditor.getSelection);
      console.log('- getLength:', typeof actualEditor.getLength);
      console.log('- format:', typeof actualEditor.format);
      
      // Final validation
      if (typeof actualEditor.getSelection === 'function' && 
          typeof actualEditor.getLength === 'function' && 
          typeof actualEditor.format === 'function') {
        console.log('All required methods confirmed, proceeding with list formatting');
        handleListClick(type, actualEditor);
        return;
      } else {
        console.error('Extracted object missing required methods');
      }
    }
    
    console.error('Could not extract valid Quill editor instance from provided object');
    alert('Editor not properly initialized. Please refresh the page and try again.');
    return;
  }

  try {
    console.log('Attempting to focus editor...');
    quill.focus();
    
    // Get current selection
    console.log('Getting current selection...');
    let range = quill.getSelection();
    console.log('Current selection:', range);
    
    // If no selection, create one at the end
    if (!range) {
      console.log('No selection found, creating selection at end...');
      const length = quill.getLength();
      range = { index: Math.max(0, length - 1), length: 0 };
      quill.setSelection(range.index, 0);
      console.log('Created selection:', range);
    }
    
    // Apply list format - using correct Quill format values
    console.log(`Applying ${type} list format...`);
    const listType = type === 'ordered' ? 'ordered' : 'bullet';
    quill.format('list', listType, 'user');
    console.log('List format applied successfully!');
    
    // Verify the format was applied
    const format = quill.getFormat(range.index, range.length);
    console.log('Applied format:', format);
    
  } catch (error) {
    console.error('Error in handleListClick:', error);
    
    // Fallback: insert a new line with list formatting
    try {
      console.log('Trying fallback method...');
      const length = quill.getLength();
      quill.insertText(length - 1, '\n');
      quill.formatText(length - 1, 1, 'list', type === 'ordered' ? 'ordered' : 'bullet');
      console.log('Fallback method completed');
    } catch (fallbackError) {
      console.error('Fallback method also failed:', fallbackError);
      alert('Failed to apply list formatting. Please try again.');
    }
  }
  
  console.log('=== handleListClick END ===');
};

// Completely custom list buttons that don't use Quill's ql-list class
const CustomOrderedListButton = ({ quillInstance }) => {
  console.log('CustomOrderedListButton rendered');
  
  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('CustomOrderedListButton clicked - handling list');
    handleListClick('ordered', quillInstance);
  };
  
  const handleMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('CustomOrderedListButton mouse down');
  };
  
  return (
    <button 
      className="custom-toolbar-button custom-list-button" 
      title="Numbered List"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
    >
      <ListOrdered size={16} />
    </button>
  );
};

const CustomBulletListButton = ({ quillInstance }) => {
  console.log('CustomBulletListButton rendered');
  
  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('CustomBulletListButton clicked - handling list');
    handleListClick('bullet', quillInstance);
  };
  
  const handleMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('CustomBulletListButton mouse down');
  };
  
  return (
    <button 
      className="custom-toolbar-button custom-list-button" 
      title="Bullet List"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
    >
      <List size={16} />
    </button>
  );
};

export default function CustomToolbar() {
  // Get Quill instance from context
  const quillInstance = useQuill();
  console.log('CustomToolbar - Quill instance from context:', quillInstance ? 'FOUND' : 'NOT FOUND');
  
  // Use useEffect to remove any default Quill list buttons that might appear
  useEffect(() => {
    const removeDefaultListButtons = () => {
      // Find and remove any default Quill list buttons
      const defaultListButtons = document.querySelectorAll('.ql-toolbar .ql-list');
      console.log('Found default list buttons to remove:', defaultListButtons.length);
      defaultListButtons.forEach((button, index) => {
        console.log(`Removing default list button ${index}:`, button);
        button.remove();
      });
    };
    
    // Run immediately and after short delays to catch any late-rendered elements
    removeDefaultListButtons();
    setTimeout(removeDefaultListButtons, 100);
    setTimeout(removeDefaultListButtons, 500);
    setTimeout(removeDefaultListButtons, 1000);
  }, []);
  
  // Custom formatting buttons with proper toggle functionality
  const CustomFormatButton = ({ formatType, icon, title, quillInstance }) => {
    const handleClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log(`${formatType} button clicked`);
      handleFormatToggle(formatType, quillInstance);
    };
    
    const handleMouseDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    
    return (
      <button 
        className={`custom-toolbar-button custom-format-button ql-${formatType}`} 
        title={title}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
      >
        {icon}
      </button>
    );
  };
  
  return (
    <div id="custom-toolbar" className="ql-toolbar ql-snow custom-toolbar">
      {/* 1. Font Style */}
      <select className="ql-font" defaultValue="">
        <option value="">Default</option>
        <option value="source-sans-pro">Source Sans Pro</option>
        <option value="raleway">Raleway</option>
        <option value="serif">Serif</option>
        <option value="monospace">Monospace</option>
      </select>

      {/* 2. Font Size */}
      <select className="ql-size" defaultValue="">
        <option value="small">Normal</option>
        <option value="medium">Medium</option>
        <option value="large">Large</option>
        <option value="huge">Extra</option>
      </select>

      {/* 3. Bold */}
      <CustomFormatButton 
        formatType="bold" 
        icon={<Bold size={16} />} 
        title="Bold" 
        quillInstance={quillInstance} 
      />

      {/* 4. Italic */}
      <CustomFormatButton 
        formatType="italic" 
        icon={<Italic size={16} />} 
        title="Italic" 
        quillInstance={quillInstance} 
      />

      {/* 5. Underline */}
      <CustomFormatButton 
        formatType="underline" 
        icon={<Underline size={16} />} 
        title="Underline" 
        quillInstance={quillInstance} 
      />

      {/* 6. Strikethrough */}
      <CustomFormatButton 
        formatType="strike" 
        icon={<Strikethrough size={16} />} 
        title="Strikethrough" 
        quillInstance={quillInstance} 
      />

      {/* 7. Font Color */}
      <select className="ql-color" title="Font Color"></select>

      {/* 8. Background / Highlighter */}
      <select className="ql-background" title="Highlighter"></select>

      {/* 9. Custom Ordered List - No Quill classes */}
      <CustomOrderedListButton quillInstance={quillInstance} />

      {/* 10. Custom Bullet List - No Quill classes */}
      <CustomBulletListButton quillInstance={quillInstance} />

      {/* 11. Left Align */}
      <button className="ql-align" value="" title="Left Align">
        <AlignLeft size={16} />
      </button>

      {/* 12. Center Align */}
      <button className="ql-align" value="center" title="Center Align">
        <AlignCenter size={16} />
      </button>

      {/* 13. Right Align */}
      <button className="ql-align" value="right" title="Right Align">
        <AlignRight size={16} />
      </button>

      {/* 14. Justify Align */}
      <button className="ql-align" value="justify" title="Justify Align">
        <AlignJustify size={16} />
      </button>

      {/* 15. Subscript */}
      <button className="ql-script" value="sub" title="Subscript">
        <Subscript size={16} />
      </button>

      {/* 16. Superscript */}
      <button className="ql-script" value="super" title="Superscript">
        <Superscript size={16} />
      </button>

      {/* 17. Pin Document */}
      <button className="ql-pin" title="Pin Document">
        <Paperclip size={16} />
      </button>

      {/* 18. Insert Image */}
      <button className="ql-image" title="Insert Image">
        <Image size={16} />
      </button>
    </div>
  );
}

