(function (React$1) {
  'use strict';

  function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

  var React__default = /*#__PURE__*/_interopDefault(React$1);

  //upload-image.jsx

  // format bytes to a readable size string
  const formatFileSize = bytes => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };
  const UploadImage = props => {
    const {
      onChange,
      property,
      record
    } = props;

    // holds all images — both existing and newly picked ones
    // each item: { file, previewUrl, isNew, fileSize }
    const [images, setImages] = React$1.useState([]);
    const [deletedImageUrls, setDeletedImageUrls] = React$1.useState([]);
    const [initialized, setInitialized] = React$1.useState(false);

    // store onChange in a ref so useEffect doesn't re-run when it changes
    const onChangeRef = React$1.useRef(onChange);
    onChangeRef.current = onChange;

    // on mount, load existing images from record
    React$1.useEffect(() => {
      if (initialized) return;
      console.log("📸 Initializing upload-image, record:", record?.params);
      let existingImages = [];

      // option 1: images field is already a proper array
      if (Array.isArray(record?.params?.images) && record.params.images.length > 0) {
        existingImages = record.params.images.map(url => ({
          file: null,
          previewUrl: url,
          isNew: false
        }));
        console.log("📸 Loaded from images array:", existingImages);
      } else {
        // option 2: images stored as flattened keys like images.0, images.1
        let i = 0;
        while (record?.params?.[`images.${i}`]) {
          existingImages.push({
            file: null,
            previewUrl: record.params[`images.${i}`],
            isNew: false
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
    React$1.useEffect(() => {
      if (!initialized) return;

      // build the data object to send to the backend
      const imagesData = images.map(img => ({
        url: img.isNew ? "" : img.previewUrl,
        isNew: img.isNew
      }));
      const jsonData = JSON.stringify(imagesData);
      console.log("📸 Syncing imagesData:", jsonData);
      if (onChangeRef.current) {
        // pass images metadata as a JSON string
        onChangeRef.current("imagesData", jsonData);

        // register each new file with its index so server gets uploadImages.0, uploadImages.1, etc.
        // index stays sequential even after deletions — no gaps
        const newImages = images.filter(img => img.isNew);
        newImages.forEach((img, i) => {
          if (img.file) {
            onChangeRef.current(`${property.path}.${i}`, img.file);
          }
        });
      }
    }, [images, initialized]);

    // handle file input change
    const handleChange = event => {
      const files = Array.from(event.target.files);
      console.log("📸 Files selected:", files.length);
      if (files.length === 0) return;

      // create a preview for each file and add to state
      // don't register files here — let the useEffect handle it after reading is done
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
          console.log("📸 File read complete:", file.name);
          setImages(prev => {
            const newImages = [...prev, {
              file,
              previewUrl: e.target.result,
              isNew: true,
              fileSize: file.size,
              fileName: file.name
            }];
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
    const handleDeleteImage = index => {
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
      setImages(prev => prev.filter((_, i) => i !== index));
    };

    // split into existing vs newly added
    const existingImages = images.filter(img => !img.isNew);
    const newImages = images.filter(img => img.isNew);
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        marginBottom: "24px"
      }
    }, /*#__PURE__*/React__default.default.createElement("label", {
      htmlFor: "upload-image",
      style: {
        display: "block",
        fontSize: "16px",
        fontWeight: "600",
        marginBottom: "12px",
        color: "#333",
        borderLeft: "4px solid #3f51b5",
        paddingLeft: "12px"
      }
    }, property.label || "Upload Images"), /*#__PURE__*/React__default.default.createElement("label", {
      htmlFor: "upload-image",
      style: {
        padding: "6px 12px",
        backgroundColor: "#3f51b5",
        color: "white",
        borderRadius: "4px",
        cursor: "pointer",
        display: "inline-block",
        marginBottom: "10px"
      }
    }, "Choose Files"), /*#__PURE__*/React__default.default.createElement("input", {
      id: "upload-image",
      type: "file",
      multiple: true,
      accept: "image/*",
      onChange: handleChange,
      style: {
        display: "none"
      }
    }), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: "12px",
        color: "#f44336",
        marginBottom: "10px"
      }
    }, "* Image size must not exceed 10MB"), existingImages.length > 0 && /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        marginBottom: "10px"
      }
    }, /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: "12px",
        color: "#666",
        marginBottom: "5px"
      }
    }, "Current Images:"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        alignItems: "flex-start"
      }
    }, existingImages.map((img, i) => {
      const globalIndex = images.findIndex(x => x === img);
      return /*#__PURE__*/React__default.default.createElement("div", {
        key: `old-${i}`,
        style: {
          position: "relative",
          display: "inline-block"
        }
      }, /*#__PURE__*/React__default.default.createElement("img", {
        src: img.previewUrl,
        alt: `Old ${i}`,
        style: {
          height: "120px",
          width: "auto",
          border: "1px solid #ddd",
          borderRadius: "4px",
          display: "block"
        }
      }), /*#__PURE__*/React__default.default.createElement("button", {
        type: "button",
        onClick: () => handleDeleteImage(globalIndex),
        style: {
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
          lineHeight: "1"
        },
        title: "Delete this image"
      }, "x"));
    }))), newImages.length > 0 && /*#__PURE__*/React__default.default.createElement("div", null, /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: "12px",
        color: "#666",
        marginBottom: "5px"
      }
    }, "New Images to Upload:"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        alignItems: "flex-start"
      }
    }, newImages.map((img, i) => {
      const globalIndex = images.findIndex(x => x === img);
      return /*#__PURE__*/React__default.default.createElement("div", {
        key: `new-${i}`,
        style: {
          position: "relative",
          display: "inline-block"
        }
      }, /*#__PURE__*/React__default.default.createElement("img", {
        src: img.previewUrl,
        alt: `Preview ${i}`,
        style: {
          height: "120px",
          width: "auto",
          border: "2px solid #4caf50",
          borderRadius: "4px",
          display: "block"
        }
      }), img.fileSize && /*#__PURE__*/React__default.default.createElement("div", {
        style: {
          position: "absolute",
          top: "5px",
          left: "5px",
          backgroundColor: img.fileSize > 10 * 1024 * 1024 ? "rgba(244, 67, 54, 0.9)" : "rgba(0, 0, 0, 0.6)",
          color: "white",
          padding: "2px 6px",
          borderRadius: "4px",
          fontSize: "10px"
        }
      }, formatFileSize(img.fileSize)), /*#__PURE__*/React__default.default.createElement("button", {
        type: "button",
        onClick: () => handleDeleteImage(globalIndex),
        style: {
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
          lineHeight: "1"
        },
        title: "Remove this image"
      }, "x"));
    }))));
  };

  //upload-marker.jsx
  // single marker image upload
  const UploadMarker = props => {
    const {
      onChange,
      property,
      record
    } = props;
    const [preview, setPreview] = React$1.useState(null); // newly selected image preview

    // get the existing marker URL for the edit page
    const oldMarkerImage = record?.params?.markerImageUrl || null;
    const handleChange = event => {
      const file = event.target.files[0]; // only take the first file

      if (!file) return;

      // tell AdminJS about the file — needs to be in array format
      if (onChange) {
        onChange(property.path, [file]);
      }

      // generate preview
      const reader = new FileReader();
      reader.onload = e => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    };
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        marginBottom: "24px"
      }
    }, /*#__PURE__*/React__default.default.createElement("label", {
      htmlFor: "upload-marker",
      style: {
        display: "block",
        fontSize: "16px",
        fontWeight: "600",
        marginBottom: "12px",
        color: "#333",
        borderLeft: "4px solid #f44336",
        paddingLeft: "12px"
      }
    }, property.label || "Upload Marker Image"), /*#__PURE__*/React__default.default.createElement("label", {
      htmlFor: "upload-marker",
      style: {
        padding: "6px 12px",
        backgroundColor: "#f44336",
        color: "white",
        borderRadius: "4px",
        cursor: "pointer",
        display: "inline-block",
        marginBottom: "10px"
      }
    }, "Choose Marker Image"), /*#__PURE__*/React__default.default.createElement("input", {
      id: "upload-marker",
      type: "file",
      accept: "image/*",
      onChange: handleChange,
      style: {
        display: "none"
      }
    }), preview && /*#__PURE__*/React__default.default.createElement("div", null, /*#__PURE__*/React__default.default.createElement("img", {
      src: preview,
      alt: "Marker Preview",
      style: {
        maxWidth: "200px",
        maxHeight: "200px",
        border: "2px solid #000000",
        borderRadius: "4px"
      }
    })), !preview && oldMarkerImage && /*#__PURE__*/React__default.default.createElement("div", null, /*#__PURE__*/React__default.default.createElement("img", {
      src: oldMarkerImage,
      alt: "Old Marker",
      style: {
        maxWidth: "200px",
        maxHeight: "200px",
        border: "2px solid #ccc",
        borderRadius: "4px"
      }
    })), !preview && !oldMarkerImage && /*#__PURE__*/React__default.default.createElement("p", {
      style: {
        color: "#999",
        fontSize: "14px"
      }
    }, "Please upload marker's image. "));
  };

  function _extends() {
    return _extends = Object.assign ? Object.assign.bind() : function (n) {
      for (var e = 1; e < arguments.length; e++) {
        var t = arguments[e];
        for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
      }
      return n;
    }, _extends.apply(null, arguments);
  }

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
  const titleStyle = color => ({
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '12px',
    color: '#333',
    borderLeft: `4px solid ${color}`,
    paddingLeft: '12px'
  });

  // grid mode — shows all images side by side
  const GridMode = ({
    urls
  }) => /*#__PURE__*/React__default.default.createElement("div", {
    style: {
      display: 'flex',
      gap: '16px',
      flexWrap: 'wrap',
      alignItems: 'flex-start'
    }
  }, urls.map((url, i) => /*#__PURE__*/React__default.default.createElement("img", {
    key: i,
    src: url,
    alt: `Image ${i + 1}`,
    style: {
      height: '200px',
      width: 'auto',
      borderRadius: '8px',
      border: '1px solid #ddd',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      transition: 'transform 0.2s, box-shadow 0.2s',
      cursor: 'pointer'
    },
    onMouseEnter: e => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    },
    onMouseLeave: e => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    }
  })));

  // carousel mode — one image at a time with prev/next buttons
  const CarouselMode = ({
    urls
  }) => {
    const [index, setIndex] = React$1.useState(0);
    const btnStyle = disabled => ({
      padding: '10px 15px',
      backgroundColor: '#e0e0e0',
      border: 'none',
      borderRadius: '4px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      fontSize: '20px',
      fontWeight: 'bold',
      minWidth: '44px',
      opacity: disabled ? 0.3 : 1
    });
    return /*#__PURE__*/React__default.default.createElement(React__default.default.Fragment, null, /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#666',
        marginBottom: '12px'
      }
    }, index + 1, " / ", urls.length), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px'
      }
    }, /*#__PURE__*/React__default.default.createElement("button", {
      type: "button",
      style: btnStyle(index === 0),
      onClick: () => setIndex(i => i - 1),
      disabled: index === 0
    }, "<"), /*#__PURE__*/React__default.default.createElement("img", {
      src: urls[index],
      alt: `Image ${index + 1}`,
      style: {
        maxWidth: '600px',
        maxHeight: '450px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }
    }), /*#__PURE__*/React__default.default.createElement("button", {
      type: "button",
      style: btnStyle(index === urls.length - 1),
      onClick: () => setIndex(i => i + 1),
      disabled: index === urls.length - 1
    }, ">")));
  };

  // single mode — fixed size box, one image only
  const SingleMode = ({
    url,
    size = 200
  }) => /*#__PURE__*/React__default.default.createElement("div", {
    style: {
      width: size,
      height: size,
      borderRadius: '8px',
      border: '2px solid #000',
      overflow: 'hidden',
      backgroundColor: '#fafafa',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React__default.default.createElement("img", {
    src: url,
    alt: "Image",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'contain'
    }
  }));

  // the main component — picks which mode to use
  const ShowImageBase = ({
    record,
    fieldName,
    title,
    color = '#3f51b5',
    mode = 'grid',
    size,
    emptyText = 'No images available'
  }) => {
    const isSingle = mode === 'single';
    const urls = isSingle ? [record?.params?.[fieldName]].filter(Boolean) : extractArray(record?.params, fieldName);
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        marginBottom: '24px'
      }
    }, /*#__PURE__*/React__default.default.createElement("h3", {
      style: titleStyle(color)
    }, title), urls.length === 0 ? /*#__PURE__*/React__default.default.createElement("p", {
      style: {
        color: '#999'
      }
    }, emptyText) : mode === 'grid' ? /*#__PURE__*/React__default.default.createElement(GridMode, {
      urls: urls
    }) : mode === 'carousel' ? /*#__PURE__*/React__default.default.createElement(CarouselMode, {
      urls: urls
    }) : /*#__PURE__*/React__default.default.createElement(SingleMode, {
      url: urls[0],
      size: size
    }));
  };
  const ShowImages = props => /*#__PURE__*/React__default.default.createElement(ShowImageBase, _extends({}, props, {
    fieldName: "images",
    title: "Images",
    color: "#3f51b5",
    mode: "carousel"
  }));

  // marker.jsx
  // show marker image + check its Vuforia tracking rating
  const ShowMarker = ({
    record
  }) => {
    const [rating, setRating] = React$1.useState(null);
    const [status, setStatus] = React$1.useState(null);
    const [loading, setLoading] = React$1.useState(false);
    const [error, setError] = React$1.useState(null);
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
    const renderStars = rating => {
      if (rating === null || rating === undefined) return null;
      const stars = [];
      for (let i = 0; i < 5; i++) {
        stars.push(/*#__PURE__*/React.createElement("span", {
          key: i,
          style: {
            color: i < rating ? '#ffc107' : '#e0e0e0',
            fontSize: '20px'
          }
        }, "\u2605"));
      }
      return stars;
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: '24px'
      }
    }, /*#__PURE__*/React.createElement("h3", {
      style: {
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '12px',
        color: '#333',
        borderLeft: '4px solid #f44336',
        paddingLeft: '12px'
      }
    }, "Marker"), markerImageUrl ? /*#__PURE__*/React.createElement("div", {
      style: {
        width: 200,
        height: 200,
        borderRadius: '8px',
        border: '2px solid #000',
        overflow: 'hidden',
        backgroundColor: '#fafafa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px'
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: markerImageUrl,
      alt: "Marker",
      style: {
        width: '100%',
        height: '100%',
        objectFit: 'contain'
      }
    })) : /*#__PURE__*/React.createElement("p", {
      style: {
        color: '#999',
        marginBottom: '16px'
      }
    }, "No marker image available"), targetId && /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '12px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        maxWidth: '300px'
      }
    }, rating !== null && status !== 'processing' && /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: '12px'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: '600',
        color: '#333'
      }
    }, "Rating:"), renderStars(rating), /*#__PURE__*/React.createElement("span", {
      style: {
        color: '#666'
      }
    }, "(", rating, "/5)"))), status && status !== 'success' && /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: '12px',
        padding: '8px',
        backgroundColor: status === 'processing' ? '#fff3e0' : '#ffebee',
        borderRadius: '4px',
        color: status === 'processing' ? '#e65100' : '#c62828',
        fontSize: '14px'
      }
    }, status === 'processing' ? '⏳ Marker is still processing...' : `Status: ${status}`), error && /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: '12px',
        padding: '8px',
        backgroundColor: '#ffebee',
        borderRadius: '4px',
        color: '#c62828',
        fontSize: '14px'
      }
    }, error), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: handleCheckRating,
      disabled: loading,
      style: {
        padding: '8px 16px',
        backgroundColor: loading ? '#bdbdbd' : '#f44336',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: loading ? 'not-allowed' : 'pointer',
        fontSize: '14px',
        fontWeight: '500',
        transition: 'background-color 0.2s'
      },
      onMouseEnter: e => {
        if (!loading) e.currentTarget.style.backgroundColor = '#d32f2f';
      },
      onMouseLeave: e => {
        if (!loading) e.currentTarget.style.backgroundColor = '#f44336';
      }
    }, loading ? 'Checking...' : rating !== null ? 'Refresh Rating' : 'Check Rating')));
  };

  // color theme
  const COLORS$1 = {
    green: '#4caf50',
    orange: '#ff9800',
    purple: '#9c27b0',
    blue: '#2196f3'
  };

  // two layout styles for the content area
  const VARIANTS = {
    inline: {
      fontSize: '14px',
      color: '#555',
      padding: '8px 12px',
      backgroundColor: '#f5f5f5',
      borderRadius: '4px',
      display: 'inline-block'
    },
    block: {
      fontSize: '14px',
      color: '#555',
      lineHeight: '1.6',
      padding: '12px',
      backgroundColor: '#fafafa',
      borderRadius: '4px',
      border: '1px solid #e0e0e0',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'break-word'
    }
  };

  // format date to a readable string
  const formatDate = dateString => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  // the main component
  const ShowField = ({
    record,
    fieldName,
    title,
    color = 'green',
    variant = 'inline',
    formatter,
    emptyText = 'N/A'
  }) => {
    const value = record?.params?.[fieldName];
    const themeColor = COLORS$1[color] || color;
    const contentStyle = VARIANTS[variant] || VARIANTS.inline;
    const displayValue = formatter ? formatter(value) : value;
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        marginBottom: '24px'
      }
    }, /*#__PURE__*/React__default.default.createElement("h3", {
      style: {
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '12px',
        color: '#333',
        borderLeft: `4px solid ${themeColor}`,
        paddingLeft: '12px'
      }
    }, title), /*#__PURE__*/React__default.default.createElement("div", {
      style: contentStyle
    }, displayValue || /*#__PURE__*/React__default.default.createElement("span", {
      style: {
        color: '#999'
      }
    }, emptyText)));
  };

  // preset components with fixed settings
  const ShowTitle = props => /*#__PURE__*/React__default.default.createElement(ShowField, _extends({}, props, {
    fieldName: "title",
    title: "Title",
    color: "green",
    variant: "inline"
  }));
  const ShowIntroduction = props => /*#__PURE__*/React__default.default.createElement(ShowField, _extends({}, props, {
    fieldName: "introduction",
    title: "Introduction",
    color: "orange",
    variant: "block",
    emptyText: "No introduction available"
  }));
  const ShowUpdatedAt = props => /*#__PURE__*/React__default.default.createElement(ShowField, _extends({}, props, {
    fieldName: "updatedAt",
    title: "Last Updated",
    color: "blue",
    variant: "inline",
    formatter: formatDate
  }));

  // color theme
  const COLORS = {
    green: '#4caf50',
    orange: '#ff9800',
    purple: '#9c27b0',
    blue: '#2196f3'
  };
  const FOCUS_SHADOWS = {
    '#4caf50': 'rgba(76, 175, 80, 0.1)',
    '#ff9800': 'rgba(255, 152, 0, 0.1)',
    '#9c27b0': 'rgba(156, 39, 176, 0.1)',
    '#2196f3': 'rgba(33, 150, 243, 0.1)'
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
    required = false
  }) => {
    const value = record?.params?.[fieldName] || '';
    const themeColor = COLORS[color] || color;
    const focusShadow = FOCUS_SHADOWS[themeColor] || 'rgba(0, 0, 0, 0.1)';
    const handleChange = e => onChange(property.path, e.target.value);
    const handleFocus = e => {
      e.target.style.borderColor = themeColor;
      e.target.style.boxShadow = `0 0 0 3px ${focusShadow}`;
    };
    const handleBlur = e => {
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
      fontFamily: 'inherit'
    };
    const inputId = fieldName || property?.path;
    const InputComponent = fieldType === 'textarea' ? 'textarea' : 'input';
    const extraProps = fieldType === 'textarea' ? {
      rows,
      style: {
        ...baseStyle,
        resize: 'vertical',
        lineHeight: '1.6'
      }
    } : {
      type: 'text',
      style: baseStyle
    };
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        marginBottom: '24px'
      }
    }, /*#__PURE__*/React__default.default.createElement("label", {
      htmlFor: inputId,
      style: {
        display: 'block',
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '12px',
        color: '#333',
        borderLeft: `4px solid ${themeColor}`,
        paddingLeft: '12px'
      }
    }, title), /*#__PURE__*/React__default.default.createElement(InputComponent, _extends({
      id: inputId,
      value: value,
      onChange: handleChange,
      placeholder: placeholder,
      required: required,
      onFocus: handleFocus,
      onBlur: handleBlur
    }, extraProps)));
  };

  // preset components
  const EditTitle = props => /*#__PURE__*/React__default.default.createElement(EditField, _extends({}, props, {
    fieldName: "title",
    title: "Title",
    color: "green",
    placeholder: "Enter title...",
    required: true
  }));
  const EditIntroduction = props => /*#__PURE__*/React__default.default.createElement(EditField, _extends({}, props, {
    fieldName: "introduction",
    title: "Introduction",
    color: "orange",
    fieldType: "textarea",
    placeholder: "Enter introduction...",
    rows: 6
  }));

  AdminJS.UserComponents = {};
  AdminJS.UserComponents.UploadImage = UploadImage;
  AdminJS.UserComponents.UploadMarker = UploadMarker;
  AdminJS.UserComponents.ShowImages = ShowImages;
  AdminJS.UserComponents.ShowMarker = ShowMarker;
  AdminJS.UserComponents.ShowTitle = ShowTitle;
  AdminJS.UserComponents.ShowIntroduction = ShowIntroduction;
  AdminJS.UserComponents.ShowUpdatedAt = ShowUpdatedAt;
  AdminJS.UserComponents.EditTitle = EditTitle;
  AdminJS.UserComponents.EditIntroduction = EditIntroduction;

})(React);
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9jb21wb25lbnRzL3VwbG9hZC9pbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3VwbG9hZC9tYXJrZXIuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL1Nob3dJbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3Nob3cvbWFya2VyLmpzeCIsIi4uL2NvbXBvbmVudHMvY29yZS9TaG93RmllbGQuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL0VkaXRGaWVsZC5qc3giLCJlbnRyeS5qcyJdLCJzb3VyY2VzQ29udGVudCI6WyIvL3VwbG9hZC1pbWFnZS5qc3hcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlLCB1c2VFZmZlY3QsIHVzZVJlZiB9IGZyb20gXCJyZWFjdFwiO1xyXG5cclxuLy8gZm9ybWF0IGJ5dGVzIHRvIGEgcmVhZGFibGUgc2l6ZSBzdHJpbmdcclxuY29uc3QgZm9ybWF0RmlsZVNpemUgPSAoYnl0ZXMpID0+IHtcclxuICBpZiAoIWJ5dGVzKSByZXR1cm4gJyc7XHJcbiAgaWYgKGJ5dGVzIDwgMTAyNCkgcmV0dXJuIGJ5dGVzICsgJyBCJztcclxuICBpZiAoYnl0ZXMgPCAxMDI0ICogMTAyNCkgcmV0dXJuIChieXRlcyAvIDEwMjQpLnRvRml4ZWQoMSkgKyAnIEtCJztcclxuICByZXR1cm4gKGJ5dGVzIC8gKDEwMjQgKiAxMDI0KSkudG9GaXhlZCgxKSArICcgTUInO1xyXG59O1xyXG5cclxuY29uc3QgVXBsb2FkSW1hZ2UgPSAocHJvcHMpID0+IHtcclxuICBjb25zdCB7IG9uQ2hhbmdlLCBwcm9wZXJ0eSwgcmVjb3JkIH0gPSBwcm9wcztcclxuXHJcbiAgLy8gaG9sZHMgYWxsIGltYWdlcyDigJQgYm90aCBleGlzdGluZyBhbmQgbmV3bHkgcGlja2VkIG9uZXNcclxuICAvLyBlYWNoIGl0ZW06IHsgZmlsZSwgcHJldmlld1VybCwgaXNOZXcsIGZpbGVTaXplIH1cclxuICBjb25zdCBbaW1hZ2VzLCBzZXRJbWFnZXNdID0gdXNlU3RhdGUoW10pO1xyXG4gIGNvbnN0IFtkZWxldGVkSW1hZ2VVcmxzLCBzZXREZWxldGVkSW1hZ2VVcmxzXSA9IHVzZVN0YXRlKFtdKTtcclxuICBjb25zdCBbaW5pdGlhbGl6ZWQsIHNldEluaXRpYWxpemVkXSA9IHVzZVN0YXRlKGZhbHNlKTtcclxuXHJcbiAgLy8gc3RvcmUgb25DaGFuZ2UgaW4gYSByZWYgc28gdXNlRWZmZWN0IGRvZXNuJ3QgcmUtcnVuIHdoZW4gaXQgY2hhbmdlc1xyXG4gIGNvbnN0IG9uQ2hhbmdlUmVmID0gdXNlUmVmKG9uQ2hhbmdlKTtcclxuICBvbkNoYW5nZVJlZi5jdXJyZW50ID0gb25DaGFuZ2U7XHJcblxyXG4gIC8vIG9uIG1vdW50LCBsb2FkIGV4aXN0aW5nIGltYWdlcyBmcm9tIHJlY29yZFxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBpZiAoaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICBjb25zb2xlLmxvZyhcIvCfk7ggSW5pdGlhbGl6aW5nIHVwbG9hZC1pbWFnZSwgcmVjb3JkOlwiLCByZWNvcmQ/LnBhcmFtcyk7XHJcblxyXG4gICAgbGV0IGV4aXN0aW5nSW1hZ2VzID0gW107XHJcblxyXG4gICAgLy8gb3B0aW9uIDE6IGltYWdlcyBmaWVsZCBpcyBhbHJlYWR5IGEgcHJvcGVyIGFycmF5XHJcbiAgICBpZiAoQXJyYXkuaXNBcnJheShyZWNvcmQ/LnBhcmFtcz8uaW1hZ2VzKSAmJiByZWNvcmQucGFyYW1zLmltYWdlcy5sZW5ndGggPiAwKSB7XHJcbiAgICAgIGV4aXN0aW5nSW1hZ2VzID0gcmVjb3JkLnBhcmFtcy5pbWFnZXMubWFwKCh1cmwpID0+ICh7XHJcbiAgICAgICAgZmlsZTogbnVsbCxcclxuICAgICAgICBwcmV2aWV3VXJsOiB1cmwsXHJcbiAgICAgICAgaXNOZXc6IGZhbHNlLFxyXG4gICAgICB9KSk7XHJcbiAgICAgIGNvbnNvbGUubG9nKFwi8J+TuCBMb2FkZWQgZnJvbSBpbWFnZXMgYXJyYXk6XCIsIGV4aXN0aW5nSW1hZ2VzKTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgIC8vIG9wdGlvbiAyOiBpbWFnZXMgc3RvcmVkIGFzIGZsYXR0ZW5lZCBrZXlzIGxpa2UgaW1hZ2VzLjAsIGltYWdlcy4xXHJcbiAgICAgIGxldCBpID0gMDtcclxuICAgICAgd2hpbGUgKHJlY29yZD8ucGFyYW1zPy5bYGltYWdlcy4ke2l9YF0pIHtcclxuICAgICAgICBleGlzdGluZ0ltYWdlcy5wdXNoKHtcclxuICAgICAgICAgIGZpbGU6IG51bGwsXHJcbiAgICAgICAgICBwcmV2aWV3VXJsOiByZWNvcmQucGFyYW1zW2BpbWFnZXMuJHtpfWBdLFxyXG4gICAgICAgICAgaXNOZXc6IGZhbHNlLFxyXG4gICAgICAgIH0pO1xyXG4gICAgICAgIGkrKztcclxuICAgICAgfVxyXG5cclxuICAgICAgaWYgKGV4aXN0aW5nSW1hZ2VzLmxlbmd0aCA+IDApIHtcclxuICAgICAgICBjb25zb2xlLmxvZyhcIvCfk7ggTG9hZGVkIGZyb20gZmxhdHRlbmVkIGltYWdlczpcIiwgZXhpc3RpbmdJbWFnZXMpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgc2V0SW1hZ2VzKGV4aXN0aW5nSW1hZ2VzKTtcclxuICAgIHNldEluaXRpYWxpemVkKHRydWUpO1xyXG4gIH0sIFtyZWNvcmQsIGluaXRpYWxpemVkXSk7XHJcblxyXG4gIC8vIHdoZW5ldmVyIGltYWdlcyBjaGFuZ2VzLCBzeW5jIGRhdGEgYmFjayB0byBBZG1pbkpTXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGlmICghaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICAvLyBidWlsZCB0aGUgZGF0YSBvYmplY3QgdG8gc2VuZCB0byB0aGUgYmFja2VuZFxyXG4gICAgY29uc3QgaW1hZ2VzRGF0YSA9IGltYWdlcy5tYXAoKGltZykgPT4gKHtcclxuICAgICAgdXJsOiBpbWcuaXNOZXcgPyBcIlwiIDogaW1nLnByZXZpZXdVcmwsXHJcbiAgICAgIGlzTmV3OiBpbWcuaXNOZXcsXHJcbiAgICB9KSk7XHJcblxyXG4gICAgY29uc3QganNvbkRhdGEgPSBKU09OLnN0cmluZ2lmeShpbWFnZXNEYXRhKTtcclxuICAgIGNvbnNvbGUubG9nKFwi8J+TuCBTeW5jaW5nIGltYWdlc0RhdGE6XCIsIGpzb25EYXRhKTtcclxuXHJcbiAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAvLyBwYXNzIGltYWdlcyBtZXRhZGF0YSBhcyBhIEpTT04gc3RyaW5nXHJcbiAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJpbWFnZXNEYXRhXCIsIGpzb25EYXRhKTtcclxuXHJcbiAgICAgIC8vIHJlZ2lzdGVyIGVhY2ggbmV3IGZpbGUgd2l0aCBpdHMgaW5kZXggc28gc2VydmVyIGdldHMgdXBsb2FkSW1hZ2VzLjAsIHVwbG9hZEltYWdlcy4xLCBldGMuXHJcbiAgICAgIC8vIGluZGV4IHN0YXlzIHNlcXVlbnRpYWwgZXZlbiBhZnRlciBkZWxldGlvbnMg4oCUIG5vIGdhcHNcclxuICAgICAgY29uc3QgbmV3SW1hZ2VzID0gaW1hZ2VzLmZpbHRlcigoaW1nKSA9PiBpbWcuaXNOZXcpO1xyXG4gICAgICBuZXdJbWFnZXMuZm9yRWFjaCgoaW1nLCBpKSA9PiB7XHJcbiAgICAgICAgaWYgKGltZy5maWxlKSB7XHJcbiAgICAgICAgICBvbkNoYW5nZVJlZi5jdXJyZW50KGAke3Byb3BlcnR5LnBhdGh9LiR7aX1gLCBpbWcuZmlsZSk7XHJcbiAgICAgICAgfVxyXG4gICAgICB9KTtcclxuICAgIH1cclxuICB9LCBbaW1hZ2VzLCBpbml0aWFsaXplZF0pO1xyXG5cclxuICAvLyBoYW5kbGUgZmlsZSBpbnB1dCBjaGFuZ2VcclxuICBjb25zdCBoYW5kbGVDaGFuZ2UgPSAoZXZlbnQpID0+IHtcclxuICAgIGNvbnN0IGZpbGVzID0gQXJyYXkuZnJvbShldmVudC50YXJnZXQuZmlsZXMpO1xyXG4gICAgY29uc29sZS5sb2coXCLwn5O4IEZpbGVzIHNlbGVjdGVkOlwiLCBmaWxlcy5sZW5ndGgpO1xyXG5cclxuICAgIGlmIChmaWxlcy5sZW5ndGggPT09IDApIHJldHVybjtcclxuXHJcbiAgICAvLyBjcmVhdGUgYSBwcmV2aWV3IGZvciBlYWNoIGZpbGUgYW5kIGFkZCB0byBzdGF0ZVxyXG4gICAgLy8gZG9uJ3QgcmVnaXN0ZXIgZmlsZXMgaGVyZSDigJQgbGV0IHRoZSB1c2VFZmZlY3QgaGFuZGxlIGl0IGFmdGVyIHJlYWRpbmcgaXMgZG9uZVxyXG4gICAgZmlsZXMuZm9yRWFjaCgoZmlsZSkgPT4ge1xyXG4gICAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xyXG4gICAgICByZWFkZXIub25sb2FkID0gKGUpID0+IHtcclxuICAgICAgICBjb25zb2xlLmxvZyhcIvCfk7ggRmlsZSByZWFkIGNvbXBsZXRlOlwiLCBmaWxlLm5hbWUpO1xyXG4gICAgICAgIHNldEltYWdlcygocHJldikgPT4ge1xyXG4gICAgICAgICAgY29uc3QgbmV3SW1hZ2VzID0gW1xyXG4gICAgICAgICAgICAuLi5wcmV2LFxyXG4gICAgICAgICAgICB7XHJcbiAgICAgICAgICAgICAgZmlsZSxcclxuICAgICAgICAgICAgICBwcmV2aWV3VXJsOiBlLnRhcmdldC5yZXN1bHQsXHJcbiAgICAgICAgICAgICAgaXNOZXc6IHRydWUsXHJcbiAgICAgICAgICAgICAgZmlsZVNpemU6IGZpbGUuc2l6ZSxcclxuICAgICAgICAgICAgICBmaWxlTmFtZTogZmlsZS5uYW1lLFxyXG4gICAgICAgICAgICB9LFxyXG4gICAgICAgICAgXTtcclxuICAgICAgICAgIGNvbnNvbGUubG9nKFwi8J+TuCBVcGRhdGVkIGltYWdlcyBzdGF0ZTpcIiwgbmV3SW1hZ2VzLmxlbmd0aCwgXCJpbWFnZXNcIik7XHJcbiAgICAgICAgICByZXR1cm4gbmV3SW1hZ2VzO1xyXG4gICAgICAgIH0pO1xyXG4gICAgICB9O1xyXG4gICAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICAgIH0pO1xyXG5cclxuICAgIC8vIHJlc2V0IGlucHV0IHNvIHRoZSBzYW1lIGZpbGUgY2FuIGJlIHBpY2tlZCBhZ2FpblxyXG4gICAgZXZlbnQudGFyZ2V0LnZhbHVlID0gXCJcIjtcclxuICB9O1xyXG5cclxuICAvLyBoYW5kbGUgaW1hZ2UgZGVsZXRpb25cclxuICBjb25zdCBoYW5kbGVEZWxldGVJbWFnZSA9IChpbmRleCkgPT4ge1xyXG4gICAgY29uc3QgaW1hZ2VUb0RlbGV0ZSA9IGltYWdlc1tpbmRleF07XHJcblxyXG4gICAgaWYgKCFpbWFnZVRvRGVsZXRlLmlzTmV3KSB7XHJcbiAgICAgIC8vIGV4aXN0aW5nIGltYWdlIOKAlCB0cmFjayB0aGUgVVJMIHNvIHdlIGNhbiBkZWxldGUgaXQgZnJvbSBDbG91ZGluYXJ5IGxhdGVyXHJcbiAgICAgIGNvbnN0IG5ld0RlbGV0ZWRVcmxzID0gWy4uLmRlbGV0ZWRJbWFnZVVybHMsIGltYWdlVG9EZWxldGUucHJldmlld1VybF07XHJcbiAgICAgIHNldERlbGV0ZWRJbWFnZVVybHMobmV3RGVsZXRlZFVybHMpO1xyXG4gICAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJkZWxldGVkSW1hZ2VVcmxzXCIsIG5ld0RlbGV0ZWRVcmxzLmpvaW4oXCJ8fHxcIikpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8gcmVtb3ZlIGZyb20gc3RhdGVcclxuICAgIHNldEltYWdlcygocHJldikgPT4gcHJldi5maWx0ZXIoKF8sIGkpID0+IGkgIT09IGluZGV4KSk7XHJcbiAgfTtcclxuXHJcbiAgLy8gc3BsaXQgaW50byBleGlzdGluZyB2cyBuZXdseSBhZGRlZFxyXG4gIGNvbnN0IGV4aXN0aW5nSW1hZ2VzID0gaW1hZ2VzLmZpbHRlcigoaW1nKSA9PiAhaW1nLmlzTmV3KTtcclxuICBjb25zdCBuZXdJbWFnZXMgPSBpbWFnZXMuZmlsdGVyKChpbWcpID0+IGltZy5pc05ldyk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogXCIyNHB4XCIgfX0+XHJcbiAgICAgIDxsYWJlbFxyXG4gICAgICAgIGh0bWxGb3I9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiBcIjYwMFwiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEycHhcIixcclxuICAgICAgICAgIGNvbG9yOiBcIiMzMzNcIixcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IFwiNHB4IHNvbGlkICMzZjUxYjVcIixcclxuICAgICAgICAgIHBhZGRpbmdMZWZ0OiBcIjEycHhcIixcclxuICAgICAgICB9fVxyXG4gICAgICA+XHJcbiAgICAgICAge3Byb3BlcnR5LmxhYmVsIHx8IFwiVXBsb2FkIEltYWdlc1wifVxyXG4gICAgICA8L2xhYmVsPlxyXG5cclxuICAgICAgey8qIHVwbG9hZCBidXR0b24gKi99XHJcbiAgICAgIDxsYWJlbFxyXG4gICAgICAgIGh0bWxGb3I9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBwYWRkaW5nOiBcIjZweCAxMnB4XCIsXHJcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IFwiIzNmNTFiNVwiLFxyXG4gICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgIGJvcmRlclJhZGl1czogXCI0cHhcIixcclxuICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEwcHhcIixcclxuICAgICAgICB9fVxyXG4gICAgICA+XHJcbiAgICAgICAgQ2hvb3NlIEZpbGVzXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1pbWFnZVwiXHJcbiAgICAgICAgdHlwZT1cImZpbGVcIlxyXG4gICAgICAgIG11bHRpcGxlXHJcbiAgICAgICAgYWNjZXB0PVwiaW1hZ2UvKlwiXHJcbiAgICAgICAgb25DaGFuZ2U9e2hhbmRsZUNoYW5nZX1cclxuICAgICAgICBzdHlsZT17eyBkaXNwbGF5OiBcIm5vbmVcIiB9fVxyXG4gICAgICAvPlxyXG5cclxuICAgICAgey8qIHNpemUgbGltaXQgd2FybmluZyAqL31cclxuICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgIGZvbnRTaXplOiBcIjEycHhcIixcclxuICAgICAgICBjb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEwcHhcIlxyXG4gICAgICB9fT5cclxuICAgICAgICAqIEltYWdlIHNpemUgbXVzdCBub3QgZXhjZWVkIDEwTUJcclxuICAgICAgPC9kaXY+XHJcblxyXG4gICAgICB7LyogZXhpc3RpbmcgaW1hZ2VzICovfVxyXG4gICAgICB7ZXhpc3RpbmdJbWFnZXMubGVuZ3RoID4gMCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiMTBweFwiIH19PlxyXG4gICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICBzdHlsZT17eyBmb250U2l6ZTogXCIxMnB4XCIsIGNvbG9yOiBcIiM2NjZcIiwgbWFyZ2luQm90dG9tOiBcIjVweFwiIH19XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIEN1cnJlbnQgSW1hZ2VzOlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgZGlzcGxheTogXCJmbGV4XCIsXHJcbiAgICAgICAgICAgICAgZ2FwOiBcIjEwcHhcIixcclxuICAgICAgICAgICAgICBmbGV4V3JhcDogXCJ3cmFwXCIsXHJcbiAgICAgICAgICAgICAgYWxpZ25JdGVtczogXCJmbGV4LXN0YXJ0XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIHtleGlzdGluZ0ltYWdlcy5tYXAoKGltZywgaSkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGdsb2JhbEluZGV4ID0gaW1hZ2VzLmZpbmRJbmRleCgoeCkgPT4geCA9PT0gaW1nKTtcclxuICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICBrZXk9e2BvbGQtJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwicmVsYXRpdmVcIixcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgICAgICAgICAgc3JjPXtpbWcucHJldmlld1VybH1cclxuICAgICAgICAgICAgICAgICAgICBhbHQ9e2BPbGQgJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICAgIGhlaWdodDogXCIxMjBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiYXV0b1wiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyOiBcIjFweCBzb2xpZCAjZGRkXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZURlbGV0ZUltYWdlKGdsb2JhbEluZGV4KX1cclxuICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHJpZ2h0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6IFwibm9uZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjUwJVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgaGVpZ2h0OiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBqdXN0aWZ5Q29udGVudDogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6IFwiMFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgbGluZUhlaWdodDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIkRlbGV0ZSB0aGlzIGltYWdlXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHhcclxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICApO1xyXG4gICAgICAgICAgICB9KX1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIHByZXZpZXcgb2YgbmV3bHkgYWRkZWQgaW1hZ2VzICovfVxyXG4gICAgICB7bmV3SW1hZ2VzLmxlbmd0aCA+IDAgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIHN0eWxlPXt7IGZvbnRTaXplOiBcIjEycHhcIiwgY29sb3I6IFwiIzY2NlwiLCBtYXJnaW5Cb3R0b206IFwiNXB4XCIgfX1cclxuICAgICAgICAgID5cclxuICAgICAgICAgICAgTmV3IEltYWdlcyB0byBVcGxvYWQ6XHJcbiAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICBnYXA6IFwiMTBweFwiLFxyXG4gICAgICAgICAgICAgIGZsZXhXcmFwOiBcIndyYXBcIixcclxuICAgICAgICAgICAgICBhbGlnbkl0ZW1zOiBcImZsZXgtc3RhcnRcIixcclxuICAgICAgICAgICAgfX1cclxuICAgICAgICAgID5cclxuICAgICAgICAgICAge25ld0ltYWdlcy5tYXAoKGltZywgaSkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGdsb2JhbEluZGV4ID0gaW1hZ2VzLmZpbmRJbmRleCgoeCkgPT4geCA9PT0gaW1nKTtcclxuICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICBrZXk9e2BuZXctJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwicmVsYXRpdmVcIixcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgICAgICAgICAgc3JjPXtpbWcucHJldmlld1VybH1cclxuICAgICAgICAgICAgICAgICAgICBhbHQ9e2BQcmV2aWV3ICR7aX1gfVxyXG4gICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICBoZWlnaHQ6IFwiMTIwcHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHdpZHRoOiBcImF1dG9cIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJvcmRlcjogXCIycHggc29saWQgIzRjYWY1MFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogXCJibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgICAgICAgIHsvKiBmaWxlIHNpemUgYmFkZ2UgKi99XHJcbiAgICAgICAgICAgICAgICAgIHtpbWcuZmlsZVNpemUgJiYgKFxyXG4gICAgICAgICAgICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHBvc2l0aW9uOiBcImFic29sdXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgbGVmdDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBpbWcuZmlsZVNpemUgPiAxMCAqIDEwMjQgKiAxMDI0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPyBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDogXCJyZ2JhKDAsIDAsIDAsIDAuNilcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgcGFkZGluZzogXCIycHggNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGJvcmRlclJhZGl1czogXCI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgZm9udFNpemU6IFwiMTBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgICB7Zm9ybWF0RmlsZVNpemUoaW1nLmZpbGVTaXplKX1cclxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgKX1cclxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZURlbGV0ZUltYWdlKGdsb2JhbEluZGV4KX1cclxuICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHJpZ2h0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6IFwibm9uZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjUwJVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgaGVpZ2h0OiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBqdXN0aWZ5Q29udGVudDogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6IFwiMFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgbGluZUhlaWdodDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlJlbW92ZSB0aGlzIGltYWdlXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHhcclxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICApO1xyXG4gICAgICAgICAgICB9KX1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBVcGxvYWRJbWFnZTtcclxuIiwiLy91cGxvYWQtbWFya2VyLmpzeFxyXG4vLyBzaW5nbGUgbWFya2VyIGltYWdlIHVwbG9hZFxyXG5pbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUgfSBmcm9tIFwicmVhY3RcIjtcclxuXHJcbmNvbnN0IFVwbG9hZE1hcmtlciA9IChwcm9wcykgPT4ge1xyXG4gIGNvbnN0IHsgb25DaGFuZ2UsIHByb3BlcnR5LCByZWNvcmQgfSA9IHByb3BzO1xyXG5cclxuICBjb25zdCBbcHJldmlldywgc2V0UHJldmlld10gPSB1c2VTdGF0ZShudWxsKTsgLy8gbmV3bHkgc2VsZWN0ZWQgaW1hZ2UgcHJldmlld1xyXG5cclxuICAvLyBnZXQgdGhlIGV4aXN0aW5nIG1hcmtlciBVUkwgZm9yIHRoZSBlZGl0IHBhZ2VcclxuICBjb25zdCBvbGRNYXJrZXJJbWFnZSA9IHJlY29yZD8ucGFyYW1zPy5tYXJrZXJJbWFnZVVybCB8fCBudWxsO1xyXG5cclxuICBjb25zdCBoYW5kbGVDaGFuZ2UgPSAoZXZlbnQpID0+IHtcclxuICAgIGNvbnN0IGZpbGUgPSBldmVudC50YXJnZXQuZmlsZXNbMF07IC8vIG9ubHkgdGFrZSB0aGUgZmlyc3QgZmlsZVxyXG5cclxuICAgIGlmICghZmlsZSkgcmV0dXJuO1xyXG5cclxuICAgIC8vIHRlbGwgQWRtaW5KUyBhYm91dCB0aGUgZmlsZSDigJQgbmVlZHMgdG8gYmUgaW4gYXJyYXkgZm9ybWF0XHJcbiAgICBpZiAob25DaGFuZ2UpIHtcclxuICAgICAgb25DaGFuZ2UocHJvcGVydHkucGF0aCwgW2ZpbGVdKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBnZW5lcmF0ZSBwcmV2aWV3XHJcbiAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xyXG4gICAgcmVhZGVyLm9ubG9hZCA9IChlKSA9PiB7XHJcbiAgICAgIHNldFByZXZpZXcoZS50YXJnZXQucmVzdWx0KTtcclxuICAgIH07XHJcbiAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiMjRweFwiIH19PlxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIGRpc3BsYXk6IFwiYmxvY2tcIixcclxuICAgICAgICAgIGZvbnRTaXplOiBcIjE2cHhcIixcclxuICAgICAgICAgIGZvbnRXZWlnaHQ6IFwiNjAwXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTJweFwiLFxyXG4gICAgICAgICAgY29sb3I6IFwiIzMzM1wiLFxyXG4gICAgICAgICAgYm9yZGVyTGVmdDogXCI0cHggc29saWQgI2Y0NDMzNlwiLFxyXG4gICAgICAgICAgcGFkZGluZ0xlZnQ6IFwiMTJweFwiXHJcbiAgICAgICAgfX1cclxuICAgICAgPlxyXG4gICAgICAgIHtwcm9wZXJ0eS5sYWJlbCB8fCBcIlVwbG9hZCBNYXJrZXIgSW1hZ2VcIn1cclxuICAgICAgPC9sYWJlbD5cclxuXHJcbiAgICAgIHsvKiB1cGxvYWQgYnV0dG9uICovfVxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIHBhZGRpbmc6IFwiNnB4IDEycHhcIixcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgICBjb2xvcjogXCJ3aGl0ZVwiLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgY3Vyc29yOiBcInBvaW50ZXJcIixcclxuICAgICAgICAgIGRpc3BsYXk6IFwiaW5saW5lLWJsb2NrXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTBweFwiLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICBDaG9vc2UgTWFya2VyIEltYWdlXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1tYXJrZXJcIlxyXG4gICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICBhY2NlcHQ9XCJpbWFnZS8qXCJcclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHN0eWxlPXt7IGRpc3BsYXk6IFwibm9uZVwiIH19XHJcbiAgICAgIC8+XHJcblxyXG4gICAgICB7Lyogc2hvdyBuZXcgaW1hZ2UgcHJldmlldyBpZiBhIGZpbGUgd2FzIHNlbGVjdGVkICovfVxyXG4gICAgICB7cHJldmlldyAmJiAoXHJcbiAgICAgICAgPGRpdj5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXtwcmV2aWV3fVxyXG4gICAgICAgICAgICBhbHQ9XCJNYXJrZXIgUHJldmlld1wiXHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWF4V2lkdGg6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBtYXhIZWlnaHQ6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBib3JkZXI6IFwiMnB4IHNvbGlkICMwMDAwMDBcIixcclxuICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIG5vIG5ldyBpbWFnZSDigJQgc2hvdyB0aGUgZXhpc3Rpbmcgb25lICovfVxyXG4gICAgICB7IXByZXZpZXcgJiYgb2xkTWFya2VySW1hZ2UgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgIHNyYz17b2xkTWFya2VySW1hZ2V9XHJcbiAgICAgICAgICAgIGFsdD1cIk9sZCBNYXJrZXJcIlxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIG1heFdpZHRoOiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgbWF4SGVpZ2h0OiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyOiBcIjJweCBzb2xpZCAjY2NjXCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgLz5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuXHJcbiAgICAgIHshcHJldmlldyAmJiAhb2xkTWFya2VySW1hZ2UgJiYgKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiBcIiM5OTlcIiwgZm9udFNpemU6IFwiMTRweFwiIH19PlBsZWFzZSB1cGxvYWQgbWFya2VyJ3MgaW1hZ2UuIDwvcD5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBVcGxvYWRNYXJrZXI7XHJcbiIsIi8vIFNob3dJbWFnZS5qc3hcclxuLy8gaW1hZ2UgZGlzcGxheSBjb21wb25lbnQg4oCUIHN1cHBvcnRzIGdyaWQsIGNhcm91c2VsLCBhbmQgc2luZ2xlIG1vZGVcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xyXG5cclxuLy8gcHVsbCBhcnJheSBvdXQgb2YgZmxhdHRlbmVkIHJlY29yZC5wYXJhbXNcclxuY29uc3QgZXh0cmFjdEFycmF5ID0gKHBhcmFtcywgZmllbGROYW1lKSA9PiB7XHJcbiAgaWYgKEFycmF5LmlzQXJyYXkocGFyYW1zPy5bZmllbGROYW1lXSkpIHJldHVybiBwYXJhbXNbZmllbGROYW1lXTtcclxuICBjb25zdCBhcnIgPSBbXTtcclxuICBsZXQgaSA9IDA7XHJcbiAgd2hpbGUgKHBhcmFtcz8uW2Ake2ZpZWxkTmFtZX0uJHtpfWBdKSB7XHJcbiAgICBhcnIucHVzaChwYXJhbXNbYCR7ZmllbGROYW1lfS4ke2l9YF0pO1xyXG4gICAgaSsrO1xyXG4gIH1cclxuICByZXR1cm4gYXJyO1xyXG59O1xyXG5cclxuLy8gc2hhcmVkIHRpdGxlIHN0eWxlXHJcbmNvbnN0IHRpdGxlU3R5bGUgPSAoY29sb3IpID0+ICh7XHJcbiAgZm9udFNpemU6ICcxNnB4JyxcclxuICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICBjb2xvcjogJyMzMzMnLFxyXG4gIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHtjb2xvcn1gLFxyXG4gIHBhZGRpbmdMZWZ0OiAnMTJweCcsXHJcbn0pO1xyXG5cclxuLy8gZ3JpZCBtb2RlIOKAlCBzaG93cyBhbGwgaW1hZ2VzIHNpZGUgYnkgc2lkZVxyXG5jb25zdCBHcmlkTW9kZSA9ICh7IHVybHMgfSkgPT4gKFxyXG4gIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2ZsZXgnLCBnYXA6ICcxNnB4JywgZmxleFdyYXA6ICd3cmFwJywgYWxpZ25JdGVtczogJ2ZsZXgtc3RhcnQnIH19PlxyXG4gICAge3VybHMubWFwKCh1cmwsIGkpID0+IChcclxuICAgICAgPGltZ1xyXG4gICAgICAgIGtleT17aX1cclxuICAgICAgICBzcmM9e3VybH1cclxuICAgICAgICBhbHQ9e2BJbWFnZSAke2kgKyAxfWB9XHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIGhlaWdodDogJzIwMHB4JyxcclxuICAgICAgICAgIHdpZHRoOiAnYXV0bycsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgYm9yZGVyOiAnMXB4IHNvbGlkICNkZGQnLFxyXG4gICAgICAgICAgYm94U2hhZG93OiAnMCAycHggNHB4IHJnYmEoMCwwLDAsMC4xKScsXHJcbiAgICAgICAgICB0cmFuc2l0aW9uOiAndHJhbnNmb3JtIDAuMnMsIGJveC1zaGFkb3cgMC4ycycsXHJcbiAgICAgICAgICBjdXJzb3I6ICdwb2ludGVyJyxcclxuICAgICAgICB9fVxyXG4gICAgICAgIG9uTW91c2VFbnRlcj17KGUpID0+IHtcclxuICAgICAgICAgIGUuY3VycmVudFRhcmdldC5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlWSgtMnB4KSc7XHJcbiAgICAgICAgICBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYm94U2hhZG93ID0gJzAgNHB4IDEycHggcmdiYSgwLDAsMCwwLjE1KSc7XHJcbiAgICAgICAgfX1cclxuICAgICAgICBvbk1vdXNlTGVhdmU9eyhlKSA9PiB7XHJcbiAgICAgICAgICBlLmN1cnJlbnRUYXJnZXQuc3R5bGUudHJhbnNmb3JtID0gJ3RyYW5zbGF0ZVkoMCknO1xyXG4gICAgICAgICAgZS5jdXJyZW50VGFyZ2V0LnN0eWxlLmJveFNoYWRvdyA9ICcwIDJweCA0cHggcmdiYSgwLDAsMCwwLjEpJztcclxuICAgICAgICB9fVxyXG4gICAgICAvPlxyXG4gICAgKSl9XHJcbiAgPC9kaXY+XHJcbik7XHJcblxyXG4vLyBjYXJvdXNlbCBtb2RlIOKAlCBvbmUgaW1hZ2UgYXQgYSB0aW1lIHdpdGggcHJldi9uZXh0IGJ1dHRvbnNcclxuY29uc3QgQ2Fyb3VzZWxNb2RlID0gKHsgdXJscyB9KSA9PiB7XHJcbiAgY29uc3QgW2luZGV4LCBzZXRJbmRleF0gPSB1c2VTdGF0ZSgwKTtcclxuICBjb25zdCBidG5TdHlsZSA9IChkaXNhYmxlZCkgPT4gKHtcclxuICAgIHBhZGRpbmc6ICcxMHB4IDE1cHgnLFxyXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2UwZTBlMCcsXHJcbiAgICBib3JkZXI6ICdub25lJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBjdXJzb3I6IGRpc2FibGVkID8gJ25vdC1hbGxvd2VkJyA6ICdwb2ludGVyJyxcclxuICAgIGZvbnRTaXplOiAnMjBweCcsXHJcbiAgICBmb250V2VpZ2h0OiAnYm9sZCcsXHJcbiAgICBtaW5XaWR0aDogJzQ0cHgnLFxyXG4gICAgb3BhY2l0eTogZGlzYWJsZWQgPyAwLjMgOiAxLFxyXG4gIH0pO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPD5cclxuICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogJzE0cHgnLCBmb250V2VpZ2h0OiAnNjAwJywgY29sb3I6ICcjNjY2JywgbWFyZ2luQm90dG9tOiAnMTJweCcgfX0+XHJcbiAgICAgICAge2luZGV4ICsgMX0gLyB7dXJscy5sZW5ndGh9XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgICA8ZGl2IHN0eWxlPXt7IGRpc3BsYXk6ICdmbGV4JywgYWxpZ25JdGVtczogJ2NlbnRlcicsIGp1c3RpZnlDb250ZW50OiAnY2VudGVyJywgZ2FwOiAnMTBweCcgfX0+XHJcbiAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9e2J0blN0eWxlKGluZGV4ID09PSAwKX0gb25DbGljaz17KCkgPT4gc2V0SW5kZXgoaSA9PiBpIC0gMSl9IGRpc2FibGVkPXtpbmRleCA9PT0gMH0+Jmx0OzwvYnV0dG9uPlxyXG4gICAgICAgIDxpbWcgc3JjPXt1cmxzW2luZGV4XX0gYWx0PXtgSW1hZ2UgJHtpbmRleCArIDF9YH0gc3R5bGU9e3sgbWF4V2lkdGg6ICc2MDBweCcsIG1heEhlaWdodDogJzQ1MHB4JywgYm9yZGVyUmFkaXVzOiAnOHB4JywgYm9yZGVyOiAnMXB4IHNvbGlkICNkZGQnLCBib3hTaGFkb3c6ICcwIDJweCA0cHggcmdiYSgwLDAsMCwwLjEpJyB9fSAvPlxyXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIHN0eWxlPXtidG5TdHlsZShpbmRleCA9PT0gdXJscy5sZW5ndGggLSAxKX0gb25DbGljaz17KCkgPT4gc2V0SW5kZXgoaSA9PiBpICsgMSl9IGRpc2FibGVkPXtpbmRleCA9PT0gdXJscy5sZW5ndGggLSAxfT4mZ3Q7PC9idXR0b24+XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC8+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHNpbmdsZSBtb2RlIOKAlCBmaXhlZCBzaXplIGJveCwgb25lIGltYWdlIG9ubHlcclxuY29uc3QgU2luZ2xlTW9kZSA9ICh7IHVybCwgc2l6ZSA9IDIwMCB9KSA9PiAoXHJcbiAgPGRpdiBzdHlsZT17e1xyXG4gICAgd2lkdGg6IHNpemUsXHJcbiAgICBoZWlnaHQ6IHNpemUsXHJcbiAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgYm9yZGVyOiAnMnB4IHNvbGlkICMwMDAnLFxyXG4gICAgb3ZlcmZsb3c6ICdoaWRkZW4nLFxyXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2ZhZmFmYScsXHJcbiAgICBkaXNwbGF5OiAnZmxleCcsXHJcbiAgICBhbGlnbkl0ZW1zOiAnY2VudGVyJyxcclxuICAgIGp1c3RpZnlDb250ZW50OiAnY2VudGVyJyxcclxuICB9fT5cclxuICAgIDxpbWcgc3JjPXt1cmx9IGFsdD1cIkltYWdlXCIgc3R5bGU9e3sgd2lkdGg6ICcxMDAlJywgaGVpZ2h0OiAnMTAwJScsIG9iamVjdEZpdDogJ2NvbnRhaW4nIH19IC8+XHJcbiAgPC9kaXY+XHJcbik7XHJcblxyXG4vLyB0aGUgbWFpbiBjb21wb25lbnQg4oCUIHBpY2tzIHdoaWNoIG1vZGUgdG8gdXNlXHJcbmNvbnN0IFNob3dJbWFnZUJhc2UgPSAoe1xyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnIzNmNTFiNScsXHJcbiAgbW9kZSA9ICdncmlkJyxcclxuICBzaXplLFxyXG4gIGVtcHR5VGV4dCA9ICdObyBpbWFnZXMgYXZhaWxhYmxlJyxcclxufSkgPT4ge1xyXG4gIGNvbnN0IGlzU2luZ2xlID0gbW9kZSA9PT0gJ3NpbmdsZSc7XHJcbiAgY29uc3QgdXJscyA9IGlzU2luZ2xlXHJcbiAgICA/IFtyZWNvcmQ/LnBhcmFtcz8uW2ZpZWxkTmFtZV1dLmZpbHRlcihCb29sZWFuKVxyXG4gICAgOiBleHRyYWN0QXJyYXkocmVjb3JkPy5wYXJhbXMsIGZpZWxkTmFtZSk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzI0cHgnIH19PlxyXG4gICAgICA8aDMgc3R5bGU9e3RpdGxlU3R5bGUoY29sb3IpfT57dGl0bGV9PC9oMz5cclxuICAgICAge3VybHMubGVuZ3RoID09PSAwID8gKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScgfX0+e2VtcHR5VGV4dH08L3A+XHJcbiAgICAgICkgOiBtb2RlID09PSAnZ3JpZCcgPyAoXHJcbiAgICAgICAgPEdyaWRNb2RlIHVybHM9e3VybHN9IC8+XHJcbiAgICAgICkgOiBtb2RlID09PSAnY2Fyb3VzZWwnID8gKFxyXG4gICAgICAgIDxDYXJvdXNlbE1vZGUgdXJscz17dXJsc30gLz5cclxuICAgICAgKSA6IChcclxuICAgICAgICA8U2luZ2xlTW9kZSB1cmw9e3VybHNbMF19IHNpemU9e3NpemV9IC8+XHJcbiAgICAgICl9XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59O1xyXG5cclxuLy8gcHJlc2V0IGNvbXBvbmVudHNcclxuZXhwb3J0IGNvbnN0IFNob3dJbWFnZSA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93SW1hZ2VCYXNlIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW1hZ2VVcmxzXCIgdGl0bGU9XCJJbWFnZVwiIGNvbG9yPVwiIzNmNTFiNVwiIG1vZGU9XCJncmlkXCIgLz5cclxuKTtcclxuXHJcbmV4cG9ydCBjb25zdCBTaG93SW1hZ2VzID0gKHByb3BzKSA9PiAoXHJcbiAgPFNob3dJbWFnZUJhc2Ugey4uLnByb3BzfSBmaWVsZE5hbWU9XCJpbWFnZXNcIiB0aXRsZT1cIkltYWdlc1wiIGNvbG9yPVwiIzNmNTFiNVwiIG1vZGU9XCJjYXJvdXNlbFwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd01hcmtlciA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93SW1hZ2VCYXNlIHsuLi5wcm9wc30gZmllbGROYW1lPVwibWFya2VySW1hZ2VVcmxcIiB0aXRsZT1cIk1hcmtlclwiIGNvbG9yPVwiI2Y0NDMzNlwiIG1vZGU9XCJzaW5nbGVcIiBzaXplPXsyMDB9IGVtcHR5VGV4dD1cIk5vIG1hcmtlciBpbWFnZSBhdmFpbGFibGVcIiAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgU2hvd0ltYWdlQmFzZTtcclxuIiwiLy8gbWFya2VyLmpzeFxyXG4vLyBzaG93IG1hcmtlciBpbWFnZSArIGNoZWNrIGl0cyBWdWZvcmlhIHRyYWNraW5nIHJhdGluZ1xyXG5pbXBvcnQgeyB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcclxuXHJcbmNvbnN0IFNob3dNYXJrZXIgPSAoeyByZWNvcmQgfSkgPT4ge1xyXG4gIGNvbnN0IFtyYXRpbmcsIHNldFJhdGluZ10gPSB1c2VTdGF0ZShudWxsKTtcclxuICBjb25zdCBbc3RhdHVzLCBzZXRTdGF0dXNdID0gdXNlU3RhdGUobnVsbCk7XHJcbiAgY29uc3QgW2xvYWRpbmcsIHNldExvYWRpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xyXG4gIGNvbnN0IFtlcnJvciwgc2V0RXJyb3JdID0gdXNlU3RhdGUobnVsbCk7XHJcblxyXG4gIGNvbnN0IG1hcmtlckltYWdlVXJsID0gcmVjb3JkPy5wYXJhbXM/Lm1hcmtlckltYWdlVXJsO1xyXG4gIGNvbnN0IHRhcmdldElkID0gcmVjb3JkPy5wYXJhbXM/LnRhcmdldElkO1xyXG5cclxuICBjb25zdCBoYW5kbGVDaGVja1JhdGluZyA9IGFzeW5jICgpID0+IHtcclxuICAgIGlmICghdGFyZ2V0SWQpIHtcclxuICAgICAgc2V0RXJyb3IoJ05vIG1hcmtlciBJRCBmb3VuZCcpO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgc2V0TG9hZGluZyh0cnVlKTtcclxuICAgIHNldEVycm9yKG51bGwpO1xyXG5cclxuICAgIHRyeSB7XHJcbiAgICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZmV0Y2goYC9tYXJrZXItcmF0aW5nP3RhcmdldElkPSR7ZW5jb2RlVVJJQ29tcG9uZW50KHRhcmdldElkKX1gKTtcclxuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlc3BvbnNlLmpzb24oKTtcclxuXHJcbiAgICAgIGlmICghcmVzcG9uc2Uub2spIHtcclxuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoZGF0YS5lcnJvciB8fCAnRmFpbGVkIHRvIGdldCByYXRpbmcnKTtcclxuICAgICAgfVxyXG5cclxuICAgICAgc2V0U3RhdHVzKGRhdGEuc3RhdHVzKTtcclxuICAgICAgc2V0UmF0aW5nKGRhdGEudHJhY2tpbmdSYXRpbmcpO1xyXG4gICAgfSBjYXRjaCAoZXJyKSB7XHJcbiAgICAgIHNldEVycm9yKGVyci5tZXNzYWdlKTtcclxuICAgIH0gZmluYWxseSB7XHJcbiAgICAgIHNldExvYWRpbmcoZmFsc2UpO1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIC8vIGRyYXcgc3RhciByYXRpbmcgaWNvbnNcclxuICBjb25zdCByZW5kZXJTdGFycyA9IChyYXRpbmcpID0+IHtcclxuICAgIGlmIChyYXRpbmcgPT09IG51bGwgfHwgcmF0aW5nID09PSB1bmRlZmluZWQpIHJldHVybiBudWxsO1xyXG4gICAgY29uc3Qgc3RhcnMgPSBbXTtcclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XHJcbiAgICAgIHN0YXJzLnB1c2goXHJcbiAgICAgICAgPHNwYW4ga2V5PXtpfSBzdHlsZT17eyBjb2xvcjogaSA8IHJhdGluZyA/ICcjZmZjMTA3JyA6ICcjZTBlMGUwJywgZm9udFNpemU6ICcyMHB4JyB9fT5cclxuICAgICAgICAgIOKYhVxyXG4gICAgICAgIDwvc3Bhbj5cclxuICAgICAgKTtcclxuICAgIH1cclxuICAgIHJldHVybiBzdGFycztcclxuICB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt7XHJcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgIGJvcmRlckxlZnQ6ICc0cHggc29saWQgI2Y0NDMzNicsXHJcbiAgICAgICAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxuICAgICAgfX0+XHJcbiAgICAgICAgTWFya2VyXHJcbiAgICAgIDwvaDM+XHJcblxyXG4gICAgICB7LyogbWFya2VyIGltYWdlICovfVxyXG4gICAgICB7bWFya2VySW1hZ2VVcmwgPyAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgd2lkdGg6IDIwMCxcclxuICAgICAgICAgIGhlaWdodDogMjAwLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiAnOHB4JyxcclxuICAgICAgICAgIGJvcmRlcjogJzJweCBzb2xpZCAjMDAwJyxcclxuICAgICAgICAgIG92ZXJmbG93OiAnaGlkZGVuJyxcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmYWZhZmEnLFxyXG4gICAgICAgICAgZGlzcGxheTogJ2ZsZXgnLFxyXG4gICAgICAgICAgYWxpZ25JdGVtczogJ2NlbnRlcicsXHJcbiAgICAgICAgICBqdXN0aWZ5Q29udGVudDogJ2NlbnRlcicsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxNnB4JyxcclxuICAgICAgICB9fT5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXttYXJrZXJJbWFnZVVybH1cclxuICAgICAgICAgICAgYWx0PVwiTWFya2VyXCJcclxuICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6ICcxMDAlJywgaGVpZ2h0OiAnMTAwJScsIG9iamVjdEZpdDogJ2NvbnRhaW4nIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApIDogKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScsIG1hcmdpbkJvdHRvbTogJzE2cHgnIH19Pk5vIG1hcmtlciBpbWFnZSBhdmFpbGFibGU8L3A+XHJcbiAgICAgICl9XHJcblxyXG4gICAgICB7LyogcmF0aW5nIHNlY3Rpb24gKi99XHJcbiAgICAgIHt0YXJnZXRJZCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgcGFkZGluZzogJzEycHgnLFxyXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Y1ZjVmNScsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgbWF4V2lkdGg6ICczMDBweCcsXHJcbiAgICAgICAgfX0+XHJcbiAgICAgICAgICB7Lyogc2hvdyByYXRpbmcg4oCUIGhpZGUgd2hpbGUgc3RpbGwgcHJvY2Vzc2luZyAqL31cclxuICAgICAgICAgIHtyYXRpbmcgIT09IG51bGwgJiYgc3RhdHVzICE9PSAncHJvY2Vzc2luZycgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzEycHgnIH19PlxyXG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2ZsZXgnLCBhbGlnbkl0ZW1zOiAnY2VudGVyJywgZ2FwOiAnOHB4JyB9fT5cclxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRXZWlnaHQ6ICc2MDAnLCBjb2xvcjogJyMzMzMnIH19PlJhdGluZzo8L3NwYW4+XHJcbiAgICAgICAgICAgICAgICB7cmVuZGVyU3RhcnMocmF0aW5nKX1cclxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGNvbG9yOiAnIzY2NicgfX0+KHtyYXRpbmd9LzUpPC9zcGFuPlxyXG4gICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICl9XHJcblxyXG4gICAgICAgICAgey8qIHNob3cgc3RhdHVzIGlmIG5vdCBzdWNjZXNzICovfVxyXG4gICAgICAgICAge3N0YXR1cyAmJiBzdGF0dXMgIT09ICdzdWNjZXNzJyAmJiAoXHJcbiAgICAgICAgICAgIDxkaXYgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICAgICAgICBwYWRkaW5nOiAnOHB4JyxcclxuICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNmZmYzZTAnIDogJyNmZmViZWUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNlNjUxMDAnIDogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtzdGF0dXMgPT09ICdwcm9jZXNzaW5nJyA/ICfij7MgTWFya2VyIGlzIHN0aWxsIHByb2Nlc3NpbmcuLi4nIDogYFN0YXR1czogJHtzdGF0dXN9YH1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBzaG93IGVycm9yIG1lc3NhZ2UgKi99XHJcbiAgICAgICAgICB7ZXJyb3IgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgICAgICAgcGFkZGluZzogJzhweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZWJlZScsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgICAgICAgICAgICBjb2xvcjogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtlcnJvcn1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBjaGVjayByYXRpbmcgYnV0dG9uICovfVxyXG4gICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgb25DbGljaz17aGFuZGxlQ2hlY2tSYXRpbmd9XHJcbiAgICAgICAgICAgIGRpc2FibGVkPXtsb2FkaW5nfVxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIHBhZGRpbmc6ICc4cHggMTZweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBsb2FkaW5nID8gJyNiZGJkYmQnIDogJyNmNDQzMzYnLFxyXG4gICAgICAgICAgICAgIGNvbG9yOiAnd2hpdGUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlcjogJ25vbmUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY3Vyc29yOiBsb2FkaW5nID8gJ25vdC1hbGxvd2VkJyA6ICdwb2ludGVyJyxcclxuICAgICAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxyXG4gICAgICAgICAgICAgIGZvbnRXZWlnaHQ6ICc1MDAnLFxyXG4gICAgICAgICAgICAgIHRyYW5zaXRpb246ICdiYWNrZ3JvdW5kLWNvbG9yIDAuMnMnLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlRW50ZXI9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNkMzJmMmYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlTGVhdmU9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNmNDQzMzYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7bG9hZGluZyA/ICdDaGVja2luZy4uLicgOiByYXRpbmcgIT09IG51bGwgPyAnUmVmcmVzaCBSYXRpbmcnIDogJ0NoZWNrIFJhdGluZyd9XHJcbiAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93TWFya2VyO1xyXG4iLCIvLyBTaG93RmllbGQuanN4XHJcbi8vIHJldXNhYmxlIHNob3cgZmllbGQgY29tcG9uZW50XHJcbmltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XHJcblxyXG4vLyBjb2xvciB0aGVtZVxyXG5jb25zdCBDT0xPUlMgPSB7XHJcbiAgZ3JlZW46ICcjNGNhZjUwJyxcclxuICBvcmFuZ2U6ICcjZmY5ODAwJyxcclxuICBwdXJwbGU6ICcjOWMyN2IwJyxcclxuICBibHVlOiAnIzIxOTZmMycsXHJcbn07XHJcblxyXG4vLyB0d28gbGF5b3V0IHN0eWxlcyBmb3IgdGhlIGNvbnRlbnQgYXJlYVxyXG5jb25zdCBWQVJJQU5UUyA9IHtcclxuICBpbmxpbmU6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgcGFkZGluZzogJzhweCAxMnB4JyxcclxuICAgIGJhY2tncm91bmRDb2xvcjogJyNmNWY1ZjUnLFxyXG4gICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgIGRpc3BsYXk6ICdpbmxpbmUtYmxvY2snLFxyXG4gIH0sXHJcbiAgYmxvY2s6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgbGluZUhlaWdodDogJzEuNicsXHJcbiAgICBwYWRkaW5nOiAnMTJweCcsXHJcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmFmYWZhJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2UwZTBlMCcsXHJcbiAgICB3aGl0ZVNwYWNlOiAncHJlLXdyYXAnLFxyXG4gICAgd29yZEJyZWFrOiAnYnJlYWstd29yZCcsXHJcbiAgICBvdmVyZmxvd1dyYXA6ICdicmVhay13b3JkJyxcclxuICB9LFxyXG59O1xyXG5cclxuLy8gZm9ybWF0IGRhdGUgdG8gYSByZWFkYWJsZSBzdHJpbmdcclxuZXhwb3J0IGNvbnN0IGZvcm1hdERhdGUgPSAoZGF0ZVN0cmluZykgPT4ge1xyXG4gIGlmICghZGF0ZVN0cmluZykgcmV0dXJuIG51bGw7XHJcbiAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKGRhdGVTdHJpbmcpO1xyXG4gIHJldHVybiBkYXRlLnRvTG9jYWxlU3RyaW5nKCd6aC1DTicsIHtcclxuICAgIHllYXI6ICdudW1lcmljJyxcclxuICAgIG1vbnRoOiAnMi1kaWdpdCcsXHJcbiAgICBkYXk6ICcyLWRpZ2l0JyxcclxuICAgIGhvdXI6ICcyLWRpZ2l0JyxcclxuICAgIG1pbnV0ZTogJzItZGlnaXQnLFxyXG4gICAgaG91cjEyOiBmYWxzZSxcclxuICB9KTtcclxufTtcclxuXHJcbi8vIHRoZSBtYWluIGNvbXBvbmVudFxyXG5jb25zdCBTaG93RmllbGQgPSAoe1xyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnZ3JlZW4nLFxyXG4gIHZhcmlhbnQgPSAnaW5saW5lJyxcclxuICBmb3JtYXR0ZXIsXHJcbiAgZW1wdHlUZXh0ID0gJ04vQScsXHJcbn0pID0+IHtcclxuICBjb25zdCB2YWx1ZSA9IHJlY29yZD8ucGFyYW1zPy5bZmllbGROYW1lXTtcclxuICBjb25zdCB0aGVtZUNvbG9yID0gQ09MT1JTW2NvbG9yXSB8fCBjb2xvcjtcclxuICBjb25zdCBjb250ZW50U3R5bGUgPSBWQVJJQU5UU1t2YXJpYW50XSB8fCBWQVJJQU5UUy5pbmxpbmU7XHJcbiAgY29uc3QgZGlzcGxheVZhbHVlID0gZm9ybWF0dGVyID8gZm9ybWF0dGVyKHZhbHVlKSA6IHZhbHVlO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt7XHJcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHt0aGVtZUNvbG9yfWAsXHJcbiAgICAgICAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxuICAgICAgfX0+XHJcbiAgICAgICAge3RpdGxlfVxyXG4gICAgICA8L2gzPlxyXG4gICAgICA8ZGl2IHN0eWxlPXtjb250ZW50U3R5bGV9PlxyXG4gICAgICAgIHtkaXNwbGF5VmFsdWUgfHwgPHNwYW4gc3R5bGU9e3sgY29sb3I6ICcjOTk5JyB9fT57ZW1wdHlUZXh0fTwvc3Bhbj59XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHByZXNldCBjb21wb25lbnRzIHdpdGggZml4ZWQgc2V0dGluZ3NcclxuZXhwb3J0IGNvbnN0IFNob3dUaXRsZSA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ0aXRsZVwiIHRpdGxlPVwiVGl0bGVcIiBjb2xvcj1cImdyZWVuXCIgdmFyaWFudD1cImlubGluZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd0ludHJvZHVjdGlvbiA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJpbnRyb2R1Y3Rpb25cIiB0aXRsZT1cIkludHJvZHVjdGlvblwiIGNvbG9yPVwib3JhbmdlXCIgdmFyaWFudD1cImJsb2NrXCIgZW1wdHlUZXh0PVwiTm8gaW50cm9kdWN0aW9uIGF2YWlsYWJsZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd1VwZGF0ZWRBdCA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ1cGRhdGVkQXRcIiB0aXRsZT1cIkxhc3QgVXBkYXRlZFwiIGNvbG9yPVwiYmx1ZVwiIHZhcmlhbnQ9XCJpbmxpbmVcIiBmb3JtYXR0ZXI9e2Zvcm1hdERhdGV9IC8+XHJcbik7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93RmllbGQ7XHJcbiIsIi8vIEVkaXRGaWVsZC5qc3hcclxuLy8gcmV1c2FibGUgZWRpdCBmaWVsZCBjb21wb25lbnRcclxuaW1wb3J0IFJlYWN0IGZyb20gJ3JlYWN0JztcclxuXHJcbi8vIGNvbG9yIHRoZW1lXHJcbmNvbnN0IENPTE9SUyA9IHtcclxuICBncmVlbjogJyM0Y2FmNTAnLFxyXG4gIG9yYW5nZTogJyNmZjk4MDAnLFxyXG4gIHB1cnBsZTogJyM5YzI3YjAnLFxyXG4gIGJsdWU6ICcjMjE5NmYzJyxcclxufTtcclxuXHJcbmNvbnN0IEZPQ1VTX1NIQURPV1MgPSB7XHJcbiAgJyM0Y2FmNTAnOiAncmdiYSg3NiwgMTc1LCA4MCwgMC4xKScsXHJcbiAgJyNmZjk4MDAnOiAncmdiYSgyNTUsIDE1MiwgMCwgMC4xKScsXHJcbiAgJyM5YzI3YjAnOiAncmdiYSgxNTYsIDM5LCAxNzYsIDAuMSknLFxyXG4gICcjMjE5NmYzJzogJ3JnYmEoMzMsIDE1MCwgMjQzLCAwLjEpJyxcclxufTtcclxuXHJcbi8vIHRoZSBtYWluIGNvbXBvbmVudFxyXG5jb25zdCBFZGl0RmllbGQgPSAoe1xyXG4gIG9uQ2hhbmdlLFxyXG4gIHByb3BlcnR5LFxyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnZ3JlZW4nLFxyXG4gIGZpZWxkVHlwZSA9ICd0ZXh0JyxcclxuICBwbGFjZWhvbGRlciA9ICcnLFxyXG4gIHJvd3MgPSA2LFxyXG4gIHJlcXVpcmVkID0gZmFsc2UsXHJcbn0pID0+IHtcclxuICBjb25zdCB2YWx1ZSA9IHJlY29yZD8ucGFyYW1zPy5bZmllbGROYW1lXSB8fCAnJztcclxuICBjb25zdCB0aGVtZUNvbG9yID0gQ09MT1JTW2NvbG9yXSB8fCBjb2xvcjtcclxuICBjb25zdCBmb2N1c1NoYWRvdyA9IEZPQ1VTX1NIQURPV1NbdGhlbWVDb2xvcl0gfHwgJ3JnYmEoMCwgMCwgMCwgMC4xKSc7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoYW5nZSA9IChlKSA9PiBvbkNoYW5nZShwcm9wZXJ0eS5wYXRoLCBlLnRhcmdldC52YWx1ZSk7XHJcbiAgY29uc3QgaGFuZGxlRm9jdXMgPSAoZSkgPT4ge1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm9yZGVyQ29sb3IgPSB0aGVtZUNvbG9yO1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm94U2hhZG93ID0gYDAgMCAwIDNweCAke2ZvY3VzU2hhZG93fWA7XHJcbiAgfTtcclxuICBjb25zdCBoYW5kbGVCbHVyID0gKGUpID0+IHtcclxuICAgIGUudGFyZ2V0LnN0eWxlLmJvcmRlckNvbG9yID0gJyNkZGQnO1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm94U2hhZG93ID0gJ25vbmUnO1xyXG4gIH07XHJcblxyXG4gIGNvbnN0IGJhc2VTdHlsZSA9IHtcclxuICAgIHdpZHRoOiAnMTAwJScsXHJcbiAgICBwYWRkaW5nOiAnMTBweCAxMnB4JyxcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2RkZCcsXHJcbiAgICBib3JkZXJSYWRpdXM6ICc0cHgnLFxyXG4gICAgb3V0bGluZTogJ25vbmUnLFxyXG4gICAgdHJhbnNpdGlvbjogJ2JvcmRlci1jb2xvciAwLjJzLCBib3gtc2hhZG93IDAuMnMnLFxyXG4gICAgZm9udEZhbWlseTogJ2luaGVyaXQnLFxyXG4gIH07XHJcblxyXG4gIGNvbnN0IGlucHV0SWQgPSBmaWVsZE5hbWUgfHwgcHJvcGVydHk/LnBhdGg7XHJcbiAgY29uc3QgSW5wdXRDb21wb25lbnQgPSBmaWVsZFR5cGUgPT09ICd0ZXh0YXJlYScgPyAndGV4dGFyZWEnIDogJ2lucHV0JztcclxuICBjb25zdCBleHRyYVByb3BzID0gZmllbGRUeXBlID09PSAndGV4dGFyZWEnXHJcbiAgICA/IHsgcm93cywgc3R5bGU6IHsgLi4uYmFzZVN0eWxlLCByZXNpemU6ICd2ZXJ0aWNhbCcsIGxpbmVIZWlnaHQ6ICcxLjYnIH0gfVxyXG4gICAgOiB7IHR5cGU6ICd0ZXh0Jywgc3R5bGU6IGJhc2VTdHlsZSB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGxhYmVsXHJcbiAgICAgICAgaHRtbEZvcj17aW5wdXRJZH1cclxuICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgZGlzcGxheTogJ2Jsb2NrJyxcclxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICAgIG1hcmdpbkJvdHRvbTogJzEycHgnLFxyXG4gICAgICAgICAgY29sb3I6ICcjMzMzJyxcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHt0aGVtZUNvbG9yfWAsXHJcbiAgICAgICAgICBwYWRkaW5nTGVmdDogJzEycHgnLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICB7dGl0bGV9XHJcbiAgICAgIDwvbGFiZWw+XHJcbiAgICAgIDxJbnB1dENvbXBvbmVudFxyXG4gICAgICAgIGlkPXtpbnB1dElkfVxyXG4gICAgICAgIHZhbHVlPXt2YWx1ZX1cclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHBsYWNlaG9sZGVyPXtwbGFjZWhvbGRlcn1cclxuICAgICAgICByZXF1aXJlZD17cmVxdWlyZWR9XHJcbiAgICAgICAgb25Gb2N1cz17aGFuZGxlRm9jdXN9XHJcbiAgICAgICAgb25CbHVyPXtoYW5kbGVCbHVyfVxyXG4gICAgICAgIHsuLi5leHRyYVByb3BzfVxyXG4gICAgICAvPlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHByZXNldCBjb21wb25lbnRzXHJcbmV4cG9ydCBjb25zdCBFZGl0VGl0bGUgPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwidGl0bGVcIiB0aXRsZT1cIlRpdGxlXCIgY29sb3I9XCJncmVlblwiIHBsYWNlaG9sZGVyPVwiRW50ZXIgdGl0bGUuLi5cIiByZXF1aXJlZCAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGNvbnN0IEVkaXRJbnRyb2R1Y3Rpb24gPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW50cm9kdWN0aW9uXCIgdGl0bGU9XCJJbnRyb2R1Y3Rpb25cIiBjb2xvcj1cIm9yYW5nZVwiIGZpZWxkVHlwZT1cInRleHRhcmVhXCIgcGxhY2Vob2xkZXI9XCJFbnRlciBpbnRyb2R1Y3Rpb24uLi5cIiByb3dzPXs2fSAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgRWRpdEZpZWxkO1xyXG4iLCJBZG1pbkpTLlVzZXJDb21wb25lbnRzID0ge31cbmltcG9ydCBVcGxvYWRJbWFnZSBmcm9tICcuLi9jb21wb25lbnRzL3VwbG9hZC9pbWFnZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuVXBsb2FkSW1hZ2UgPSBVcGxvYWRJbWFnZVxuaW1wb3J0IFVwbG9hZE1hcmtlciBmcm9tICcuLi9jb21wb25lbnRzL3VwbG9hZC9tYXJrZXInXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlVwbG9hZE1hcmtlciA9IFVwbG9hZE1hcmtlclxuaW1wb3J0IFNob3dJbWFnZXMgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L2ltYWdlcydcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd0ltYWdlcyA9IFNob3dJbWFnZXNcbmltcG9ydCBTaG93TWFya2VyIGZyb20gJy4uL2NvbXBvbmVudHMvc2hvdy9tYXJrZXInXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNob3dNYXJrZXIgPSBTaG93TWFya2VyXG5pbXBvcnQgU2hvd1RpdGxlIGZyb20gJy4uL2NvbXBvbmVudHMvc2hvdy90aXRsZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd1RpdGxlID0gU2hvd1RpdGxlXG5pbXBvcnQgU2hvd0ludHJvZHVjdGlvbiBmcm9tICcuLi9jb21wb25lbnRzL3Nob3cvaW50cm9kdWN0aW9uJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5TaG93SW50cm9kdWN0aW9uID0gU2hvd0ludHJvZHVjdGlvblxuaW1wb3J0IFNob3dVcGRhdGVkQXQgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L3VwZGF0ZWQtYXQnXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNob3dVcGRhdGVkQXQgPSBTaG93VXBkYXRlZEF0XG5pbXBvcnQgRWRpdFRpdGxlIGZyb20gJy4uL2NvbXBvbmVudHMvZWRpdC90aXRsZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuRWRpdFRpdGxlID0gRWRpdFRpdGxlXG5pbXBvcnQgRWRpdEludHJvZHVjdGlvbiBmcm9tICcuLi9jb21wb25lbnRzL2VkaXQvaW50cm9kdWN0aW9uJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5FZGl0SW50cm9kdWN0aW9uID0gRWRpdEludHJvZHVjdGlvbiJdLCJuYW1lcyI6WyJmb3JtYXRGaWxlU2l6ZSIsImJ5dGVzIiwidG9GaXhlZCIsIlVwbG9hZEltYWdlIiwicHJvcHMiLCJvbkNoYW5nZSIsInByb3BlcnR5IiwicmVjb3JkIiwiaW1hZ2VzIiwic2V0SW1hZ2VzIiwidXNlU3RhdGUiLCJkZWxldGVkSW1hZ2VVcmxzIiwic2V0RGVsZXRlZEltYWdlVXJscyIsImluaXRpYWxpemVkIiwic2V0SW5pdGlhbGl6ZWQiLCJvbkNoYW5nZVJlZiIsInVzZVJlZiIsImN1cnJlbnQiLCJ1c2VFZmZlY3QiLCJjb25zb2xlIiwibG9nIiwicGFyYW1zIiwiZXhpc3RpbmdJbWFnZXMiLCJBcnJheSIsImlzQXJyYXkiLCJsZW5ndGgiLCJtYXAiLCJ1cmwiLCJmaWxlIiwicHJldmlld1VybCIsImlzTmV3IiwiaSIsInB1c2giLCJpbWFnZXNEYXRhIiwiaW1nIiwianNvbkRhdGEiLCJKU09OIiwic3RyaW5naWZ5IiwibmV3SW1hZ2VzIiwiZmlsdGVyIiwiZm9yRWFjaCIsInBhdGgiLCJoYW5kbGVDaGFuZ2UiLCJldmVudCIsImZpbGVzIiwiZnJvbSIsInRhcmdldCIsInJlYWRlciIsIkZpbGVSZWFkZXIiLCJvbmxvYWQiLCJlIiwibmFtZSIsInByZXYiLCJyZXN1bHQiLCJmaWxlU2l6ZSIsInNpemUiLCJmaWxlTmFtZSIsInJlYWRBc0RhdGFVUkwiLCJ2YWx1ZSIsImhhbmRsZURlbGV0ZUltYWdlIiwiaW5kZXgiLCJpbWFnZVRvRGVsZXRlIiwibmV3RGVsZXRlZFVybHMiLCJqb2luIiwiXyIsIlJlYWN0IiwiY3JlYXRlRWxlbWVudCIsInN0eWxlIiwibWFyZ2luQm90dG9tIiwiaHRtbEZvciIsImRpc3BsYXkiLCJmb250U2l6ZSIsImZvbnRXZWlnaHQiLCJjb2xvciIsImJvcmRlckxlZnQiLCJwYWRkaW5nTGVmdCIsImxhYmVsIiwicGFkZGluZyIsImJhY2tncm91bmRDb2xvciIsImJvcmRlclJhZGl1cyIsImN1cnNvciIsImlkIiwidHlwZSIsIm11bHRpcGxlIiwiYWNjZXB0IiwiZ2FwIiwiZmxleFdyYXAiLCJhbGlnbkl0ZW1zIiwiZ2xvYmFsSW5kZXgiLCJmaW5kSW5kZXgiLCJ4Iiwia2V5IiwicG9zaXRpb24iLCJzcmMiLCJhbHQiLCJoZWlnaHQiLCJ3aWR0aCIsImJvcmRlciIsIm9uQ2xpY2siLCJ0b3AiLCJyaWdodCIsImp1c3RpZnlDb250ZW50IiwibGluZUhlaWdodCIsInRpdGxlIiwibGVmdCIsIlVwbG9hZE1hcmtlciIsInByZXZpZXciLCJzZXRQcmV2aWV3Iiwib2xkTWFya2VySW1hZ2UiLCJtYXJrZXJJbWFnZVVybCIsIm1heFdpZHRoIiwibWF4SGVpZ2h0IiwiZXh0cmFjdEFycmF5IiwiZmllbGROYW1lIiwiYXJyIiwidGl0bGVTdHlsZSIsIkdyaWRNb2RlIiwidXJscyIsImJveFNoYWRvdyIsInRyYW5zaXRpb24iLCJvbk1vdXNlRW50ZXIiLCJjdXJyZW50VGFyZ2V0IiwidHJhbnNmb3JtIiwib25Nb3VzZUxlYXZlIiwiQ2Fyb3VzZWxNb2RlIiwic2V0SW5kZXgiLCJidG5TdHlsZSIsImRpc2FibGVkIiwibWluV2lkdGgiLCJvcGFjaXR5IiwiRnJhZ21lbnQiLCJTaW5nbGVNb2RlIiwib3ZlcmZsb3ciLCJvYmplY3RGaXQiLCJTaG93SW1hZ2VCYXNlIiwibW9kZSIsImVtcHR5VGV4dCIsImlzU2luZ2xlIiwiQm9vbGVhbiIsIlNob3dJbWFnZXMiLCJfZXh0ZW5kcyIsIlNob3dNYXJrZXIiLCJyYXRpbmciLCJzZXRSYXRpbmciLCJzdGF0dXMiLCJzZXRTdGF0dXMiLCJsb2FkaW5nIiwic2V0TG9hZGluZyIsImVycm9yIiwic2V0RXJyb3IiLCJ0YXJnZXRJZCIsImhhbmRsZUNoZWNrUmF0aW5nIiwicmVzcG9uc2UiLCJmZXRjaCIsImVuY29kZVVSSUNvbXBvbmVudCIsImRhdGEiLCJqc29uIiwib2siLCJFcnJvciIsInRyYWNraW5nUmF0aW5nIiwiZXJyIiwibWVzc2FnZSIsInJlbmRlclN0YXJzIiwidW5kZWZpbmVkIiwic3RhcnMiLCJDT0xPUlMiLCJncmVlbiIsIm9yYW5nZSIsInB1cnBsZSIsImJsdWUiLCJWQVJJQU5UUyIsImlubGluZSIsImJsb2NrIiwid2hpdGVTcGFjZSIsIndvcmRCcmVhayIsIm92ZXJmbG93V3JhcCIsImZvcm1hdERhdGUiLCJkYXRlU3RyaW5nIiwiZGF0ZSIsIkRhdGUiLCJ0b0xvY2FsZVN0cmluZyIsInllYXIiLCJtb250aCIsImRheSIsImhvdXIiLCJtaW51dGUiLCJob3VyMTIiLCJTaG93RmllbGQiLCJ2YXJpYW50IiwiZm9ybWF0dGVyIiwidGhlbWVDb2xvciIsImNvbnRlbnRTdHlsZSIsImRpc3BsYXlWYWx1ZSIsIlNob3dUaXRsZSIsIlNob3dJbnRyb2R1Y3Rpb24iLCJTaG93VXBkYXRlZEF0IiwiRk9DVVNfU0hBRE9XUyIsIkVkaXRGaWVsZCIsImZpZWxkVHlwZSIsInBsYWNlaG9sZGVyIiwicm93cyIsInJlcXVpcmVkIiwiZm9jdXNTaGFkb3ciLCJoYW5kbGVGb2N1cyIsImJvcmRlckNvbG9yIiwiaGFuZGxlQmx1ciIsImJhc2VTdHlsZSIsIm91dGxpbmUiLCJmb250RmFtaWx5IiwiaW5wdXRJZCIsIklucHV0Q29tcG9uZW50IiwiZXh0cmFQcm9wcyIsInJlc2l6ZSIsIm9uRm9jdXMiLCJvbkJsdXIiLCJFZGl0VGl0bGUiLCJFZGl0SW50cm9kdWN0aW9uIiwiQWRtaW5KUyIsIlVzZXJDb21wb25lbnRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7O0VBQUE7O0VBR0E7RUFDQSxNQUFNQSxjQUFjLEdBQUlDLEtBQUssSUFBSztFQUNoQyxFQUFBLElBQUksQ0FBQ0EsS0FBSyxFQUFFLE9BQU8sRUFBRTtFQUNyQixFQUFBLElBQUlBLEtBQUssR0FBRyxJQUFJLEVBQUUsT0FBT0EsS0FBSyxHQUFHLElBQUk7RUFDckMsRUFBQSxJQUFJQSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPLENBQUNBLEtBQUssR0FBRyxJQUFJLEVBQUVDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxLQUFLO0VBQ2pFLEVBQUEsT0FBTyxDQUFDRCxLQUFLLElBQUksSUFBSSxHQUFHLElBQUksQ0FBQyxFQUFFQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsS0FBSztFQUNuRCxDQUFDO0VBRUQsTUFBTUMsV0FBVyxHQUFJQyxLQUFLLElBQUs7SUFDN0IsTUFBTTtNQUFFQyxRQUFRO01BQUVDLFFBQVE7RUFBRUMsSUFBQUE7RUFBTyxHQUFDLEdBQUdILEtBQUs7O0VBRTVDO0VBQ0E7SUFDQSxNQUFNLENBQUNJLE1BQU0sRUFBRUMsU0FBUyxDQUFDLEdBQUdDLGdCQUFRLENBQUMsRUFBRSxDQUFDO0lBQ3hDLE1BQU0sQ0FBQ0Ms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
