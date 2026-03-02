//upload-image.jsx
import React, { useState, useEffect, useRef } from "react";

// format bytes to a readable size string
const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const UploadImage = (props) => {
  const { onChange, property, record } = props;

  // holds all images — both existing and newly picked ones
  // each item: { file, previewUrl, isNew, fileSize }
  const [images, setImages] = useState([]);
  const [deletedImageUrls, setDeletedImageUrls] = useState([]);
  const [initialized, setInitialized] = useState(false);

  // store onChange in a ref so useEffect doesn't re-run when it changes
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // on mount, load existing images from record
  useEffect(() => {
    if (initialized) return;

    console.log("📸 Initializing upload-image, record:", record?.params);

    let existingImages = [];

    // option 1: images field is already a proper array
    if (Array.isArray(record?.params?.images) && record.params.images.length > 0) {
      existingImages = record.params.images.map((url) => ({
        file: null,
        previewUrl: url,
        isNew: false,
      }));
      console.log("📸 Loaded from images array:", existingImages);
    } else {
      // option 2: images stored as flattened keys like images.0, images.1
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

  // whenever images changes, sync data back to AdminJS
  useEffect(() => {
    if (!initialized) return;

    // build the data object to send to the backend
    const imagesData = images.map((img) => ({
      url: img.isNew ? "" : img.previewUrl,
      isNew: img.isNew,
    }));

    const jsonData = JSON.stringify(imagesData);
    console.log("📸 Syncing imagesData:", jsonData);

    if (onChangeRef.current) {
      // pass images metadata as a JSON string
      onChangeRef.current("imagesData", jsonData);

      // register each new file with its index so server gets uploadImages.0, uploadImages.1, etc.
      // index stays sequential even after deletions — no gaps
      const newImages = images.filter((img) => img.isNew);
      newImages.forEach((img, i) => {
        if (img.file) {
          onChangeRef.current(`${property.path}.${i}`, img.file);
        }
      });
    }
  }, [images, initialized]);

  // handle file input change
  const handleChange = (event) => {
    const files = Array.from(event.target.files);
    console.log("📸 Files selected:", files.length);

    if (files.length === 0) return;

    // create a preview for each file and add to state
    // don't register files here — let the useEffect handle it after reading is done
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

    // reset input so the same file can be picked again
    event.target.value = "";
  };

  // handle image deletion
  const handleDeleteImage = (index) => {
    const imageToDelete = images[index];

    if (!imageToDelete.isNew) {
      // existing image — track the URL so we can delete it from Cloudinary later
      const newDeletedUrls = [...deletedImageUrls, imageToDelete.previewUrl];
      setDeletedImageUrls(newDeletedUrls);
      if (onChangeRef.current) {
        onChangeRef.current("deletedImageUrls", newDeletedUrls.join("|||"));
      }
    }

    // remove from state
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // split into existing vs newly added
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

      {/* upload button */}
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

      {/* size limit warning */}
      <div style={{
        fontSize: "12px",
        color: "#f44336",
        marginBottom: "10px"
      }}>
        * Image size must not exceed 10MB
      </div>

      {/* existing images */}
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

      {/* preview of newly added images */}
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
                  {/* file size badge */}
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
