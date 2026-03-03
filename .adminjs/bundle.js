(function (React$1) {
  'use strict';

  function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

  var React__default = /*#__PURE__*/_interopDefault(React$1);

  const PRIMARY = '#C0392B';
  const cardBase = {
    background: '#fff',
    borderRadius: '10px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    border: '1px solid #eee',
    display: 'block',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'box-shadow 0.2s, transform 0.2s'
  };
  const Card = ({
    href,
    children
  }) => {
    const [hovered, setHovered] = React$1.useState(false);
    const style = {
      ...cardBase,
      cursor: href ? 'pointer' : 'default',
      boxShadow: hovered && href ? `0 6px 20px rgba(192,57,43,0.18)` : cardBase.boxShadow,
      transform: hovered && href ? 'translateY(-2px)' : 'none'
    };
    if (href) {
      return /*#__PURE__*/React__default.default.createElement("a", {
        href: href,
        style: style,
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false)
      }, children);
    }
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: style
    }, children);
  };
  const Label = ({
    children
  }) => /*#__PURE__*/React__default.default.createElement("p", {
    style: {
      fontSize: '13px',
      color: '#999',
      margin: '6px 0 0',
      letterSpacing: '0.5px',
      textTransform: 'uppercase'
    }
  }, children);
  const Title = ({
    children
  }) => /*#__PURE__*/React__default.default.createElement("h2", {
    style: {
      fontSize: '17px',
      fontWeight: '600',
      color: PRIMARY,
      margin: '0 0 12px'
    }
  }, children);
  const Dashboard = () => {
    const [count, setCount] = React$1.useState(null);
    React$1.useEffect(() => {
      fetch('/admin/api/resources/Exhibit/actions/list?perPage=1').then(res => res.json()).then(data => setCount(data?.meta?.total ?? '—')).catch(() => setCount('—'));
    }, []);
    return /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        padding: '40px',
        maxWidth: '820px'
      }
    }, /*#__PURE__*/React__default.default.createElement("h1", {
      style: {
        fontSize: '22px',
        fontWeight: '600',
        color: '#333',
        marginBottom: '32px'
      }
    }, "Dashboard"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px'
      }
    }, /*#__PURE__*/React__default.default.createElement(Card, null, /*#__PURE__*/React__default.default.createElement(Title, null, "Total Exhibits"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: '52px',
        fontWeight: '700',
        color: '#333',
        lineHeight: 1
      }
    }, count === null ? '...' : count), /*#__PURE__*/React__default.default.createElement(Label, null, "exhibits in the system")), /*#__PURE__*/React__default.default.createElement(Card, {
      href: "/admin/resources/Exhibit/actions/new"
    }, /*#__PURE__*/React__default.default.createElement(Title, null, "Create New"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: '52px',
        fontWeight: '700',
        color: '#ddd',
        lineHeight: 1
      }
    }, "+"), /*#__PURE__*/React__default.default.createElement(Label, null, "add a new exhibit")), /*#__PURE__*/React__default.default.createElement(Card, {
      href: "/admin/resources/Exhibit/actions/list"
    }, /*#__PURE__*/React__default.default.createElement(Title, null, "Manage Exhibits"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: '52px',
        fontWeight: '700',
        color: '#ddd',
        lineHeight: 1
      }
    }, "="), /*#__PURE__*/React__default.default.createElement(Label, null, "view and edit all exhibits")), /*#__PURE__*/React__default.default.createElement(Card, {
      href: "/admin/logout"
    }, /*#__PURE__*/React__default.default.createElement(Title, null, "Logout"), /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        fontSize: '52px',
        fontWeight: '700',
        color: '#ddd',
        lineHeight: 1
      }
    }, "\u2190"), /*#__PURE__*/React__default.default.createElement(Label, null, "sign out of the system"))));
  };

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
      console.log("Initializing upload-image, record:", record?.params);
      let existingImages = [];

      // option 1: images field is already a proper array
      if (Array.isArray(record?.params?.images) && record.params.images.length > 0) {
        existingImages = record.params.images.map(url => ({
          file: null,
          previewUrl: url,
          isNew: false
        }));
        console.log("Loaded from images array:", existingImages);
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
          console.log("Loaded from flattened images:", existingImages);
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
      console.log("Files selected:", files.length);
      if (files.length === 0) return;

      // create a preview for each file and add to state
      // don't register files here — let the useEffect handle it after reading is done
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
          console.log("File read complete:", file.name);
          setImages(prev => {
            const newImages = [...prev, {
              file,
              previewUrl: e.target.result,
              isNew: true,
              fileSize: file.size,
              fileName: file.name
            }];
            console.log("Updated images state:", newImages.length, "images");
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
    })), !preview && !oldMarkerImage && /*#__PURE__*/React__default.default.createElement("div", {
      style: {
        color: "#999",
        fontSize: "14px",
        lineHeight: "1.6"
      }
    }, /*#__PURE__*/React__default.default.createElement("p", {
      style: {
        marginBottom: "6px"
      }
    }, "No marker uploaded yet."), /*#__PURE__*/React__default.default.createElement("p", {
      style: {
        marginBottom: "4px",
        fontWeight: "600",
        color: "#666"
      }
    }, "Requirements:"), /*#__PURE__*/React__default.default.createElement("ul", {
      style: {
        margin: "0",
        paddingLeft: "18px"
      }
    }, /*#__PURE__*/React__default.default.createElement("li", null, "Each exhibit must have a ", /*#__PURE__*/React__default.default.createElement("strong", null, "unique"), " marker \u2014 no two exhibits can share the same image."), /*#__PURE__*/React__default.default.createElement("li", null, "Use images that are ", /*#__PURE__*/React__default.default.createElement("strong", null, "rich in detail and texture"), ". Avoid plain colors, simple shapes, or repetitive patterns."), /*#__PURE__*/React__default.default.createElement("li", null, "Avoid ", /*#__PURE__*/React__default.default.createElement("strong", null, "symmetrical"), " images \u2014 Vuforia struggles with them."), /*#__PURE__*/React__default.default.createElement("li", null, "Recommended minimum size: ", /*#__PURE__*/React__default.default.createElement("strong", null, "320 \xD7 320 px"), "."), /*#__PURE__*/React__default.default.createElement("li", null, "After uploading, check the tracking rating on the exhibit detail page \u2014 aim for ", /*#__PURE__*/React__default.default.createElement("strong", null, "3 stars or above"), "."))));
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

  // the main component
  const ShowImageBase = ({
    record,
    fieldName,
    title,
    color = '#3f51b5',
    emptyText = 'No images available'
  }) => {
    const urls = extractArray(record?.params, fieldName);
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
    }, emptyText) : /*#__PURE__*/React__default.default.createElement(CarouselMode, {
      urls: urls
    }));
  };
  const ShowImages = props => /*#__PURE__*/React__default.default.createElement(ShowImageBase, _extends({}, props, {
    fieldName: "images",
    title: "Images",
    color: "#3f51b5"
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
    return date.toLocaleString({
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
  AdminJS.UserComponents.Dashboard = Dashboard;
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9jb21wb25lbnRzL2Rhc2hib2FyZC9pbmRleC5qc3giLCIuLi9jb21wb25lbnRzL3VwbG9hZC9pbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3VwbG9hZC9tYXJrZXIuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL1Nob3dJbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3Nob3cvbWFya2VyLmpzeCIsIi4uL2NvbXBvbmVudHMvY29yZS9TaG93RmllbGQuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL0VkaXRGaWVsZC5qc3giLCJlbnRyeS5qcyJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUsIHVzZUVmZmVjdCB9IGZyb20gJ3JlYWN0J1xyXG5cclxuY29uc3QgUFJJTUFSWSA9ICcjQzAzOTJCJ1xyXG5cclxuY29uc3QgY2FyZEJhc2UgPSB7XHJcbiAgYmFja2dyb3VuZDogJyNmZmYnLFxyXG4gIGJvcmRlclJhZGl1czogJzEwcHgnLFxyXG4gIHBhZGRpbmc6ICczMnB4JyxcclxuICBib3hTaGFkb3c6ICcwIDJweCA4cHggcmdiYSgwLDAsMCwwLjA4KScsXHJcbiAgYm9yZGVyOiAnMXB4IHNvbGlkICNlZWUnLFxyXG4gIGRpc3BsYXk6ICdibG9jaycsXHJcbiAgdGV4dERlY29yYXRpb246ICdub25lJyxcclxuICBjb2xvcjogJ2luaGVyaXQnLFxyXG4gIHRyYW5zaXRpb246ICdib3gtc2hhZG93IDAuMnMsIHRyYW5zZm9ybSAwLjJzJyxcclxufVxyXG5cclxuY29uc3QgQ2FyZCA9ICh7IGhyZWYsIGNoaWxkcmVuIH0pID0+IHtcclxuICBjb25zdCBbaG92ZXJlZCwgc2V0SG92ZXJlZF0gPSB1c2VTdGF0ZShmYWxzZSlcclxuICBjb25zdCBzdHlsZSA9IHtcclxuICAgIC4uLmNhcmRCYXNlLFxyXG4gICAgY3Vyc29yOiBocmVmID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnLFxyXG4gICAgYm94U2hhZG93OiBob3ZlcmVkICYmIGhyZWYgPyBgMCA2cHggMjBweCByZ2JhKDE5Miw1Nyw0MywwLjE4KWAgOiBjYXJkQmFzZS5ib3hTaGFkb3csXHJcbiAgICB0cmFuc2Zvcm06IGhvdmVyZWQgJiYgaHJlZiA/ICd0cmFuc2xhdGVZKC0ycHgpJyA6ICdub25lJyxcclxuICB9XHJcbiAgaWYgKGhyZWYpIHtcclxuICAgIHJldHVybiAoXHJcbiAgICAgIDxhIGhyZWY9e2hyZWZ9IHN0eWxlPXtzdHlsZX1cclxuICAgICAgICBvbk1vdXNlRW50ZXI9eygpID0+IHNldEhvdmVyZWQodHJ1ZSl9XHJcbiAgICAgICAgb25Nb3VzZUxlYXZlPXsoKSA9PiBzZXRIb3ZlcmVkKGZhbHNlKX0+XHJcbiAgICAgICAge2NoaWxkcmVufVxyXG4gICAgICA8L2E+XHJcbiAgICApXHJcbiAgfVxyXG4gIHJldHVybiA8ZGl2IHN0eWxlPXtzdHlsZX0+e2NoaWxkcmVufTwvZGl2PlxyXG59XHJcblxyXG5jb25zdCBMYWJlbCA9ICh7IGNoaWxkcmVuIH0pID0+IChcclxuICA8cCBzdHlsZT17eyBmb250U2l6ZTogJzEzcHgnLCBjb2xvcjogJyM5OTknLCBtYXJnaW46ICc2cHggMCAwJywgbGV0dGVyU3BhY2luZzogJzAuNXB4JywgdGV4dFRyYW5zZm9ybTogJ3VwcGVyY2FzZScgfX0+XHJcbiAgICB7Y2hpbGRyZW59XHJcbiAgPC9wPlxyXG4pXHJcblxyXG5jb25zdCBUaXRsZSA9ICh7IGNoaWxkcmVuIH0pID0+IChcclxuICA8aDIgc3R5bGU9e3sgZm9udFNpemU6ICcxN3B4JywgZm9udFdlaWdodDogJzYwMCcsIGNvbG9yOiBQUklNQVJZLCBtYXJnaW46ICcwIDAgMTJweCcgfX0+XHJcbiAgICB7Y2hpbGRyZW59XHJcbiAgPC9oMj5cclxuKVxyXG5cclxuY29uc3QgRGFzaGJvYXJkID0gKCkgPT4ge1xyXG4gIGNvbnN0IFtjb3VudCwgc2V0Q291bnRdID0gdXNlU3RhdGUobnVsbClcclxuXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGZldGNoKCcvYWRtaW4vYXBpL3Jlc291cmNlcy9FeGhpYml0L2FjdGlvbnMvbGlzdD9wZXJQYWdlPTEnKVxyXG4gICAgICAudGhlbihyZXMgPT4gcmVzLmpzb24oKSlcclxuICAgICAgLnRoZW4oZGF0YSA9PiBzZXRDb3VudChkYXRhPy5tZXRhPy50b3RhbCA/PyAn4oCUJykpXHJcbiAgICAgIC5jYXRjaCgoKSA9PiBzZXRDb3VudCgn4oCUJykpXHJcbiAgfSwgW10pXHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IHBhZGRpbmc6ICc0MHB4JywgbWF4V2lkdGg6ICc4MjBweCcgfX0+XHJcbiAgICAgIDxoMSBzdHlsZT17eyBmb250U2l6ZTogJzIycHgnLCBmb250V2VpZ2h0OiAnNjAwJywgY29sb3I6ICcjMzMzJywgbWFyZ2luQm90dG9tOiAnMzJweCcgfX0+XHJcbiAgICAgICAgRGFzaGJvYXJkXHJcbiAgICAgIDwvaDE+XHJcbiAgICAgIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2dyaWQnLCBncmlkVGVtcGxhdGVDb2x1bW5zOiAnMWZyIDFmcicsIGdhcDogJzI0cHgnIH19PlxyXG5cclxuICAgICAgICB7LyogVG90YWwgRXhoaWJpdHMgKi99XHJcbiAgICAgICAgPENhcmQ+XHJcbiAgICAgICAgICA8VGl0bGU+VG90YWwgRXhoaWJpdHM8L1RpdGxlPlxyXG4gICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogJzUycHgnLCBmb250V2VpZ2h0OiAnNzAwJywgY29sb3I6ICcjMzMzJywgbGluZUhlaWdodDogMSB9fT5cclxuICAgICAgICAgICAge2NvdW50ID09PSBudWxsID8gJy4uLicgOiBjb3VudH1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgPExhYmVsPmV4aGliaXRzIGluIHRoZSBzeXN0ZW08L0xhYmVsPlxyXG4gICAgICAgIDwvQ2FyZD5cclxuXHJcbiAgICAgICAgey8qIENyZWF0ZSBOZXcgKi99XHJcbiAgICAgICAgPENhcmQgaHJlZj1cIi9hZG1pbi9yZXNvdXJjZXMvRXhoaWJpdC9hY3Rpb25zL25ld1wiPlxyXG4gICAgICAgICAgPFRpdGxlPkNyZWF0ZSBOZXc8L1RpdGxlPlxyXG4gICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogJzUycHgnLCBmb250V2VpZ2h0OiAnNzAwJywgY29sb3I6ICcjZGRkJywgbGluZUhlaWdodDogMSB9fT4rPC9kaXY+XHJcbiAgICAgICAgICA8TGFiZWw+YWRkIGEgbmV3IGV4aGliaXQ8L0xhYmVsPlxyXG4gICAgICAgIDwvQ2FyZD5cclxuXHJcbiAgICAgICAgey8qIE1hbmFnZSBFeGhpYml0cyAqL31cclxuICAgICAgICA8Q2FyZCBocmVmPVwiL2FkbWluL3Jlc291cmNlcy9FeGhpYml0L2FjdGlvbnMvbGlzdFwiPlxyXG4gICAgICAgICAgPFRpdGxlPk1hbmFnZSBFeGhpYml0czwvVGl0bGU+XHJcbiAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAnNTJweCcsIGZvbnRXZWlnaHQ6ICc3MDAnLCBjb2xvcjogJyNkZGQnLCBsaW5lSGVpZ2h0OiAxIH19Pj08L2Rpdj5cclxuICAgICAgICAgIDxMYWJlbD52aWV3IGFuZCBlZGl0IGFsbCBleGhpYml0czwvTGFiZWw+XHJcbiAgICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgICB7LyogTG9nb3V0ICovfVxyXG4gICAgICAgIDxDYXJkIGhyZWY9XCIvYWRtaW4vbG9nb3V0XCI+XHJcbiAgICAgICAgICA8VGl0bGU+TG9nb3V0PC9UaXRsZT5cclxuICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZm9udFNpemU6ICc1MnB4JywgZm9udFdlaWdodDogJzcwMCcsIGNvbG9yOiAnI2RkZCcsIGxpbmVIZWlnaHQ6IDEgfX0+JmxhcnI7PC9kaXY+XHJcbiAgICAgICAgICA8TGFiZWw+c2lnbiBvdXQgb2YgdGhlIHN5c3RlbTwvTGFiZWw+XHJcbiAgICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgPC9kaXY+XHJcbiAgICA8L2Rpdj5cclxuICApXHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IERhc2hib2FyZFxyXG4iLCIvL3VwbG9hZC1pbWFnZS5qc3hcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlLCB1c2VFZmZlY3QsIHVzZVJlZiB9IGZyb20gXCJyZWFjdFwiO1xyXG5cclxuLy8gZm9ybWF0IGJ5dGVzIHRvIGEgcmVhZGFibGUgc2l6ZSBzdHJpbmdcclxuY29uc3QgZm9ybWF0RmlsZVNpemUgPSAoYnl0ZXMpID0+IHtcclxuICBpZiAoIWJ5dGVzKSByZXR1cm4gJyc7XHJcbiAgaWYgKGJ5dGVzIDwgMTAyNCkgcmV0dXJuIGJ5dGVzICsgJyBCJztcclxuICBpZiAoYnl0ZXMgPCAxMDI0ICogMTAyNCkgcmV0dXJuIChieXRlcyAvIDEwMjQpLnRvRml4ZWQoMSkgKyAnIEtCJztcclxuICByZXR1cm4gKGJ5dGVzIC8gKDEwMjQgKiAxMDI0KSkudG9GaXhlZCgxKSArICcgTUInO1xyXG59O1xyXG5cclxuY29uc3QgVXBsb2FkSW1hZ2UgPSAocHJvcHMpID0+IHtcclxuICBjb25zdCB7IG9uQ2hhbmdlLCBwcm9wZXJ0eSwgcmVjb3JkIH0gPSBwcm9wcztcclxuXHJcbiAgLy8gaG9sZHMgYWxsIGltYWdlcyDigJQgYm90aCBleGlzdGluZyBhbmQgbmV3bHkgcGlja2VkIG9uZXNcclxuICAvLyBlYWNoIGl0ZW06IHsgZmlsZSwgcHJldmlld1VybCwgaXNOZXcsIGZpbGVTaXplIH1cclxuICBjb25zdCBbaW1hZ2VzLCBzZXRJbWFnZXNdID0gdXNlU3RhdGUoW10pO1xyXG4gIGNvbnN0IFtkZWxldGVkSW1hZ2VVcmxzLCBzZXREZWxldGVkSW1hZ2VVcmxzXSA9IHVzZVN0YXRlKFtdKTtcclxuICBjb25zdCBbaW5pdGlhbGl6ZWQsIHNldEluaXRpYWxpemVkXSA9IHVzZVN0YXRlKGZhbHNlKTtcclxuXHJcbiAgLy8gc3RvcmUgb25DaGFuZ2UgaW4gYSByZWYgc28gdXNlRWZmZWN0IGRvZXNuJ3QgcmUtcnVuIHdoZW4gaXQgY2hhbmdlc1xyXG4gIGNvbnN0IG9uQ2hhbmdlUmVmID0gdXNlUmVmKG9uQ2hhbmdlKTtcclxuICBvbkNoYW5nZVJlZi5jdXJyZW50ID0gb25DaGFuZ2U7XHJcblxyXG4gIC8vIG9uIG1vdW50LCBsb2FkIGV4aXN0aW5nIGltYWdlcyBmcm9tIHJlY29yZFxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBpZiAoaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICBjb25zb2xlLmxvZyhcIkluaXRpYWxpemluZyB1cGxvYWQtaW1hZ2UsIHJlY29yZDpcIiwgcmVjb3JkPy5wYXJhbXMpO1xyXG5cclxuICAgIGxldCBleGlzdGluZ0ltYWdlcyA9IFtdO1xyXG5cclxuICAgIC8vIG9wdGlvbiAxOiBpbWFnZXMgZmllbGQgaXMgYWxyZWFkeSBhIHByb3BlciBhcnJheVxyXG4gICAgaWYgKEFycmF5LmlzQXJyYXkocmVjb3JkPy5wYXJhbXM/LmltYWdlcykgJiYgcmVjb3JkLnBhcmFtcy5pbWFnZXMubGVuZ3RoID4gMCkge1xyXG4gICAgICBleGlzdGluZ0ltYWdlcyA9IHJlY29yZC5wYXJhbXMuaW1hZ2VzLm1hcCgodXJsKSA9PiAoe1xyXG4gICAgICAgIGZpbGU6IG51bGwsXHJcbiAgICAgICAgcHJldmlld1VybDogdXJsLFxyXG4gICAgICAgIGlzTmV3OiBmYWxzZSxcclxuICAgICAgfSkpO1xyXG4gICAgICBjb25zb2xlLmxvZyhcIkxvYWRlZCBmcm9tIGltYWdlcyBhcnJheTpcIiwgZXhpc3RpbmdJbWFnZXMpO1xyXG4gICAgfSBlbHNlIHtcclxuICAgICAgLy8gb3B0aW9uIDI6IGltYWdlcyBzdG9yZWQgYXMgZmxhdHRlbmVkIGtleXMgbGlrZSBpbWFnZXMuMCwgaW1hZ2VzLjFcclxuICAgICAgbGV0IGkgPSAwO1xyXG4gICAgICB3aGlsZSAocmVjb3JkPy5wYXJhbXM/LltgaW1hZ2VzLiR7aX1gXSkge1xyXG4gICAgICAgIGV4aXN0aW5nSW1hZ2VzLnB1c2goe1xyXG4gICAgICAgICAgZmlsZTogbnVsbCxcclxuICAgICAgICAgIHByZXZpZXdVcmw6IHJlY29yZC5wYXJhbXNbYGltYWdlcy4ke2l9YF0sXHJcbiAgICAgICAgICBpc05ldzogZmFsc2UsXHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgaSsrO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBpZiAoZXhpc3RpbmdJbWFnZXMubGVuZ3RoID4gMCkge1xyXG4gICAgICAgIGNvbnNvbGUubG9nKFwiTG9hZGVkIGZyb20gZmxhdHRlbmVkIGltYWdlczpcIiwgZXhpc3RpbmdJbWFnZXMpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgc2V0SW1hZ2VzKGV4aXN0aW5nSW1hZ2VzKTtcclxuICAgIHNldEluaXRpYWxpemVkKHRydWUpO1xyXG4gIH0sIFtyZWNvcmQsIGluaXRpYWxpemVkXSk7XHJcblxyXG4gIC8vIHdoZW5ldmVyIGltYWdlcyBjaGFuZ2VzLCBzeW5jIGRhdGEgYmFjayB0byBBZG1pbkpTXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGlmICghaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICAvLyBidWlsZCB0aGUgZGF0YSBvYmplY3QgdG8gc2VuZCB0byB0aGUgYmFja2VuZFxyXG4gICAgY29uc3QgaW1hZ2VzRGF0YSA9IGltYWdlcy5tYXAoKGltZykgPT4gKHtcclxuICAgICAgdXJsOiBpbWcuaXNOZXcgPyBcIlwiIDogaW1nLnByZXZpZXdVcmwsXHJcbiAgICAgIGlzTmV3OiBpbWcuaXNOZXcsXHJcbiAgICB9KSk7XHJcblxyXG4gICAgY29uc3QganNvbkRhdGEgPSBKU09OLnN0cmluZ2lmeShpbWFnZXNEYXRhKTtcclxuICAgIGNvbnNvbGUubG9nKFwi8J+TuCBTeW5jaW5nIGltYWdlc0RhdGE6XCIsIGpzb25EYXRhKTtcclxuXHJcbiAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAvLyBwYXNzIGltYWdlcyBtZXRhZGF0YSBhcyBhIEpTT04gc3RyaW5nXHJcbiAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJpbWFnZXNEYXRhXCIsIGpzb25EYXRhKTtcclxuXHJcbiAgICAgIC8vIHJlZ2lzdGVyIGVhY2ggbmV3IGZpbGUgd2l0aCBpdHMgaW5kZXggc28gc2VydmVyIGdldHMgdXBsb2FkSW1hZ2VzLjAsIHVwbG9hZEltYWdlcy4xLCBldGMuXHJcbiAgICAgIC8vIGluZGV4IHN0YXlzIHNlcXVlbnRpYWwgZXZlbiBhZnRlciBkZWxldGlvbnMg4oCUIG5vIGdhcHNcclxuICAgICAgY29uc3QgbmV3SW1hZ2VzID0gaW1hZ2VzLmZpbHRlcigoaW1nKSA9PiBpbWcuaXNOZXcpO1xyXG4gICAgICBuZXdJbWFnZXMuZm9yRWFjaCgoaW1nLCBpKSA9PiB7XHJcbiAgICAgICAgaWYgKGltZy5maWxlKSB7XHJcbiAgICAgICAgICBvbkNoYW5nZVJlZi5jdXJyZW50KGAke3Byb3BlcnR5LnBhdGh9LiR7aX1gLCBpbWcuZmlsZSk7XHJcbiAgICAgICAgfVxyXG4gICAgICB9KTtcclxuICAgIH1cclxuICB9LCBbaW1hZ2VzLCBpbml0aWFsaXplZF0pO1xyXG5cclxuICAvLyBoYW5kbGUgZmlsZSBpbnB1dCBjaGFuZ2VcclxuICBjb25zdCBoYW5kbGVDaGFuZ2UgPSAoZXZlbnQpID0+IHtcclxuICAgIGNvbnN0IGZpbGVzID0gQXJyYXkuZnJvbShldmVudC50YXJnZXQuZmlsZXMpO1xyXG4gICAgY29uc29sZS5sb2coXCJGaWxlcyBzZWxlY3RlZDpcIiwgZmlsZXMubGVuZ3RoKTtcclxuXHJcbiAgICBpZiAoZmlsZXMubGVuZ3RoID09PSAwKSByZXR1cm47XHJcblxyXG4gICAgLy8gY3JlYXRlIGEgcHJldmlldyBmb3IgZWFjaCBmaWxlIGFuZCBhZGQgdG8gc3RhdGVcclxuICAgIC8vIGRvbid0IHJlZ2lzdGVyIGZpbGVzIGhlcmUg4oCUIGxldCB0aGUgdXNlRWZmZWN0IGhhbmRsZSBpdCBhZnRlciByZWFkaW5nIGlzIGRvbmVcclxuICAgIGZpbGVzLmZvckVhY2goKGZpbGUpID0+IHtcclxuICAgICAgY29uc3QgcmVhZGVyID0gbmV3IEZpbGVSZWFkZXIoKTtcclxuICAgICAgcmVhZGVyLm9ubG9hZCA9IChlKSA9PiB7XHJcbiAgICAgICAgY29uc29sZS5sb2coXCJGaWxlIHJlYWQgY29tcGxldGU6XCIsIGZpbGUubmFtZSk7XHJcbiAgICAgICAgc2V0SW1hZ2VzKChwcmV2KSA9PiB7XHJcbiAgICAgICAgICBjb25zdCBuZXdJbWFnZXMgPSBbXHJcbiAgICAgICAgICAgIC4uLnByZXYsXHJcbiAgICAgICAgICAgIHtcclxuICAgICAgICAgICAgICBmaWxlLFxyXG4gICAgICAgICAgICAgIHByZXZpZXdVcmw6IGUudGFyZ2V0LnJlc3VsdCxcclxuICAgICAgICAgICAgICBpc05ldzogdHJ1ZSxcclxuICAgICAgICAgICAgICBmaWxlU2l6ZTogZmlsZS5zaXplLFxyXG4gICAgICAgICAgICAgIGZpbGVOYW1lOiBmaWxlLm5hbWUsXHJcbiAgICAgICAgICAgIH0sXHJcbiAgICAgICAgICBdO1xyXG4gICAgICAgICAgY29uc29sZS5sb2coXCJVcGRhdGVkIGltYWdlcyBzdGF0ZTpcIiwgbmV3SW1hZ2VzLmxlbmd0aCwgXCJpbWFnZXNcIik7XHJcbiAgICAgICAgICByZXR1cm4gbmV3SW1hZ2VzO1xyXG4gICAgICAgIH0pO1xyXG4gICAgICB9O1xyXG4gICAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICAgIH0pO1xyXG5cclxuICAgIC8vIHJlc2V0IGlucHV0IHNvIHRoZSBzYW1lIGZpbGUgY2FuIGJlIHBpY2tlZCBhZ2FpblxyXG4gICAgZXZlbnQudGFyZ2V0LnZhbHVlID0gXCJcIjtcclxuICB9O1xyXG5cclxuICAvLyBoYW5kbGUgaW1hZ2UgZGVsZXRpb25cclxuICBjb25zdCBoYW5kbGVEZWxldGVJbWFnZSA9IChpbmRleCkgPT4ge1xyXG4gICAgY29uc3QgaW1hZ2VUb0RlbGV0ZSA9IGltYWdlc1tpbmRleF07XHJcblxyXG4gICAgaWYgKCFpbWFnZVRvRGVsZXRlLmlzTmV3KSB7XHJcbiAgICAgIC8vIGV4aXN0aW5nIGltYWdlIOKAlCB0cmFjayB0aGUgVVJMIHNvIHdlIGNhbiBkZWxldGUgaXQgZnJvbSBDbG91ZGluYXJ5IGxhdGVyXHJcbiAgICAgIGNvbnN0IG5ld0RlbGV0ZWRVcmxzID0gWy4uLmRlbGV0ZWRJbWFnZVVybHMsIGltYWdlVG9EZWxldGUucHJldmlld1VybF07XHJcbiAgICAgIHNldERlbGV0ZWRJbWFnZVVybHMobmV3RGVsZXRlZFVybHMpO1xyXG4gICAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJkZWxldGVkSW1hZ2VVcmxzXCIsIG5ld0RlbGV0ZWRVcmxzLmpvaW4oXCJ8fHxcIikpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8gcmVtb3ZlIGZyb20gc3RhdGVcclxuICAgIHNldEltYWdlcygocHJldikgPT4gcHJldi5maWx0ZXIoKF8sIGkpID0+IGkgIT09IGluZGV4KSk7XHJcbiAgfTtcclxuXHJcbiAgLy8gc3BsaXQgaW50byBleGlzdGluZyB2cyBuZXdseSBhZGRlZFxyXG4gIGNvbnN0IGV4aXN0aW5nSW1hZ2VzID0gaW1hZ2VzLmZpbHRlcigoaW1nKSA9PiAhaW1nLmlzTmV3KTtcclxuICBjb25zdCBuZXdJbWFnZXMgPSBpbWFnZXMuZmlsdGVyKChpbWcpID0+IGltZy5pc05ldyk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogXCIyNHB4XCIgfX0+XHJcbiAgICAgIDxsYWJlbFxyXG4gICAgICAgIGh0bWxGb3I9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiBcIjYwMFwiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEycHhcIixcclxuICAgICAgICAgIGNvbG9yOiBcIiMzMzNcIixcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IFwiNHB4IHNvbGlkICMzZjUxYjVcIixcclxuICAgICAgICAgIHBhZGRpbmdMZWZ0OiBcIjEycHhcIixcclxuICAgICAgICB9fVxyXG4gICAgICA+XHJcbiAgICAgICAge3Byb3BlcnR5LmxhYmVsIHx8IFwiVXBsb2FkIEltYWdlc1wifVxyXG4gICAgICA8L2xhYmVsPlxyXG5cclxuICAgICAgey8qIHVwbG9hZCBidXR0b24gKi99XHJcbiAgICAgIDxsYWJlbFxyXG4gICAgICAgIGh0bWxGb3I9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBwYWRkaW5nOiBcIjZweCAxMnB4XCIsXHJcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IFwiIzNmNTFiNVwiLFxyXG4gICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgIGJvcmRlclJhZGl1czogXCI0cHhcIixcclxuICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEwcHhcIixcclxuICAgICAgICB9fVxyXG4gICAgICA+XHJcbiAgICAgICAgQ2hvb3NlIEZpbGVzXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1pbWFnZVwiXHJcbiAgICAgICAgdHlwZT1cImZpbGVcIlxyXG4gICAgICAgIG11bHRpcGxlXHJcbiAgICAgICAgYWNjZXB0PVwiaW1hZ2UvKlwiXHJcbiAgICAgICAgb25DaGFuZ2U9e2hhbmRsZUNoYW5nZX1cclxuICAgICAgICBzdHlsZT17eyBkaXNwbGF5OiBcIm5vbmVcIiB9fVxyXG4gICAgICAvPlxyXG5cclxuICAgICAgey8qIHNpemUgbGltaXQgd2FybmluZyAqL31cclxuICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgIGZvbnRTaXplOiBcIjEycHhcIixcclxuICAgICAgICBjb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEwcHhcIlxyXG4gICAgICB9fT5cclxuICAgICAgICAqIEltYWdlIHNpemUgbXVzdCBub3QgZXhjZWVkIDEwTUJcclxuICAgICAgPC9kaXY+XHJcblxyXG4gICAgICB7LyogZXhpc3RpbmcgaW1hZ2VzICovfVxyXG4gICAgICB7ZXhpc3RpbmdJbWFnZXMubGVuZ3RoID4gMCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiMTBweFwiIH19PlxyXG4gICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICBzdHlsZT17eyBmb250U2l6ZTogXCIxMnB4XCIsIGNvbG9yOiBcIiM2NjZcIiwgbWFyZ2luQm90dG9tOiBcIjVweFwiIH19XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIEN1cnJlbnQgSW1hZ2VzOlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgZGlzcGxheTogXCJmbGV4XCIsXHJcbiAgICAgICAgICAgICAgZ2FwOiBcIjEwcHhcIixcclxuICAgICAgICAgICAgICBmbGV4V3JhcDogXCJ3cmFwXCIsXHJcbiAgICAgICAgICAgICAgYWxpZ25JdGVtczogXCJmbGV4LXN0YXJ0XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIHtleGlzdGluZ0ltYWdlcy5tYXAoKGltZywgaSkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGdsb2JhbEluZGV4ID0gaW1hZ2VzLmZpbmRJbmRleCgoeCkgPT4geCA9PT0gaW1nKTtcclxuICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICBrZXk9e2BvbGQtJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwicmVsYXRpdmVcIixcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgICAgICAgICAgc3JjPXtpbWcucHJldmlld1VybH1cclxuICAgICAgICAgICAgICAgICAgICBhbHQ9e2BPbGQgJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICAgIGhlaWdodDogXCIxMjBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiYXV0b1wiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyOiBcIjFweCBzb2xpZCAjZGRkXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZURlbGV0ZUltYWdlKGdsb2JhbEluZGV4KX1cclxuICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHJpZ2h0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6IFwibm9uZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjUwJVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgaGVpZ2h0OiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBqdXN0aWZ5Q29udGVudDogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6IFwiMFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgbGluZUhlaWdodDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIkRlbGV0ZSB0aGlzIGltYWdlXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHhcclxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICApO1xyXG4gICAgICAgICAgICB9KX1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIHByZXZpZXcgb2YgbmV3bHkgYWRkZWQgaW1hZ2VzICovfVxyXG4gICAgICB7bmV3SW1hZ2VzLmxlbmd0aCA+IDAgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIHN0eWxlPXt7IGZvbnRTaXplOiBcIjEycHhcIiwgY29sb3I6IFwiIzY2NlwiLCBtYXJnaW5Cb3R0b206IFwiNXB4XCIgfX1cclxuICAgICAgICAgID5cclxuICAgICAgICAgICAgTmV3IEltYWdlcyB0byBVcGxvYWQ6XHJcbiAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICBnYXA6IFwiMTBweFwiLFxyXG4gICAgICAgICAgICAgIGZsZXhXcmFwOiBcIndyYXBcIixcclxuICAgICAgICAgICAgICBhbGlnbkl0ZW1zOiBcImZsZXgtc3RhcnRcIixcclxuICAgICAgICAgICAgfX1cclxuICAgICAgICAgID5cclxuICAgICAgICAgICAge25ld0ltYWdlcy5tYXAoKGltZywgaSkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGdsb2JhbEluZGV4ID0gaW1hZ2VzLmZpbmRJbmRleCgoeCkgPT4geCA9PT0gaW1nKTtcclxuICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICBrZXk9e2BuZXctJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwicmVsYXRpdmVcIixcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgICAgICAgICAgc3JjPXtpbWcucHJldmlld1VybH1cclxuICAgICAgICAgICAgICAgICAgICBhbHQ9e2BQcmV2aWV3ICR7aX1gfVxyXG4gICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICBoZWlnaHQ6IFwiMTIwcHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHdpZHRoOiBcImF1dG9cIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJvcmRlcjogXCIycHggc29saWQgIzRjYWY1MFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogXCJibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgICAgICAgIHsvKiBmaWxlIHNpemUgYmFkZ2UgKi99XHJcbiAgICAgICAgICAgICAgICAgIHtpbWcuZmlsZVNpemUgJiYgKFxyXG4gICAgICAgICAgICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHBvc2l0aW9uOiBcImFic29sdXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgbGVmdDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBpbWcuZmlsZVNpemUgPiAxMCAqIDEwMjQgKiAxMDI0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPyBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDogXCJyZ2JhKDAsIDAsIDAsIDAuNilcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgcGFkZGluZzogXCIycHggNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGJvcmRlclJhZGl1czogXCI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgZm9udFNpemU6IFwiMTBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgICB7Zm9ybWF0RmlsZVNpemUoaW1nLmZpbGVTaXplKX1cclxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgKX1cclxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZURlbGV0ZUltYWdlKGdsb2JhbEluZGV4KX1cclxuICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHJpZ2h0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6IFwibm9uZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjUwJVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgaGVpZ2h0OiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBqdXN0aWZ5Q29udGVudDogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6IFwiMFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgbGluZUhlaWdodDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlJlbW92ZSB0aGlzIGltYWdlXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHhcclxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICApO1xyXG4gICAgICAgICAgICB9KX1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBVcGxvYWRJbWFnZTtcclxuIiwiLy91cGxvYWQtbWFya2VyLmpzeFxyXG4vLyBzaW5nbGUgbWFya2VyIGltYWdlIHVwbG9hZFxyXG5pbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUgfSBmcm9tIFwicmVhY3RcIjtcclxuXHJcbmNvbnN0IFVwbG9hZE1hcmtlciA9IChwcm9wcykgPT4ge1xyXG4gIGNvbnN0IHsgb25DaGFuZ2UsIHByb3BlcnR5LCByZWNvcmQgfSA9IHByb3BzO1xyXG5cclxuICBjb25zdCBbcHJldmlldywgc2V0UHJldmlld10gPSB1c2VTdGF0ZShudWxsKTsgLy8gbmV3bHkgc2VsZWN0ZWQgaW1hZ2UgcHJldmlld1xyXG5cclxuICAvLyBnZXQgdGhlIGV4aXN0aW5nIG1hcmtlciBVUkwgZm9yIHRoZSBlZGl0IHBhZ2VcclxuICBjb25zdCBvbGRNYXJrZXJJbWFnZSA9IHJlY29yZD8ucGFyYW1zPy5tYXJrZXJJbWFnZVVybCB8fCBudWxsO1xyXG5cclxuICBjb25zdCBoYW5kbGVDaGFuZ2UgPSAoZXZlbnQpID0+IHtcclxuICAgIGNvbnN0IGZpbGUgPSBldmVudC50YXJnZXQuZmlsZXNbMF07IC8vIG9ubHkgdGFrZSB0aGUgZmlyc3QgZmlsZVxyXG5cclxuICAgIGlmICghZmlsZSkgcmV0dXJuO1xyXG5cclxuICAgIC8vIHRlbGwgQWRtaW5KUyBhYm91dCB0aGUgZmlsZSDigJQgbmVlZHMgdG8gYmUgaW4gYXJyYXkgZm9ybWF0XHJcbiAgICBpZiAob25DaGFuZ2UpIHtcclxuICAgICAgb25DaGFuZ2UocHJvcGVydHkucGF0aCwgW2ZpbGVdKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBnZW5lcmF0ZSBwcmV2aWV3XHJcbiAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xyXG4gICAgcmVhZGVyLm9ubG9hZCA9IChlKSA9PiB7XHJcbiAgICAgIHNldFByZXZpZXcoZS50YXJnZXQucmVzdWx0KTtcclxuICAgIH07XHJcbiAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiMjRweFwiIH19PlxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIGRpc3BsYXk6IFwiYmxvY2tcIixcclxuICAgICAgICAgIGZvbnRTaXplOiBcIjE2cHhcIixcclxuICAgICAgICAgIGZvbnRXZWlnaHQ6IFwiNjAwXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTJweFwiLFxyXG4gICAgICAgICAgY29sb3I6IFwiIzMzM1wiLFxyXG4gICAgICAgICAgYm9yZGVyTGVmdDogXCI0cHggc29saWQgI2Y0NDMzNlwiLFxyXG4gICAgICAgICAgcGFkZGluZ0xlZnQ6IFwiMTJweFwiXHJcbiAgICAgICAgfX1cclxuICAgICAgPlxyXG4gICAgICAgIHtwcm9wZXJ0eS5sYWJlbCB8fCBcIlVwbG9hZCBNYXJrZXIgSW1hZ2VcIn1cclxuICAgICAgPC9sYWJlbD5cclxuXHJcbiAgICAgIHsvKiB1cGxvYWQgYnV0dG9uICovfVxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIHBhZGRpbmc6IFwiNnB4IDEycHhcIixcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgICBjb2xvcjogXCJ3aGl0ZVwiLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgY3Vyc29yOiBcInBvaW50ZXJcIixcclxuICAgICAgICAgIGRpc3BsYXk6IFwiaW5saW5lLWJsb2NrXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTBweFwiLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICBDaG9vc2UgTWFya2VyIEltYWdlXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1tYXJrZXJcIlxyXG4gICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICBhY2NlcHQ9XCJpbWFnZS8qXCJcclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHN0eWxlPXt7IGRpc3BsYXk6IFwibm9uZVwiIH19XHJcbiAgICAgIC8+XHJcblxyXG4gICAgICB7Lyogc2hvdyBuZXcgaW1hZ2UgcHJldmlldyBpZiBhIGZpbGUgd2FzIHNlbGVjdGVkICovfVxyXG4gICAgICB7cHJldmlldyAmJiAoXHJcbiAgICAgICAgPGRpdj5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXtwcmV2aWV3fVxyXG4gICAgICAgICAgICBhbHQ9XCJNYXJrZXIgUHJldmlld1wiXHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWF4V2lkdGg6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBtYXhIZWlnaHQ6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBib3JkZXI6IFwiMnB4IHNvbGlkICMwMDAwMDBcIixcclxuICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIG5vIG5ldyBpbWFnZSDigJQgc2hvdyB0aGUgZXhpc3Rpbmcgb25lICovfVxyXG4gICAgICB7IXByZXZpZXcgJiYgb2xkTWFya2VySW1hZ2UgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgIHNyYz17b2xkTWFya2VySW1hZ2V9XHJcbiAgICAgICAgICAgIGFsdD1cIk9sZCBNYXJrZXJcIlxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIG1heFdpZHRoOiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgbWF4SGVpZ2h0OiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyOiBcIjJweCBzb2xpZCAjY2NjXCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgLz5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuXHJcbiAgICAgIHshcHJldmlldyAmJiAhb2xkTWFya2VySW1hZ2UgJiYgKFxyXG4gICAgICAgIDxkaXYgc3R5bGU9e3sgY29sb3I6IFwiIzk5OVwiLCBmb250U2l6ZTogXCIxNHB4XCIsIGxpbmVIZWlnaHQ6IFwiMS42XCIgfX0+XHJcbiAgICAgICAgICA8cCBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiNnB4XCIgfX0+Tm8gbWFya2VyIHVwbG9hZGVkIHlldC48L3A+XHJcbiAgICAgICAgICA8cCBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiNHB4XCIsIGZvbnRXZWlnaHQ6IFwiNjAwXCIsIGNvbG9yOiBcIiM2NjZcIiB9fT5SZXF1aXJlbWVudHM6PC9wPlxyXG4gICAgICAgICAgPHVsIHN0eWxlPXt7IG1hcmdpbjogXCIwXCIsIHBhZGRpbmdMZWZ0OiBcIjE4cHhcIiB9fT5cclxuICAgICAgICAgICAgPGxpPkVhY2ggZXhoaWJpdCBtdXN0IGhhdmUgYSA8c3Ryb25nPnVuaXF1ZTwvc3Ryb25nPiBtYXJrZXIg4oCUIG5vIHR3byBleGhpYml0cyBjYW4gc2hhcmUgdGhlIHNhbWUgaW1hZ2UuPC9saT5cclxuICAgICAgICAgICAgPGxpPlVzZSBpbWFnZXMgdGhhdCBhcmUgPHN0cm9uZz5yaWNoIGluIGRldGFpbCBhbmQgdGV4dHVyZTwvc3Ryb25nPi4gQXZvaWQgcGxhaW4gY29sb3JzLCBzaW1wbGUgc2hhcGVzLCBvciByZXBldGl0aXZlIHBhdHRlcm5zLjwvbGk+XHJcbiAgICAgICAgICAgIDxsaT5Bdm9pZCA8c3Ryb25nPnN5bW1ldHJpY2FsPC9zdHJvbmc+IGltYWdlcyDigJQgVnVmb3JpYSBzdHJ1Z2dsZXMgd2l0aCB0aGVtLjwvbGk+XHJcbiAgICAgICAgICAgIDxsaT5SZWNvbW1lbmRlZCBtaW5pbXVtIHNpemU6IDxzdHJvbmc+MzIwIMOXIDMyMCBweDwvc3Ryb25nPi48L2xpPlxyXG4gICAgICAgICAgICA8bGk+QWZ0ZXIgdXBsb2FkaW5nLCBjaGVjayB0aGUgdHJhY2tpbmcgcmF0aW5nIG9uIHRoZSBleGhpYml0IGRldGFpbCBwYWdlIOKAlCBhaW0gZm9yIDxzdHJvbmc+MyBzdGFycyBvciBhYm92ZTwvc3Ryb25nPi48L2xpPlxyXG4gICAgICAgICAgPC91bD5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBVcGxvYWRNYXJrZXI7XHJcbiIsIi8vIFNob3dJbWFnZS5qc3hcclxuLy8gY2Fyb3VzZWwgaW1hZ2UgZGlzcGxheSBjb21wb25lbnRcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xyXG5cclxuLy8gcHVsbCBhcnJheSBvdXQgb2YgZmxhdHRlbmVkIHJlY29yZC5wYXJhbXNcclxuY29uc3QgZXh0cmFjdEFycmF5ID0gKHBhcmFtcywgZmllbGROYW1lKSA9PiB7XHJcbiAgaWYgKEFycmF5LmlzQXJyYXkocGFyYW1zPy5bZmllbGROYW1lXSkpIHJldHVybiBwYXJhbXNbZmllbGROYW1lXTtcclxuICBjb25zdCBhcnIgPSBbXTtcclxuICBsZXQgaSA9IDA7XHJcbiAgd2hpbGUgKHBhcmFtcz8uW2Ake2ZpZWxkTmFtZX0uJHtpfWBdKSB7XHJcbiAgICBhcnIucHVzaChwYXJhbXNbYCR7ZmllbGROYW1lfS4ke2l9YF0pO1xyXG4gICAgaSsrO1xyXG4gIH1cclxuICByZXR1cm4gYXJyO1xyXG59O1xyXG5cclxuLy8gc2hhcmVkIHRpdGxlIHN0eWxlXHJcbmNvbnN0IHRpdGxlU3R5bGUgPSAoY29sb3IpID0+ICh7XHJcbiAgZm9udFNpemU6ICcxNnB4JyxcclxuICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICBjb2xvcjogJyMzMzMnLFxyXG4gIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHtjb2xvcn1gLFxyXG4gIHBhZGRpbmdMZWZ0OiAnMTJweCcsXHJcbn0pO1xyXG5cclxuLy8gY2Fyb3VzZWwgbW9kZSDigJQgb25lIGltYWdlIGF0IGEgdGltZSB3aXRoIHByZXYvbmV4dCBidXR0b25zXHJcbmNvbnN0IENhcm91c2VsTW9kZSA9ICh7IHVybHMgfSkgPT4ge1xyXG4gIGNvbnN0IFtpbmRleCwgc2V0SW5kZXhdID0gdXNlU3RhdGUoMCk7XHJcbiAgY29uc3QgYnRuU3R5bGUgPSAoZGlzYWJsZWQpID0+ICh7XHJcbiAgICBwYWRkaW5nOiAnMTBweCAxNXB4JyxcclxuICAgIGJhY2tncm91bmRDb2xvcjogJyNlMGUwZTAnLFxyXG4gICAgYm9yZGVyOiAnbm9uZScsXHJcbiAgICBib3JkZXJSYWRpdXM6ICc0cHgnLFxyXG4gICAgY3Vyc29yOiBkaXNhYmxlZCA/ICdub3QtYWxsb3dlZCcgOiAncG9pbnRlcicsXHJcbiAgICBmb250U2l6ZTogJzIwcHgnLFxyXG4gICAgZm9udFdlaWdodDogJ2JvbGQnLFxyXG4gICAgbWluV2lkdGg6ICc0NHB4JyxcclxuICAgIG9wYWNpdHk6IGRpc2FibGVkID8gMC4zIDogMSxcclxuICB9KTtcclxuXHJcbiAgcmV0dXJuIChcclxuICAgIDw+XHJcbiAgICAgIDxkaXYgc3R5bGU9e3sgZm9udFNpemU6ICcxNHB4JywgZm9udFdlaWdodDogJzYwMCcsIGNvbG9yOiAnIzY2NicsIG1hcmdpbkJvdHRvbTogJzEycHgnIH19PlxyXG4gICAgICAgIHtpbmRleCArIDF9IC8ge3VybHMubGVuZ3RofVxyXG4gICAgICA8L2Rpdj5cclxuICAgICAgPGRpdiBzdHlsZT17eyBkaXNwbGF5OiAnZmxleCcsIGFsaWduSXRlbXM6ICdjZW50ZXInLCBqdXN0aWZ5Q29udGVudDogJ2NlbnRlcicsIGdhcDogJzEwcHgnIH19PlxyXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIHN0eWxlPXtidG5TdHlsZShpbmRleCA9PT0gMCl9IG9uQ2xpY2s9eygpID0+IHNldEluZGV4KGkgPT4gaSAtIDEpfSBkaXNhYmxlZD17aW5kZXggPT09IDB9PiZsdDs8L2J1dHRvbj5cclxuICAgICAgICA8aW1nIHNyYz17dXJsc1tpbmRleF19IGFsdD17YEltYWdlICR7aW5kZXggKyAxfWB9IHN0eWxlPXt7IG1heFdpZHRoOiAnNjAwcHgnLCBtYXhIZWlnaHQ6ICc0NTBweCcsIGJvcmRlclJhZGl1czogJzhweCcsIGJvcmRlcjogJzFweCBzb2xpZCAjZGRkJywgYm94U2hhZG93OiAnMCAycHggNHB4IHJnYmEoMCwwLDAsMC4xKScgfX0gLz5cclxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBzdHlsZT17YnRuU3R5bGUoaW5kZXggPT09IHVybHMubGVuZ3RoIC0gMSl9IG9uQ2xpY2s9eygpID0+IHNldEluZGV4KGkgPT4gaSArIDEpfSBkaXNhYmxlZD17aW5kZXggPT09IHVybHMubGVuZ3RoIC0gMX0+Jmd0OzwvYnV0dG9uPlxyXG4gICAgICA8L2Rpdj5cclxuICAgIDwvPlxyXG4gICk7XHJcbn07XHJcblxyXG4vLyB0aGUgbWFpbiBjb21wb25lbnRcclxuY29uc3QgU2hvd0ltYWdlQmFzZSA9ICh7XHJcbiAgcmVjb3JkLFxyXG4gIGZpZWxkTmFtZSxcclxuICB0aXRsZSxcclxuICBjb2xvciA9ICcjM2Y1MWI1JyxcclxuICBlbXB0eVRleHQgPSAnTm8gaW1hZ2VzIGF2YWlsYWJsZScsXHJcbn0pID0+IHtcclxuICBjb25zdCB1cmxzID0gZXh0cmFjdEFycmF5KHJlY29yZD8ucGFyYW1zLCBmaWVsZE5hbWUpO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt0aXRsZVN0eWxlKGNvbG9yKX0+e3RpdGxlfTwvaDM+XHJcbiAgICAgIHt1cmxzLmxlbmd0aCA9PT0gMCA/IChcclxuICAgICAgICA8cCBzdHlsZT17eyBjb2xvcjogJyM5OTknIH19PntlbXB0eVRleHR9PC9wPlxyXG4gICAgICApIDogKFxyXG4gICAgICAgIDxDYXJvdXNlbE1vZGUgdXJscz17dXJsc30gLz5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd0ltYWdlcyA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93SW1hZ2VCYXNlIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW1hZ2VzXCIgdGl0bGU9XCJJbWFnZXNcIiBjb2xvcj1cIiMzZjUxYjVcIiAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgU2hvd0ltYWdlQmFzZTtcclxuIiwiLy8gbWFya2VyLmpzeFxyXG4vLyBzaG93IG1hcmtlciBpbWFnZSArIGNoZWNrIGl0cyBWdWZvcmlhIHRyYWNraW5nIHJhdGluZ1xyXG5pbXBvcnQgeyB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcclxuXHJcbmNvbnN0IFNob3dNYXJrZXIgPSAoeyByZWNvcmQgfSkgPT4ge1xyXG4gIGNvbnN0IFtyYXRpbmcsIHNldFJhdGluZ10gPSB1c2VTdGF0ZShudWxsKTtcclxuICBjb25zdCBbc3RhdHVzLCBzZXRTdGF0dXNdID0gdXNlU3RhdGUobnVsbCk7XHJcbiAgY29uc3QgW2xvYWRpbmcsIHNldExvYWRpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xyXG4gIGNvbnN0IFtlcnJvciwgc2V0RXJyb3JdID0gdXNlU3RhdGUobnVsbCk7XHJcblxyXG4gIGNvbnN0IG1hcmtlckltYWdlVXJsID0gcmVjb3JkPy5wYXJhbXM/Lm1hcmtlckltYWdlVXJsO1xyXG4gIGNvbnN0IHRhcmdldElkID0gcmVjb3JkPy5wYXJhbXM/LnRhcmdldElkO1xyXG5cclxuICBjb25zdCBoYW5kbGVDaGVja1JhdGluZyA9IGFzeW5jICgpID0+IHtcclxuICAgIGlmICghdGFyZ2V0SWQpIHtcclxuICAgICAgc2V0RXJyb3IoJ05vIG1hcmtlciBJRCBmb3VuZCcpO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgc2V0TG9hZGluZyh0cnVlKTtcclxuICAgIHNldEVycm9yKG51bGwpO1xyXG5cclxuICAgIHRyeSB7XHJcbiAgICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZmV0Y2goYC9tYXJrZXItcmF0aW5nP3RhcmdldElkPSR7ZW5jb2RlVVJJQ29tcG9uZW50KHRhcmdldElkKX1gKTtcclxuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlc3BvbnNlLmpzb24oKTtcclxuXHJcbiAgICAgIGlmICghcmVzcG9uc2Uub2spIHtcclxuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoZGF0YS5lcnJvciB8fCAnRmFpbGVkIHRvIGdldCByYXRpbmcnKTtcclxuICAgICAgfVxyXG5cclxuICAgICAgc2V0U3RhdHVzKGRhdGEuc3RhdHVzKTtcclxuICAgICAgc2V0UmF0aW5nKGRhdGEudHJhY2tpbmdSYXRpbmcpO1xyXG4gICAgfSBjYXRjaCAoZXJyKSB7XHJcbiAgICAgIHNldEVycm9yKGVyci5tZXNzYWdlKTtcclxuICAgIH0gZmluYWxseSB7XHJcbiAgICAgIHNldExvYWRpbmcoZmFsc2UpO1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIC8vIGRyYXcgc3RhciByYXRpbmcgaWNvbnNcclxuICBjb25zdCByZW5kZXJTdGFycyA9IChyYXRpbmcpID0+IHtcclxuICAgIGlmIChyYXRpbmcgPT09IG51bGwgfHwgcmF0aW5nID09PSB1bmRlZmluZWQpIHJldHVybiBudWxsO1xyXG4gICAgY29uc3Qgc3RhcnMgPSBbXTtcclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XHJcbiAgICAgIHN0YXJzLnB1c2goXHJcbiAgICAgICAgPHNwYW4ga2V5PXtpfSBzdHlsZT17eyBjb2xvcjogaSA8IHJhdGluZyA/ICcjZmZjMTA3JyA6ICcjZTBlMGUwJywgZm9udFNpemU6ICcyMHB4JyB9fT5cclxuICAgICAgICAgIOKYhVxyXG4gICAgICAgIDwvc3Bhbj5cclxuICAgICAgKTtcclxuICAgIH1cclxuICAgIHJldHVybiBzdGFycztcclxuICB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt7XHJcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgIGJvcmRlckxlZnQ6ICc0cHggc29saWQgI2Y0NDMzNicsXHJcbiAgICAgICAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxuICAgICAgfX0+XHJcbiAgICAgICAgTWFya2VyXHJcbiAgICAgIDwvaDM+XHJcblxyXG4gICAgICB7LyogbWFya2VyIGltYWdlICovfVxyXG4gICAgICB7bWFya2VySW1hZ2VVcmwgPyAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgd2lkdGg6IDIwMCxcclxuICAgICAgICAgIGhlaWdodDogMjAwLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiAnOHB4JyxcclxuICAgICAgICAgIGJvcmRlcjogJzJweCBzb2xpZCAjMDAwJyxcclxuICAgICAgICAgIG92ZXJmbG93OiAnaGlkZGVuJyxcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmYWZhZmEnLFxyXG4gICAgICAgICAgZGlzcGxheTogJ2ZsZXgnLFxyXG4gICAgICAgICAgYWxpZ25JdGVtczogJ2NlbnRlcicsXHJcbiAgICAgICAgICBqdXN0aWZ5Q29udGVudDogJ2NlbnRlcicsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxNnB4JyxcclxuICAgICAgICB9fT5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXttYXJrZXJJbWFnZVVybH1cclxuICAgICAgICAgICAgYWx0PVwiTWFya2VyXCJcclxuICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6ICcxMDAlJywgaGVpZ2h0OiAnMTAwJScsIG9iamVjdEZpdDogJ2NvbnRhaW4nIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApIDogKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScsIG1hcmdpbkJvdHRvbTogJzE2cHgnIH19Pk5vIG1hcmtlciBpbWFnZSBhdmFpbGFibGU8L3A+XHJcbiAgICAgICl9XHJcblxyXG4gICAgICB7LyogcmF0aW5nIHNlY3Rpb24gKi99XHJcbiAgICAgIHt0YXJnZXRJZCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgcGFkZGluZzogJzEycHgnLFxyXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Y1ZjVmNScsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgbWF4V2lkdGg6ICczMDBweCcsXHJcbiAgICAgICAgfX0+XHJcbiAgICAgICAgICB7Lyogc2hvdyByYXRpbmcg4oCUIGhpZGUgd2hpbGUgc3RpbGwgcHJvY2Vzc2luZyAqL31cclxuICAgICAgICAgIHtyYXRpbmcgIT09IG51bGwgJiYgc3RhdHVzICE9PSAncHJvY2Vzc2luZycgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzEycHgnIH19PlxyXG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2ZsZXgnLCBhbGlnbkl0ZW1zOiAnY2VudGVyJywgZ2FwOiAnOHB4JyB9fT5cclxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRXZWlnaHQ6ICc2MDAnLCBjb2xvcjogJyMzMzMnIH19PlJhdGluZzo8L3NwYW4+XHJcbiAgICAgICAgICAgICAgICB7cmVuZGVyU3RhcnMocmF0aW5nKX1cclxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGNvbG9yOiAnIzY2NicgfX0+KHtyYXRpbmd9LzUpPC9zcGFuPlxyXG4gICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICl9XHJcblxyXG4gICAgICAgICAgey8qIHNob3cgc3RhdHVzIGlmIG5vdCBzdWNjZXNzICovfVxyXG4gICAgICAgICAge3N0YXR1cyAmJiBzdGF0dXMgIT09ICdzdWNjZXNzJyAmJiAoXHJcbiAgICAgICAgICAgIDxkaXYgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICAgICAgICBwYWRkaW5nOiAnOHB4JyxcclxuICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNmZmYzZTAnIDogJyNmZmViZWUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNlNjUxMDAnIDogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtzdGF0dXMgPT09ICdwcm9jZXNzaW5nJyA/ICfij7MgTWFya2VyIGlzIHN0aWxsIHByb2Nlc3NpbmcuLi4nIDogYFN0YXR1czogJHtzdGF0dXN9YH1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBzaG93IGVycm9yIG1lc3NhZ2UgKi99XHJcbiAgICAgICAgICB7ZXJyb3IgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgICAgICAgcGFkZGluZzogJzhweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZWJlZScsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgICAgICAgICAgICBjb2xvcjogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtlcnJvcn1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBjaGVjayByYXRpbmcgYnV0dG9uICovfVxyXG4gICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgb25DbGljaz17aGFuZGxlQ2hlY2tSYXRpbmd9XHJcbiAgICAgICAgICAgIGRpc2FibGVkPXtsb2FkaW5nfVxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIHBhZGRpbmc6ICc4cHggMTZweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBsb2FkaW5nID8gJyNiZGJkYmQnIDogJyNmNDQzMzYnLFxyXG4gICAgICAgICAgICAgIGNvbG9yOiAnd2hpdGUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlcjogJ25vbmUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY3Vyc29yOiBsb2FkaW5nID8gJ25vdC1hbGxvd2VkJyA6ICdwb2ludGVyJyxcclxuICAgICAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxyXG4gICAgICAgICAgICAgIGZvbnRXZWlnaHQ6ICc1MDAnLFxyXG4gICAgICAgICAgICAgIHRyYW5zaXRpb246ICdiYWNrZ3JvdW5kLWNvbG9yIDAuMnMnLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlRW50ZXI9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNkMzJmMmYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlTGVhdmU9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNmNDQzMzYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7bG9hZGluZyA/ICdDaGVja2luZy4uLicgOiByYXRpbmcgIT09IG51bGwgPyAnUmVmcmVzaCBSYXRpbmcnIDogJ0NoZWNrIFJhdGluZyd9XHJcbiAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93TWFya2VyO1xyXG4iLCIvLyBTaG93RmllbGQuanN4XHJcbi8vIHJldXNhYmxlIHNob3cgZmllbGQgY29tcG9uZW50XHJcbmltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XHJcblxyXG4vLyBjb2xvciB0aGVtZVxyXG5jb25zdCBDT0xPUlMgPSB7XHJcbiAgZ3JlZW46ICcjNGNhZjUwJyxcclxuICBvcmFuZ2U6ICcjZmY5ODAwJyxcclxuICBwdXJwbGU6ICcjOWMyN2IwJyxcclxuICBibHVlOiAnIzIxOTZmMycsXHJcbn07XHJcblxyXG4vLyB0d28gbGF5b3V0IHN0eWxlcyBmb3IgdGhlIGNvbnRlbnQgYXJlYVxyXG5jb25zdCBWQVJJQU5UUyA9IHtcclxuICBpbmxpbmU6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgcGFkZGluZzogJzhweCAxMnB4JyxcclxuICAgIGJhY2tncm91bmRDb2xvcjogJyNmNWY1ZjUnLFxyXG4gICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgIGRpc3BsYXk6ICdpbmxpbmUtYmxvY2snLFxyXG4gIH0sXHJcbiAgYmxvY2s6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgbGluZUhlaWdodDogJzEuNicsXHJcbiAgICBwYWRkaW5nOiAnMTJweCcsXHJcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmFmYWZhJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2UwZTBlMCcsXHJcbiAgICB3aGl0ZVNwYWNlOiAncHJlLXdyYXAnLFxyXG4gICAgd29yZEJyZWFrOiAnYnJlYWstd29yZCcsXHJcbiAgICBvdmVyZmxvd1dyYXA6ICdicmVhay13b3JkJyxcclxuICB9LFxyXG59O1xyXG5cclxuLy8gZm9ybWF0IGRhdGUgdG8gYSByZWFkYWJsZSBzdHJpbmdcclxuZXhwb3J0IGNvbnN0IGZvcm1hdERhdGUgPSAoZGF0ZVN0cmluZykgPT4ge1xyXG4gIGlmICghZGF0ZVN0cmluZykgcmV0dXJuIG51bGw7XHJcbiAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKGRhdGVTdHJpbmcpO1xyXG4gIHJldHVybiBkYXRlLnRvTG9jYWxlU3RyaW5nKHtcclxuICAgIHllYXI6ICdudW1lcmljJyxcclxuICAgIG1vbnRoOiAnMi1kaWdpdCcsXHJcbiAgICBkYXk6ICcyLWRpZ2l0JyxcclxuICAgIGhvdXI6ICcyLWRpZ2l0JyxcclxuICAgIG1pbnV0ZTogJzItZGlnaXQnLFxyXG4gICAgaG91cjEyOiBmYWxzZSxcclxuICB9KTtcclxufTtcclxuXHJcbi8vIHRoZSBtYWluIGNvbXBvbmVudFxyXG5jb25zdCBTaG93RmllbGQgPSAoe1xyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnZ3JlZW4nLFxyXG4gIHZhcmlhbnQgPSAnaW5saW5lJyxcclxuICBmb3JtYXR0ZXIsXHJcbiAgZW1wdHlUZXh0ID0gJ04vQScsXHJcbn0pID0+IHtcclxuICBjb25zdCB2YWx1ZSA9IHJlY29yZD8ucGFyYW1zPy5bZmllbGROYW1lXTtcclxuICBjb25zdCB0aGVtZUNvbG9yID0gQ09MT1JTW2NvbG9yXSB8fCBjb2xvcjtcclxuICBjb25zdCBjb250ZW50U3R5bGUgPSBWQVJJQU5UU1t2YXJpYW50XSB8fCBWQVJJQU5UUy5pbmxpbmU7XHJcbiAgY29uc3QgZGlzcGxheVZhbHVlID0gZm9ybWF0dGVyID8gZm9ybWF0dGVyKHZhbHVlKSA6IHZhbHVlO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt7XHJcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHt0aGVtZUNvbG9yfWAsXHJcbiAgICAgICAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxuICAgICAgfX0+XHJcbiAgICAgICAge3RpdGxlfVxyXG4gICAgICA8L2gzPlxyXG4gICAgICA8ZGl2IHN0eWxlPXtjb250ZW50U3R5bGV9PlxyXG4gICAgICAgIHtkaXNwbGF5VmFsdWUgfHwgPHNwYW4gc3R5bGU9e3sgY29sb3I6ICcjOTk5JyB9fT57ZW1wdHlUZXh0fTwvc3Bhbj59XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHByZXNldCBjb21wb25lbnRzIHdpdGggZml4ZWQgc2V0dGluZ3NcclxuZXhwb3J0IGNvbnN0IFNob3dUaXRsZSA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ0aXRsZVwiIHRpdGxlPVwiVGl0bGVcIiBjb2xvcj1cImdyZWVuXCIgdmFyaWFudD1cImlubGluZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd0ludHJvZHVjdGlvbiA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJpbnRyb2R1Y3Rpb25cIiB0aXRsZT1cIkludHJvZHVjdGlvblwiIGNvbG9yPVwib3JhbmdlXCIgdmFyaWFudD1cImJsb2NrXCIgZW1wdHlUZXh0PVwiTm8gaW50cm9kdWN0aW9uIGF2YWlsYWJsZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd1VwZGF0ZWRBdCA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ1cGRhdGVkQXRcIiB0aXRsZT1cIkxhc3QgVXBkYXRlZFwiIGNvbG9yPVwiYmx1ZVwiIHZhcmlhbnQ9XCJpbmxpbmVcIiBmb3JtYXR0ZXI9e2Zvcm1hdERhdGV9IC8+XHJcbik7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93RmllbGQ7XHJcbiIsIi8vIEVkaXRGaWVsZC5qc3hcclxuLy8gcmV1c2FibGUgZWRpdCBmaWVsZCBjb21wb25lbnRcclxuaW1wb3J0IFJlYWN0IGZyb20gJ3JlYWN0JztcclxuXHJcbi8vIGNvbG9yIHRoZW1lXHJcbmNvbnN0IENPTE9SUyA9IHtcclxuICBncmVlbjogJyM0Y2FmNTAnLFxyXG4gIG9yYW5nZTogJyNmZjk4MDAnLFxyXG4gIHB1cnBsZTogJyM5YzI3YjAnLFxyXG4gIGJsdWU6ICcjMjE5NmYzJyxcclxufTtcclxuXHJcbmNvbnN0IEZPQ1VTX1NIQURPV1MgPSB7XHJcbiAgJyM0Y2FmNTAnOiAncmdiYSg3NiwgMTc1LCA4MCwgMC4xKScsXHJcbiAgJyNmZjk4MDAnOiAncmdiYSgyNTUsIDE1MiwgMCwgMC4xKScsXHJcbiAgJyM5YzI3YjAnOiAncmdiYSgxNTYsIDM5LCAxNzYsIDAuMSknLFxyXG4gICcjMjE5NmYzJzogJ3JnYmEoMzMsIDE1MCwgMjQzLCAwLjEpJyxcclxufTtcclxuXHJcbi8vIHRoZSBtYWluIGNvbXBvbmVudFxyXG5jb25zdCBFZGl0RmllbGQgPSAoe1xyXG4gIG9uQ2hhbmdlLFxyXG4gIHByb3BlcnR5LFxyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnZ3JlZW4nLFxyXG4gIGZpZWxkVHlwZSA9ICd0ZXh0JyxcclxuICBwbGFjZWhvbGRlciA9ICcnLFxyXG4gIHJvd3MgPSA2LFxyXG4gIHJlcXVpcmVkID0gZmFsc2UsXHJcbn0pID0+IHtcclxuICBjb25zdCB2YWx1ZSA9IHJlY29yZD8ucGFyYW1zPy5bZmllbGROYW1lXSB8fCAnJztcclxuICBjb25zdCB0aGVtZUNvbG9yID0gQ09MT1JTW2NvbG9yXSB8fCBjb2xvcjtcclxuICBjb25zdCBmb2N1c1NoYWRvdyA9IEZPQ1VTX1NIQURPV1NbdGhlbWVDb2xvcl0gfHwgJ3JnYmEoMCwgMCwgMCwgMC4xKSc7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoYW5nZSA9IChlKSA9PiBvbkNoYW5nZShwcm9wZXJ0eS5wYXRoLCBlLnRhcmdldC52YWx1ZSk7XHJcbiAgY29uc3QgaGFuZGxlRm9jdXMgPSAoZSkgPT4ge1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm9yZGVyQ29sb3IgPSB0aGVtZUNvbG9yO1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm94U2hhZG93ID0gYDAgMCAwIDNweCAke2ZvY3VzU2hhZG93fWA7XHJcbiAgfTtcclxuICBjb25zdCBoYW5kbGVCbHVyID0gKGUpID0+IHtcclxuICAgIGUudGFyZ2V0LnN0eWxlLmJvcmRlckNvbG9yID0gJyNkZGQnO1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm94U2hhZG93ID0gJ25vbmUnO1xyXG4gIH07XHJcblxyXG4gIGNvbnN0IGJhc2VTdHlsZSA9IHtcclxuICAgIHdpZHRoOiAnMTAwJScsXHJcbiAgICBwYWRkaW5nOiAnMTBweCAxMnB4JyxcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2RkZCcsXHJcbiAgICBib3JkZXJSYWRpdXM6ICc0cHgnLFxyXG4gICAgb3V0bGluZTogJ25vbmUnLFxyXG4gICAgdHJhbnNpdGlvbjogJ2JvcmRlci1jb2xvciAwLjJzLCBib3gtc2hhZG93IDAuMnMnLFxyXG4gICAgZm9udEZhbWlseTogJ2luaGVyaXQnLFxyXG4gIH07XHJcblxyXG4gIGNvbnN0IGlucHV0SWQgPSBmaWVsZE5hbWUgfHwgcHJvcGVydHk/LnBhdGg7XHJcbiAgY29uc3QgSW5wdXRDb21wb25lbnQgPSBmaWVsZFR5cGUgPT09ICd0ZXh0YXJlYScgPyAndGV4dGFyZWEnIDogJ2lucHV0JztcclxuICBjb25zdCBleHRyYVByb3BzID0gZmllbGRUeXBlID09PSAndGV4dGFyZWEnXHJcbiAgICA/IHsgcm93cywgc3R5bGU6IHsgLi4uYmFzZVN0eWxlLCByZXNpemU6ICd2ZXJ0aWNhbCcsIGxpbmVIZWlnaHQ6ICcxLjYnIH0gfVxyXG4gICAgOiB7IHR5cGU6ICd0ZXh0Jywgc3R5bGU6IGJhc2VTdHlsZSB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGxhYmVsXHJcbiAgICAgICAgaHRtbEZvcj17aW5wdXRJZH1cclxuICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgZGlzcGxheTogJ2Jsb2NrJyxcclxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICAgIG1hcmdpbkJvdHRvbTogJzEycHgnLFxyXG4gICAgICAgICAgY29sb3I6ICcjMzMzJyxcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHt0aGVtZUNvbG9yfWAsXHJcbiAgICAgICAgICBwYWRkaW5nTGVmdDogJzEycHgnLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICB7dGl0bGV9XHJcbiAgICAgIDwvbGFiZWw+XHJcbiAgICAgIDxJbnB1dENvbXBvbmVudFxyXG4gICAgICAgIGlkPXtpbnB1dElkfVxyXG4gICAgICAgIHZhbHVlPXt2YWx1ZX1cclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHBsYWNlaG9sZGVyPXtwbGFjZWhvbGRlcn1cclxuICAgICAgICByZXF1aXJlZD17cmVxdWlyZWR9XHJcbiAgICAgICAgb25Gb2N1cz17aGFuZGxlRm9jdXN9XHJcbiAgICAgICAgb25CbHVyPXtoYW5kbGVCbHVyfVxyXG4gICAgICAgIHsuLi5leHRyYVByb3BzfVxyXG4gICAgICAvPlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHByZXNldCBjb21wb25lbnRzXHJcbmV4cG9ydCBjb25zdCBFZGl0VGl0bGUgPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwidGl0bGVcIiB0aXRsZT1cIlRpdGxlXCIgY29sb3I9XCJncmVlblwiIHBsYWNlaG9sZGVyPVwiRW50ZXIgdGl0bGUuLi5cIiByZXF1aXJlZCAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGNvbnN0IEVkaXRJbnRyb2R1Y3Rpb24gPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW50cm9kdWN0aW9uXCIgdGl0bGU9XCJJbnRyb2R1Y3Rpb25cIiBjb2xvcj1cIm9yYW5nZVwiIGZpZWxkVHlwZT1cInRleHRhcmVhXCIgcGxhY2Vob2xkZXI9XCJFbnRlciBpbnRyb2R1Y3Rpb24uLi5cIiByb3dzPXs2fSAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgRWRpdEZpZWxkO1xyXG4iLCJBZG1pbkpTLlVzZXJDb21wb25lbnRzID0ge31cbmltcG9ydCBEYXNoYm9hcmQgZnJvbSAnLi4vY29tcG9uZW50cy9kYXNoYm9hcmQvaW5kZXgnXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLkRhc2hib2FyZCA9IERhc2hib2FyZFxuaW1wb3J0IFVwbG9hZEltYWdlIGZyb20gJy4uL2NvbXBvbmVudHMvdXBsb2FkL2ltYWdlJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5VcGxvYWRJbWFnZSA9IFVwbG9hZEltYWdlXG5pbXBvcnQgVXBsb2FkTWFya2VyIGZyb20gJy4uL2NvbXBvbmVudHMvdXBsb2FkL21hcmtlcidcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuVXBsb2FkTWFya2VyID0gVXBsb2FkTWFya2VyXG5pbXBvcnQgU2hvd0ltYWdlcyBmcm9tICcuLi9jb21wb25lbnRzL3Nob3cvaW1hZ2VzJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5TaG93SW1hZ2VzID0gU2hvd0ltYWdlc1xuaW1wb3J0IFNob3dNYXJrZXIgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L21hcmtlcidcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd01hcmtlciA9IFNob3dNYXJrZXJcbmltcG9ydCBTaG93VGl0bGUgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L3RpdGxlJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5TaG93VGl0bGUgPSBTaG93VGl0bGVcbmltcG9ydCBTaG93SW50cm9kdWN0aW9uIGZyb20gJy4uL2NvbXBvbmVudHMvc2hvdy9pbnRyb2R1Y3Rpb24nXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNob3dJbnRyb2R1Y3Rpb24gPSBTaG93SW50cm9kdWN0aW9uXG5pbXBvcnQgU2hvd1VwZGF0ZWRBdCBmcm9tICcuLi9jb21wb25lbnRzL3Nob3cvdXBkYXRlZC1hdCdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd1VwZGF0ZWRBdCA9IFNob3dVcGRhdGVkQXRcbmltcG9ydCBFZGl0VGl0bGUgZnJvbSAnLi4vY29tcG9uZW50cy9lZGl0L3RpdGxlJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5FZGl0VGl0bGUgPSBFZGl0VGl0bGVcbmltcG9ydCBFZGl0SW50cm9kdWN0aW9uIGZyb20gJy4uL2NvbXBvbmVudHMvZWRpdC9pbnRyb2R1Y3Rpb24nXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLkVkaXRJbnRyb2R1Y3Rpb24gPSBFZGl0SW50cm9kdWN0aW9uIl0sIm5hbWVzIjpbIlBSSU1BUlkiLCJjYXJkQmFzZSIsImJhY2tncm91bmQiLCJib3JkZXJSYWRpdXMiLCJwYWRkaW5nIiwiYm94U2hhZG93IiwiYm9yZGVyIiwiZGlzcGxheSIsInRleHREZWNvcmF0aW9uIiwiY29sb3IiLCJ0cmFuc2l0aW9uIiwiQ2FyZCIsImhyZWYiLCJjaGlsZHJlbiIsImhvdmVyZWQiLCJzZXRIb3ZlcmVkIiwidXNlU3RhdGUiLCJzdHlsZSIsImN1cnNvciIsInRyYW5zZm9ybSIsIlJlYWN0IiwiY3JlYXRlRWxlbWVudCIsIm9uTW91c2VFbnRlciIsIm9uTW91c2VMZWF2ZSIsIkxhYmVsIiwiZm9udFNpemUiLCJtYXJnaW4iLCJsZXR0ZXJTcGFjaW5nIiwidGV4dFRyYW5zZm9ybSIsIlRpdGxlIiwiZm9udFdlaWdodCIsIkRhc2hib2FyZCIsImNvdW50Iiwic2V0Q291bnQiLCJ1c2VFZmZlY3QiLCJmZXRjaCIsInRoZW4iLCJyZXMiLCJqc29uIiwiZGF0YSIsIm1ldGEiLCJ0b3RhbCIsImNhdGNoIiwibWF4V2lkdGgiLCJtYXJnaW5Cb3R0b20iLCJncmlkVGVtcGxhdGVDb2x1bW5zIiwiZ2FwIiwibGluZUhlaWdodCIsImZvcm1hdEZpbGVTaXplIiwiYnl0ZXMiLCJ0b0ZpeGVkIiwiVXBsb2FkSW1hZ2UiLCJwcm9wcyIsIm9uQ2hhbmdlIiwicHJvcGVydHkiLCJyZWNvcmQiLCJpbWFnZXMiLCJzZXRJbWFnZXMiLCJkZWxldGVkSW1hZ2VVcmxzIiwic2V0RGVsZXRlZEltYWdlVXJscyIsImluaXRpYWxpemVkIiwic2V0SW5pdGlhbGl6ZWQiLCJvbkNoYW5nZVJlZiIsInVzZVJlZiIsImN1cnJlbnQiLCJjb25zb2xlIiwibG9nIiwicGFyYW1zIiwiZXhpc3RpbmdJbWFnZXMiLCJBcnJheSIsImlzQXJyYXkiLCJsZW5ndGgiLCJtYXAiLCJ1cmwiLCJmaWxlIiwicHJldmlld1VybCIsImlzTmV3IiwiaSIsInB1c2giLCJpbWFnZXNEYXRhIiwiaW1nIiwianNvbkRhdGEiLCJKU09OIiwic3RyaW5naWZ5IiwibmV3SW1hZ2VzIiwiZmlsdGVyIiwiZm9yRWFjaCIsInBhdGgiLCJoYW5kbGVDaGFuZ2UiLCJldmVudCIsImZpbGVzIiwiZnJvbSIsInRhcmdldCIsInJlYWRlciIsIkZpbGVSZWFkZXIiLCJvbmxvYWQiLCJlIiwibmFtZSIsInByZXYiLCJyZXN1bHQiLCJmaWxlU2l6ZSIsInNpemUiLCJmaWxlTmFtZSIsInJlYWRBc0RhdGFVUkwiLCJ2YWx1ZSIsImhhbmRsZURlbGV0ZUltYWdlIiwiaW5kZXgiLCJpbWFnZVRvRGVsZXRlIiwibmV3RGVsZXRlZFVybHMiLCJqb2luIiwiXyIsImh0bWxGb3IiLCJib3JkZXJMZWZ0IiwicGFkZGluZ0xlZnQiLCJsYWJlbCIsImJhY2tncm91bmRDb2xvciIsImlkIiwidHlwZSIsIm11bHRpcGxlIiwiYWNjZXB0IiwiZmxleFdyYXAiLCJhbGlnbkl0ZW1zIiwiZ2xvYmFsSW5kZXgiLCJmaW5kSW5kZXgiLCJ4Iiwia2V5IiwicG9zaXRpb24iLCJzcmMiLCJhbHQiLCJoZWlnaHQiLCJ3aWR0aCIsIm9uQ2xpY2siLCJ0b3AiLCJyaWdodCIsImp1c3RpZnlDb250ZW50IiwidGl0bGUiLCJsZWZ0IiwiVXBsb2FkTWFya2VyIiwicHJldmlldyIsInNldFByZXZpZXciLCJvbGRNYXJrZXJJbWFnZSIsIm1hcmtlckltYWdlVXJsIiwibWF4SGVpZ2h0IiwiZXh0cmFjdEFycmF5IiwiZmllbGROYW1lIiwiYXJyIiwidGl0bGVTdHlsZSIsIkNhcm91c2VsTW9kZSIsInVybHMiLCJzZXRJbmRleCIsImJ0blN0eWxlIiwiZGlzYWJsZWQiLCJtaW5XaWR0aCIsIm9wYWNpdHkiLCJGcmFnbWVudCIsIlNob3dJbWFnZUJhc2UiLCJlbXB0eVRleHQiLCJTaG93SW1hZ2VzIiwiX2V4dGVuZHMiLCJTaG93TWFya2VyIiwicmF0aW5nIiwic2V0UmF0aW5nIiwic3RhdHVzIiwic2V0U3RhdHVzIiwibG9hZGluZyIsInNldExvYWRpbmciLCJlcnJvciIsInNldEVycm9yIiwidGFyZ2V0SWQiLCJoYW5kbGVDaGVja1JhdGluZyIsInJlc3BvbnNlIiwiZW5jb2RlVVJJQ29tcG9uZW50Iiwib2siLCJFcnJvciIsInRyYWNraW5nUmF0aW5nIiwiZXJyIiwibWVzc2FnZSIsInJlbmRlclN0YXJzIiwidW5kZWZpbmVkIiwic3RhcnMiLCJvdmVyZmxvdyIsIm9iamVjdEZpdCIsImN1cnJlbnRUYXJnZXQiLCJDT0xPUlMiLCJncmVlbiIsIm9yYW5nZSIsInB1cnBsZSIsImJsdWUiLCJWQVJJQU5UUyIsImlubGluZSIsImJsb2NrIiwid2hpdGVTcGFjZSIsIndvcmRCcmVhayIsIm92ZXJmbG93V3JhcCIsImZvcm1hdERhdGUiLCJkYXRlU3RyaW5nIiwiZGF0ZSIsIkRhdGUiLCJ0b0xvY2FsZVN0cmluZyIsInllYXIiLCJtb250aCIsImRheSIsImhvdXIiLCJtaW51dGUiLCJob3VyMTIiLCJTaG93RmllbGQiLCJ2YXJpYW50IiwiZm9ybWF0dGVyIiwidGhlbWVDb2xvciIsImNvbnRlbnRTdHlsZSIsImRpc3BsYXlWYWx1ZSIsIlNob3dUaXRsZSIsIlNob3dJbnRyb2R1Y3Rpb24iLCJTaG93VXBkYXRlZEF0IiwiRk9DVVNfU0hBRE9XUyIsIkVkaXRGaWVsZCIsImZpZWxkVHlwZSIsInBsYWNlaG9sZGVyIiwicm93cyIsInJlcXVpcmVkIiwiZm9jdXNTaGFkb3ciLCJoYW5kbGVGb2N1cyIsImJvcmRlckNvbG9yIiwiaGFuZGxlQmx1ciIsImJhc2VTdHlsZSIsIm91dGxpbmUiLCJmb250RmFtaWx5IiwiaW5wdXRJZCIsIklucHV0Q29tcG9uZW50IiwiZXh0cmFQcm9wcyIsInJlc2l6ZSIsIm9uRm9jdXMiLCJvbkJsdXIiLCJFZGl0VGl0bGUiLCJFZGl0SW50cm9kdWN0aW9uIiwiQWRtaW5KUyIsIlVzZXJDb21wb25lbnRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7O0VBRUEsTUFBTUEsT0FBTyxHQUFHLFNBQVM7RUFFekIsTUFBTUMsUUFBUSxHQUFHO0VBQ2ZDLEVBQUFBLFVBQVUsRUFBRSxNQUFNO0VBQ2xCQyxFQUFBQSxZQUFZLEVBQUUsTUFBTTtFQUNwQkMsRUFBQUEsT0FBTyxFQUFFLE1BQU07RUFDZkMsRUFBQUEsU0FBUyxFQUFFLDRCQUE0QjtFQUN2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
