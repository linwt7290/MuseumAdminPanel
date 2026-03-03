// ShowImage.jsx
// carousel image display component
import React, { useState } from 'react';

// pull array out of flattened record.params
const extractArray = (params, fieldName) => {
  if (Array.isArray(params?.[fieldName])) return params[fieldName];
  const arr = [];
  let i = 0;
  while (params?.[`${fieldName}.${i}`]) {
    arr.push(params[`${fieldName}.${i}`]);
    i++;
  }
  return arr;
};

// shared title style
const titleStyle = (color) => ({
  fontSize: '16px',
  fontWeight: '600',
  marginBottom: '12px',
  color: '#333',
  borderLeft: `4px solid ${color}`,
  paddingLeft: '12px',
});

// carousel mode — one image at a time with prev/next buttons
const CarouselMode = ({ urls }) => {
  const [index, setIndex] = useState(0);
  const btnStyle = (disabled) => ({
    padding: '10px 15px',
    backgroundColor: '#e0e0e0',
    border: 'none',
    borderRadius: '4px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: '20px',
    fontWeight: 'bold',
    minWidth: '44px',
    opacity: disabled ? 0.3 : 1,
  });

  return (
    <>
      <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '12px' }}>
        {index + 1} / {urls.length}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        <button type="button" style={btnStyle(index === 0)} onClick={() => setIndex(i => i - 1)} disabled={index === 0}>&lt;</button>
        <img src={urls[index]} alt={`Image ${index + 1}`} style={{ maxWidth: '600px', maxHeight: '450px', borderRadius: '8px', border: '1px solid #ddd', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
        <button type="button" style={btnStyle(index === urls.length - 1)} onClick={() => setIndex(i => i + 1)} disabled={index === urls.length - 1}>&gt;</button>
      </div>
    </>
  );
};

// the main component
const ShowImageBase = ({
  record,
  fieldName,
  title,
  color = '#3f51b5',
  emptyText = 'No images available',
}) => {
  const urls = extractArray(record?.params, fieldName);

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={titleStyle(color)}>{title}</h3>
      {urls.length === 0 ? (
        <p style={{ color: '#999' }}>{emptyText}</p>
      ) : (
        <CarouselMode urls={urls} />
      )}
    </div>
  );
};

export const ShowImages = (props) => (
  <ShowImageBase {...props} fieldName="images" title="Images" color="#3f51b5" />
);

export default ShowImageBase;
