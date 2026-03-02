// EditField.jsx
// reusable edit field component
import React from 'react';

// color theme
const COLORS = {
  green: '#4caf50',
  orange: '#ff9800',
  purple: '#9c27b0',
  blue: '#2196f3',
};

const FOCUS_SHADOWS = {
  '#4caf50': 'rgba(76, 175, 80, 0.1)',
  '#ff9800': 'rgba(255, 152, 0, 0.1)',
  '#9c27b0': 'rgba(156, 39, 176, 0.1)',
  '#2196f3': 'rgba(33, 150, 243, 0.1)',
};

// the main component
const EditField = ({
  onChange,
  property,
  record,
  fieldName,
  title,
  color = 'green',
  fieldType = 'text',
  placeholder = '',
  rows = 6,
  required = false,
}) => {
  const value = record?.params?.[fieldName] || '';
  const themeColor = COLORS[color] || color;
  const focusShadow = FOCUS_SHADOWS[themeColor] || 'rgba(0, 0, 0, 0.1)';

  const handleChange = (e) => onChange(property.path, e.target.value);
  const handleFocus = (e) => {
    e.target.style.borderColor = themeColor;
    e.target.style.boxShadow = `0 0 0 3px ${focusShadow}`;
  };
  const handleBlur = (e) => {
    e.target.style.borderColor = '#ddd';
    e.target.style.boxShadow = 'none';
  };

  const baseStyle = {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    fontFamily: 'inherit',
  };

  const inputId = fieldName || property?.path;
  const InputComponent = fieldType === 'textarea' ? 'textarea' : 'input';
  const extraProps = fieldType === 'textarea'
    ? { rows, style: { ...baseStyle, resize: 'vertical', lineHeight: '1.6' } }
    : { type: 'text', style: baseStyle };

  return (
    <div style={{ marginBottom: '24px' }}>
      <label
        htmlFor={inputId}
        style={{
          display: 'block',
          fontSize: '16px',
          fontWeight: '600',
          marginBottom: '12px',
          color: '#333',
          borderLeft: `4px solid ${themeColor}`,
          paddingLeft: '12px',
        }}
      >
        {title}
      </label>
      <InputComponent
        id={inputId}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...extraProps}
      />
    </div>
  );
};

// preset components
export const EditTitle = (props) => (
  <EditField {...props} fieldName="title" title="Title" color="green" placeholder="Enter title..." required />
);

export const EditIntroduction = (props) => (
  <EditField {...props} fieldName="introduction" title="Introduction" color="orange" fieldType="textarea" placeholder="Enter introduction..." rows={6} />
);

export default EditField;
