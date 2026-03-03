//upload-marker.jsx
// single marker image upload
import React, { useState } from "react";

const UploadMarker = (props) => {
  const { onChange, property, record } = props;

  const [preview, setPreview] = useState(null); // newly selected image preview

  // get the existing marker URL for the edit page
  const oldMarkerImage = record?.params?.markerImageUrl || null;

  const handleChange = (event) => {
    const file = event.target.files[0]; // only take the first file

    if (!file) return;

    // tell AdminJS about the file — needs to be in array format
    if (onChange) {
      onChange(property.path, [file]);
    }

    // generate preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ marginBottom: "24px" }}>
      <label
        htmlFor="upload-marker"
        style={{
          display: "block",
          fontSize: "16px",
          fontWeight: "600",
          marginBottom: "12px",
          color: "#333",
          borderLeft: "4px solid #f44336",
          paddingLeft: "12px"
        }}
      >
        {property.label || "Upload Marker Image"}
      </label>

      {/* upload button */}
      <label
        htmlFor="upload-marker"
        style={{
          padding: "6px 12px",
          backgroundColor: "#f44336",
          color: "white",
          borderRadius: "4px",
          cursor: "pointer",
          display: "inline-block",
          marginBottom: "10px",
        }}
      >
        Choose Marker Image
      </label>

      <input
        id="upload-marker"
        type="file"
        accept="image/*"
        onChange={handleChange}
        style={{ display: "none" }}
      />

      {/* show new image preview if a file was selected */}
      {preview && (
        <div>
          <img
            src={preview}
            alt="Marker Preview"
            style={{
              maxWidth: "200px",
              maxHeight: "200px",
              border: "2px solid #000000",
              borderRadius: "4px",
            }}
          />
        </div>
      )}

      {/* no new image — show the existing one */}
      {!preview && oldMarkerImage && (
        <div>
          <img
            src={oldMarkerImage}
            alt="Old Marker"
            style={{
              maxWidth: "200px",
              maxHeight: "200px",
              border: "2px solid #ccc",
              borderRadius: "4px",
            }}
          />
        </div>
      )}

      {!preview && !oldMarkerImage && (
        <div style={{ color: "#999", fontSize: "14px", lineHeight: "1.6" }}>
          <p style={{ marginBottom: "6px" }}>No marker uploaded yet.</p>
          <p style={{ marginBottom: "4px", fontWeight: "600", color: "#666" }}>Requirements:</p>
          <ul style={{ margin: "0", paddingLeft: "18px" }}>
            <li>Each exhibit must have a <strong>unique</strong> marker — no two exhibits can share the same image.</li>
            <li>Use images that are <strong>rich in detail and texture</strong>. Avoid plain colors, simple shapes, or repetitive patterns.</li>
            <li>Avoid <strong>symmetrical</strong> images — Vuforia struggles with them.</li>
            <li>Recommended minimum size: <strong>320 × 320 px</strong>.</li>
            <li>After uploading, check the tracking rating on the exhibit detail page — aim for <strong>3 stars or above</strong>.</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default UploadMarker;
