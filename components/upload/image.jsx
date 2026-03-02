//upload-image.jsx
import React, { useState, useEffect, useRef } from "react";

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const UploadImage = (props) => {
  const { onChange, property, record } = props;

  // images 状态：统一管理所有图片（新的和已有的）
  // 格式：[{ file, previewUrl, isNew, fileSize }]
  const [images, setImages] = useState([]);
  const [deletedImageUrls, setDeletedImageUrls] = useState([]);
  const [initialized, setInitialized] = useState(false);

  // 使用 ref 来存储 onChange，避免 useEffect 依赖问题
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // 初始化：加载已有图片数据
  useEffect(() => {
    if (initialized) return;

    console.log("📸 Initializing upload-image, record:", record?.params);

    let existingImages = [];

    // 方法1: 从 images 数组读取（字符串数组）
    if (Array.isArray(record?.params?.images) && record.params.images.length > 0) {
      existingImages = record.params.images.map((url) => ({
        file: null,
        previewUrl: url,
        isNew: false,
      }));
      console.log("📸 Loaded from images array:", existingImages);
    } else {
      // 方法2: 从扁平化的 images 数据重建
      let i = 0;
      while (record?.params?.[`images.${i}`]) {
        existingImages.push({
          file: null,
          previewUrl: record.params[`images.${i}`],
          isNew: false,
        });
        i++;
      }

      if (existingImages.length > 0) {
        console.log("📸 Loaded from flattened images:", existingImages);
      }
    }

    setImages(existingImages);
    setInitialized(true);
  }, [record, initialized]);

  // 当 images 状态改变时，同步 imagesData 和文件列表到 AdminJS
  useEffect(() => {
    if (!initialized) return;

    // 构建要传递给后端的数据
    const imagesData = images.map((img) => ({
      url: img.isNew ? "" : img.previewUrl,
      isNew: img.isNew,
    }));

    const jsonData = JSON.stringify(imagesData);
    console.log("📸 Syncing imagesData:", jsonData);

    if (onChangeRef.current) {
      // 传递 images 数据（JSON 字符串）
      onChangeRef.current("imagesData", jsonData);

      // 按顺序索引逐一注册新图片文件到 AdminJS
      // 这样服务端 payload 中会有 uploadImages.0, uploadImages.1 等独立键
      // 同时保证删除图片后索引始终连续，不会错位
      const newImages = images.filter((img) => img.isNew);
      newImages.forEach((img, i) => {
        if (img.file) {
          onChangeRef.current(`${property.path}.${i}`, img.file);
        }
      });
    }
  }, [images, initialized]);

  // 处理新图片上传
  const handleChange = (event) => {
    const files = Array.from(event.target.files);
    console.log("📸 Files selected:", files.length);

    if (files.length === 0) return;

    // 为每个文件创建预览并添加到 images 数组
    // 注意：不在此处调用 onChange 注册文件，改由下方 useEffect 在文件读取完成后按顺序索引注册
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        console.log("📸 File read complete:", file.name);
        setImages((prev) => {
          const newImages = [
            ...prev,
            {
              file,
              previewUrl: e.target.result,
              isNew: true,
              fileSize: file.size,
              fileName: file.name,
            },
          ];
          console.log("📸 Updated images state:", newImages.length, "images");
          return newImages;
        });
      };
      reader.readAsDataURL(file);
    });

    // 清空 input 以允许选择相同文件
    event.target.value = "";
  };

  // 处理删除图片
  const handleDeleteImage = (index) => {
    const imageToDelete = images[index];

    if (!imageToDelete.isNew) {
      // 已有图片：记录需要从 Cloudinary 删除的 URL
      const newDeletedUrls = [...deletedImageUrls, imageToDelete.previewUrl];
      setDeletedImageUrls(newDeletedUrls);
      if (onChangeRef.current) {
        onChangeRef.current("deletedImageUrls", newDeletedUrls.join("|||"));
      }
    }

    // 从 images 数组中移除
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // 计算已有图片和新图片
  const existingImages = images.filter((img) => !img.isNew);
  const newImages = images.filter((img) => img.isNew);

  return (
    <div style={{ marginBottom: "24px" }}>
      <label
        htmlFor="upload-image"
        style={{
          display: "block",
          fontSize: "16px",
          fontWeight: "600",
          marginBottom: "12px",
          color: "#333",
          borderLeft: "4px solid #3f51b5",
          paddingLeft: "12px",
        }}
      >
        {property.label || "Upload Images"}
      </label>

      {/* 上传按钮 */}
      <label
        htmlFor="upload-image"
        style={{
          padding: "6px 12px",
          backgroundColor: "#3f51b5",
          color: "white",
          borderRadius: "4px",
          cursor: "pointer",
          display: "inline-block",
          marginBottom: "10px",
        }}
      >
        Choose Files
      </label>

      <input
        id="upload-image"
        type="file"
        multiple
        accept="image/*"
        onChange={handleChange}
        style={{ display: "none" }}
      />

      {/* 文件大小限制提示 */}
      <div style={{
        fontSize: "12px",
        color: "#f44336",
        marginBottom: "10px"
      }}>
        * Image size must not exceed 10MB
      </div>

      {/* 显示已有图片 */}
      {existingImages.length > 0 && (
        <div style={{ marginBottom: "10px" }}>
          <div
            style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}
          >
            Current Images:
          </div>
          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              alignItems: "flex-start",
            }}
          >
            {existingImages.map((img, i) => {
              const globalIndex = images.findIndex((x) => x === img);
              return (
                <div
                  key={`old-${i}`}
                  style={{
                    position: "relative",
                    display: "inline-block",
                  }}
                >
                  <img
                    src={img.previewUrl}
                    alt={`Old ${i}`}
                    style={{
                      height: "120px",
                      width: "auto",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      display: "block",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(globalIndex)}
                    style={{
                      position: "absolute",
                      top: "5px",
                      right: "5px",
                      backgroundColor: "rgba(244, 67, 54, 0.9)",
                      color: "white",
                      border: "none",
                      borderRadius: "50%",
                      width: "24px",
                      height: "24px",
                      cursor: "pointer",
                      fontSize: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0",
                      lineHeight: "1",
                    }}
                    title="Delete this image"
                  >
                    x
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 显示新上传的图片预览 */}
      {newImages.length > 0 && (
        <div>
          <div
            style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}
          >
            New Images to Upload:
          </div>
          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              alignItems: "flex-start",
            }}
          >
            {newImages.map((img, i) => {
              const globalIndex = images.findIndex((x) => x === img);
              return (
                <div
                  key={`new-${i}`}
                  style={{
                    position: "relative",
                    display: "inline-block",
                  }}
                >
                  <img
                    src={img.previewUrl}
                    alt={`Preview ${i}`}
                    style={{
                      height: "120px",
                      width: "auto",
                      border: "2px solid #4caf50",
                      borderRadius: "4px",
                      display: "block",
                    }}
                  />
                  {/* 文件大小显示 */}
                  {img.fileSize && (
                    <div
                      style={{
                        position: "absolute",
                        top: "5px",
                        left: "5px",
                        backgroundColor: img.fileSize > 10 * 1024 * 1024
                          ? "rgba(244, 67, 54, 0.9)"
                          : "rgba(0, 0, 0, 0.6)",
                        color: "white",
                        padding: "2px 6px",
                        borderRadius: "4px",
                        fontSize: "10px",
                      }}
                    >
                      {formatFileSize(img.fileSize)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(globalIndex)}
                    style={{
                      position: "absolute",
                      top: "5px",
                      right: "5px",
                      backgroundColor: "rgba(244, 67, 54, 0.9)",
                      color: "white",
                      border: "none",
                      borderRadius: "50%",
                      width: "24px",
                      height: "24px",
                      cursor: "pointer",
                      fontSize: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0",
                      lineHeight: "1",
                    }}
                    title="Remove this image"
                  >
                    x
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default UploadImage;
