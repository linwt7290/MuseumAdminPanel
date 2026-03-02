//upload-marker.jsx
// 单张Marker图片上传组件
import React, { useState } from "react";

const UploadMarker = (props) => {
  const { onChange, property, record } = props;

  const [preview, setPreview] = useState(null); // 新上传的图片预览

  // 编辑页面：获取旧的marker图片URL（字符串）
  const oldMarkerImage = record?.params?.markerImageUrl || null;

  const handleChange = (event) => {
    const file = event.target.files[0]; // ⭐ 只取第一个文件

    if (!file) return;

    // ⭐ 告诉 AdminJS 上传的文件（单个文件数组形式）
    if (onChange) {
      onChange(property.path, [file]); // AdminJS需要数组格式
    }

    // ⭐ 生成预览图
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

      {/* 上传按钮 */}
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

      {/* ⭐ 显示新上传的marker图片（优先级最高） */}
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

      {/* ⭐ 未上传新图片 → 显示旧marker图片 */}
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
        <p style={{ color: "#999", fontSize: "14px" }}>Please upload marker's image. </p>
      )}
    </div>
  );
};

export default UploadMarker;
