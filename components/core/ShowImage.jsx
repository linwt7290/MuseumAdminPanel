// ShowImage.jsx
// image display component — supports grid, carousel, and single mode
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

// grid mode — shows all images side by side
const GridMode = ({ urls }) => (
  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
    {urls.map((url, i) => (
      <img
        key={i}
        src={url}
        alt={`Image ${i + 1}`}
        style={{
          height: '200px',
          width: 'auto',
          borderRadius: '8px',
          border: '1px solid #ddd',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        }}
      />
    ))}
  </div>
);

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

// single mode — fixed size box, one image only
const SingleMode = ({ url, size = 200 }) => (
  <div style={{
    width: size,
    height: size,
    borderRadius: '8px',
    border: '2px solid #000',
    overflow: 'hidden',
    backgroundColor: '#fafafa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }}>
    <img src={url} alt="Image" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
  </div>
);

// the main component — picks which mode to use
const ShowImageBase = ({
  record,
  fieldName,
  title,
  color = '#3f51b5',
  mode = 'grid',
  size,
  emptyText = 'No images available',
}) => {
  const isSingle = mode === 'single';
  const urls = isSingle
    ? [record?.params?.[fieldName]].filter(Boolean)
    : extractArray(record?.params, fieldName);

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={titleStyle(color)}>{title}</h3>
      {urls.length === 0 ? (
        <p style={{ color: '#999' }}>{emptyText}</p>
      ) : mode === 'grid' ? (
        <GridMode urls={urls} />
      ) : mode === 'carousel' ? (
        <CarouselMode urls={urls} />
      ) : (
        <SingleMode url={urls[0]} size={size} />
      )}
    </div>
  );
};

// preset components
export const ShowImage = (props) => (
  <ShowImageBase {...props} fieldName="imageUrls" title="Image" color="#3f51b5" mode="grid" />
);

export const ShowImages = (props) => (
  <ShowImageBase {...props} fieldName="images" title="Images" color="#3f51b5" mode="carousel" />
);

export const ShowMarker = (props) => (
  <ShowImageBase {...props} fieldName="markerImageUrl" title="Marker" color="#f44336" mode="single" size={200} emptyText="No marker image available" />
);

export default ShowImageBase;
