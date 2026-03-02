// marker.jsx
// show marker image + check its Vuforia tracking rating
import { useState } from 'react';

const ShowMarker = ({ record }) => {
  const [rating, setRating] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const markerImageUrl = record?.params?.markerImageUrl;
  const targetId = record?.params?.targetId;

  const handleCheckRating = async () => {
    if (!targetId) {
      setError('No marker ID found');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/marker-rating?targetId=${encodeURIComponent(targetId)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get rating');
      }

      setStatus(data.status);
      setRating(data.trackingRating);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // draw star rating icons
  const renderStars = (rating) => {
    if (rating === null || rating === undefined) return null;
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span key={i} style={{ color: i < rating ? '#ffc107' : '#e0e0e0', fontSize: '20px' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '12px',
        color: '#333',
        borderLeft: '4px solid #f44336',
        paddingLeft: '12px',
      }}>
        Marker
      </h3>

      {/* marker image */}
      {markerImageUrl ? (
        <div style={{
          width: 200,
          height: 200,
          borderRadius: '8px',
          border: '2px solid #000',
          overflow: 'hidden',
          backgroundColor: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
        }}>
          <img
            src={markerImageUrl}
            alt="Marker"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
      ) : (
        <p style={{ color: '#999', marginBottom: '16px' }}>No marker image available</p>
      )}

      {/* rating section */}
      {targetId && (
        <div style={{
          padding: '12px',
          backgroundColor: '#f5f5f5',
          borderRadius: '8px',
          maxWidth: '300px',
        }}>
          {/* show rating — hide while still processing */}
          {rating !== null && status !== 'processing' && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '600', color: '#333' }}>Rating:</span>
                {renderStars(rating)}
                <span style={{ color: '#666' }}>({rating}/5)</span>
              </div>
            </div>
          )}

          {/* show status if not success */}
          {status && status !== 'success' && (
            <div style={{
              marginBottom: '12px',
              padding: '8px',
              backgroundColor: status === 'processing' ? '#fff3e0' : '#ffebee',
              borderRadius: '4px',
              color: status === 'processing' ? '#e65100' : '#c62828',
              fontSize: '14px',
            }}>
              {status === 'processing' ? '⏳ Marker is still processing...' : `Status: ${status}`}
            </div>
          )}

          {/* show error message */}
          {error && (
            <div style={{
              marginBottom: '12px',
              padding: '8px',
              backgroundColor: '#ffebee',
              borderRadius: '4px',
              color: '#c62828',
              fontSize: '14px',
            }}>
              {error}
            </div>
          )}

          {/* check rating button */}
          <button
            type="button"
            onClick={handleCheckRating}
            disabled={loading}
            style={{
              padding: '8px 16px',
              backgroundColor: loading ? '#bdbdbd' : '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = '#d32f2f';
            }}
            onMouseLeave={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = '#f44336';
            }}
          >
            {loading ? 'Checking...' : rating !== null ? 'Refresh Rating' : 'Check Rating'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ShowMarker;
