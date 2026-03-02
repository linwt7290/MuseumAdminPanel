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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9jb21wb25lbnRzL2Rhc2hib2FyZC9pbmRleC5qc3giLCIuLi9jb21wb25lbnRzL3VwbG9hZC9pbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3VwbG9hZC9tYXJrZXIuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL1Nob3dJbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3Nob3cvbWFya2VyLmpzeCIsIi4uL2NvbXBvbmVudHMvY29yZS9TaG93RmllbGQuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL0VkaXRGaWVsZC5qc3giLCJlbnRyeS5qcyJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUsIHVzZUVmZmVjdCB9IGZyb20gJ3JlYWN0J1xyXG5cclxuY29uc3QgUFJJTUFSWSA9ICcjQzAzOTJCJ1xyXG5cclxuY29uc3QgY2FyZEJhc2UgPSB7XHJcbiAgYmFja2dyb3VuZDogJyNmZmYnLFxyXG4gIGJvcmRlclJhZGl1czogJzEwcHgnLFxyXG4gIHBhZGRpbmc6ICczMnB4JyxcclxuICBib3hTaGFkb3c6ICcwIDJweCA4cHggcmdiYSgwLDAsMCwwLjA4KScsXHJcbiAgYm9yZGVyOiAnMXB4IHNvbGlkICNlZWUnLFxyXG4gIGRpc3BsYXk6ICdibG9jaycsXHJcbiAgdGV4dERlY29yYXRpb246ICdub25lJyxcclxuICBjb2xvcjogJ2luaGVyaXQnLFxyXG4gIHRyYW5zaXRpb246ICdib3gtc2hhZG93IDAuMnMsIHRyYW5zZm9ybSAwLjJzJyxcclxufVxyXG5cclxuY29uc3QgQ2FyZCA9ICh7IGhyZWYsIGNoaWxkcmVuIH0pID0+IHtcclxuICBjb25zdCBbaG92ZXJlZCwgc2V0SG92ZXJlZF0gPSB1c2VTdGF0ZShmYWxzZSlcclxuICBjb25zdCBzdHlsZSA9IHtcclxuICAgIC4uLmNhcmRCYXNlLFxyXG4gICAgY3Vyc29yOiBocmVmID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnLFxyXG4gICAgYm94U2hhZG93OiBob3ZlcmVkICYmIGhyZWYgPyBgMCA2cHggMjBweCByZ2JhKDE5Miw1Nyw0MywwLjE4KWAgOiBjYXJkQmFzZS5ib3hTaGFkb3csXHJcbiAgICB0cmFuc2Zvcm06IGhvdmVyZWQgJiYgaHJlZiA/ICd0cmFuc2xhdGVZKC0ycHgpJyA6ICdub25lJyxcclxuICB9XHJcbiAgaWYgKGhyZWYpIHtcclxuICAgIHJldHVybiAoXHJcbiAgICAgIDxhIGhyZWY9e2hyZWZ9IHN0eWxlPXtzdHlsZX1cclxuICAgICAgICBvbk1vdXNlRW50ZXI9eygpID0+IHNldEhvdmVyZWQodHJ1ZSl9XHJcbiAgICAgICAgb25Nb3VzZUxlYXZlPXsoKSA9PiBzZXRIb3ZlcmVkKGZhbHNlKX0+XHJcbiAgICAgICAge2NoaWxkcmVufVxyXG4gICAgICA8L2E+XHJcbiAgICApXHJcbiAgfVxyXG4gIHJldHVybiA8ZGl2IHN0eWxlPXtzdHlsZX0+e2NoaWxkcmVufTwvZGl2PlxyXG59XHJcblxyXG5jb25zdCBMYWJlbCA9ICh7IGNoaWxkcmVuIH0pID0+IChcclxuICA8cCBzdHlsZT17eyBmb250U2l6ZTogJzEzcHgnLCBjb2xvcjogJyM5OTknLCBtYXJnaW46ICc2cHggMCAwJywgbGV0dGVyU3BhY2luZzogJzAuNXB4JywgdGV4dFRyYW5zZm9ybTogJ3VwcGVyY2FzZScgfX0+XHJcbiAgICB7Y2hpbGRyZW59XHJcbiAgPC9wPlxyXG4pXHJcblxyXG5jb25zdCBUaXRsZSA9ICh7IGNoaWxkcmVuIH0pID0+IChcclxuICA8aDIgc3R5bGU9e3sgZm9udFNpemU6ICcxN3B4JywgZm9udFdlaWdodDogJzYwMCcsIGNvbG9yOiBQUklNQVJZLCBtYXJnaW46ICcwIDAgMTJweCcgfX0+XHJcbiAgICB7Y2hpbGRyZW59XHJcbiAgPC9oMj5cclxuKVxyXG5cclxuY29uc3QgRGFzaGJvYXJkID0gKCkgPT4ge1xyXG4gIGNvbnN0IFtjb3VudCwgc2V0Q291bnRdID0gdXNlU3RhdGUobnVsbClcclxuXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGZldGNoKCcvYWRtaW4vYXBpL3Jlc291cmNlcy9FeGhpYml0L2FjdGlvbnMvbGlzdD9wZXJQYWdlPTEnKVxyXG4gICAgICAudGhlbihyZXMgPT4gcmVzLmpzb24oKSlcclxuICAgICAgLnRoZW4oZGF0YSA9PiBzZXRDb3VudChkYXRhPy5tZXRhPy50b3RhbCA/PyAn4oCUJykpXHJcbiAgICAgIC5jYXRjaCgoKSA9PiBzZXRDb3VudCgn4oCUJykpXHJcbiAgfSwgW10pXHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IHBhZGRpbmc6ICc0MHB4JywgbWF4V2lkdGg6ICc4MjBweCcgfX0+XHJcbiAgICAgIDxoMSBzdHlsZT17eyBmb250U2l6ZTogJzIycHgnLCBmb250V2VpZ2h0OiAnNjAwJywgY29sb3I6ICcjMzMzJywgbWFyZ2luQm90dG9tOiAnMzJweCcgfX0+XHJcbiAgICAgICAgRGFzaGJvYXJkXHJcbiAgICAgIDwvaDE+XHJcbiAgICAgIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2dyaWQnLCBncmlkVGVtcGxhdGVDb2x1bW5zOiAnMWZyIDFmcicsIGdhcDogJzI0cHgnIH19PlxyXG5cclxuICAgICAgICB7LyogVG90YWwgRXhoaWJpdHMgKi99XHJcbiAgICAgICAgPENhcmQ+XHJcbiAgICAgICAgICA8VGl0bGU+VG90YWwgRXhoaWJpdHM8L1RpdGxlPlxyXG4gICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogJzUycHgnLCBmb250V2VpZ2h0OiAnNzAwJywgY29sb3I6ICcjMzMzJywgbGluZUhlaWdodDogMSB9fT5cclxuICAgICAgICAgICAge2NvdW50ID09PSBudWxsID8gJy4uLicgOiBjb3VudH1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgPExhYmVsPmV4aGliaXRzIGluIHRoZSBzeXN0ZW08L0xhYmVsPlxyXG4gICAgICAgIDwvQ2FyZD5cclxuXHJcbiAgICAgICAgey8qIENyZWF0ZSBOZXcgKi99XHJcbiAgICAgICAgPENhcmQgaHJlZj1cIi9hZG1pbi9yZXNvdXJjZXMvRXhoaWJpdC9hY3Rpb25zL25ld1wiPlxyXG4gICAgICAgICAgPFRpdGxlPkNyZWF0ZSBOZXc8L1RpdGxlPlxyXG4gICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogJzUycHgnLCBmb250V2VpZ2h0OiAnNzAwJywgY29sb3I6ICcjZGRkJywgbGluZUhlaWdodDogMSB9fT4rPC9kaXY+XHJcbiAgICAgICAgICA8TGFiZWw+YWRkIGEgbmV3IGV4aGliaXQ8L0xhYmVsPlxyXG4gICAgICAgIDwvQ2FyZD5cclxuXHJcbiAgICAgICAgey8qIE1hbmFnZSBFeGhpYml0cyAqL31cclxuICAgICAgICA8Q2FyZCBocmVmPVwiL2FkbWluL3Jlc291cmNlcy9FeGhpYml0L2FjdGlvbnMvbGlzdFwiPlxyXG4gICAgICAgICAgPFRpdGxlPk1hbmFnZSBFeGhpYml0czwvVGl0bGU+XHJcbiAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAnNTJweCcsIGZvbnRXZWlnaHQ6ICc3MDAnLCBjb2xvcjogJyNkZGQnLCBsaW5lSGVpZ2h0OiAxIH19Pj08L2Rpdj5cclxuICAgICAgICAgIDxMYWJlbD52aWV3IGFuZCBlZGl0IGFsbCBleGhpYml0czwvTGFiZWw+XHJcbiAgICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgICB7LyogTG9nb3V0ICovfVxyXG4gICAgICAgIDxDYXJkIGhyZWY9XCIvYWRtaW4vbG9nb3V0XCI+XHJcbiAgICAgICAgICA8VGl0bGU+TG9nb3V0PC9UaXRsZT5cclxuICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZm9udFNpemU6ICc1MnB4JywgZm9udFdlaWdodDogJzcwMCcsIGNvbG9yOiAnI2RkZCcsIGxpbmVIZWlnaHQ6IDEgfX0+JmxhcnI7PC9kaXY+XHJcbiAgICAgICAgICA8TGFiZWw+c2lnbiBvdXQgb2YgdGhlIHN5c3RlbTwvTGFiZWw+XHJcbiAgICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgPC9kaXY+XHJcbiAgICA8L2Rpdj5cclxuICApXHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IERhc2hib2FyZFxyXG4iLCIvL3VwbG9hZC1pbWFnZS5qc3hcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlLCB1c2VFZmZlY3QsIHVzZVJlZiB9IGZyb20gXCJyZWFjdFwiO1xyXG5cclxuLy8gZm9ybWF0IGJ5dGVzIHRvIGEgcmVhZGFibGUgc2l6ZSBzdHJpbmdcclxuY29uc3QgZm9ybWF0RmlsZVNpemUgPSAoYnl0ZXMpID0+IHtcclxuICBpZiAoIWJ5dGVzKSByZXR1cm4gJyc7XHJcbiAgaWYgKGJ5dGVzIDwgMTAyNCkgcmV0dXJuIGJ5dGVzICsgJyBCJztcclxuICBpZiAoYnl0ZXMgPCAxMDI0ICogMTAyNCkgcmV0dXJuIChieXRlcyAvIDEwMjQpLnRvRml4ZWQoMSkgKyAnIEtCJztcclxuICByZXR1cm4gKGJ5dGVzIC8gKDEwMjQgKiAxMDI0KSkudG9GaXhlZCgxKSArICcgTUInO1xyXG59O1xyXG5cclxuY29uc3QgVXBsb2FkSW1hZ2UgPSAocHJvcHMpID0+IHtcclxuICBjb25zdCB7IG9uQ2hhbmdlLCBwcm9wZXJ0eSwgcmVjb3JkIH0gPSBwcm9wcztcclxuXHJcbiAgLy8gaG9sZHMgYWxsIGltYWdlcyDigJQgYm90aCBleGlzdGluZyBhbmQgbmV3bHkgcGlja2VkIG9uZXNcclxuICAvLyBlYWNoIGl0ZW06IHsgZmlsZSwgcHJldmlld1VybCwgaXNOZXcsIGZpbGVTaXplIH1cclxuICBjb25zdCBbaW1hZ2VzLCBzZXRJbWFnZXNdID0gdXNlU3RhdGUoW10pO1xyXG4gIGNvbnN0IFtkZWxldGVkSW1hZ2VVcmxzLCBzZXREZWxldGVkSW1hZ2VVcmxzXSA9IHVzZVN0YXRlKFtdKTtcclxuICBjb25zdCBbaW5pdGlhbGl6ZWQsIHNldEluaXRpYWxpemVkXSA9IHVzZVN0YXRlKGZhbHNlKTtcclxuXHJcbiAgLy8gc3RvcmUgb25DaGFuZ2UgaW4gYSByZWYgc28gdXNlRWZmZWN0IGRvZXNuJ3QgcmUtcnVuIHdoZW4gaXQgY2hhbmdlc1xyXG4gIGNvbnN0IG9uQ2hhbmdlUmVmID0gdXNlUmVmKG9uQ2hhbmdlKTtcclxuICBvbkNoYW5nZVJlZi5jdXJyZW50ID0gb25DaGFuZ2U7XHJcblxyXG4gIC8vIG9uIG1vdW50LCBsb2FkIGV4aXN0aW5nIGltYWdlcyBmcm9tIHJlY29yZFxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBpZiAoaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICBjb25zb2xlLmxvZyhcIvCfk7ggSW5pdGlhbGl6aW5nIHVwbG9hZC1pbWFnZSwgcmVjb3JkOlwiLCByZWNvcmQ/LnBhcmFtcyk7XHJcblxyXG4gICAgbGV0IGV4aXN0aW5nSW1hZ2VzID0gW107XHJcblxyXG4gICAgLy8gb3B0aW9uIDE6IGltYWdlcyBmaWVsZCBpcyBhbHJlYWR5IGEgcHJvcGVyIGFycmF5XHJcbiAgICBpZiAoQXJyYXkuaXNBcnJheShyZWNvcmQ/LnBhcmFtcz8uaW1hZ2VzKSAmJiByZWNvcmQucGFyYW1zLmltYWdlcy5sZW5ndGggPiAwKSB7XHJcbiAgICAgIGV4aXN0aW5nSW1hZ2VzID0gcmVjb3JkLnBhcmFtcy5pbWFnZXMubWFwKCh1cmwpID0+ICh7XHJcbiAgICAgICAgZmlsZTogbnVsbCxcclxuICAgICAgICBwcmV2aWV3VXJsOiB1cmwsXHJcbiAgICAgICAgaXNOZXc6IGZhbHNlLFxyXG4gICAgICB9KSk7XHJcbiAgICAgIGNvbnNvbGUubG9nKFwi8J+TuCBMb2FkZWQgZnJvbSBpbWFnZXMgYXJyYXk6XCIsIGV4aXN0aW5nSW1hZ2VzKTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgIC8vIG9wdGlvbiAyOiBpbWFnZXMgc3RvcmVkIGFzIGZsYXR0ZW5lZCBrZXlzIGxpa2UgaW1hZ2VzLjAsIGltYWdlcy4xXHJcbiAgICAgIGxldCBpID0gMDtcclxuICAgICAgd2hpbGUgKHJlY29yZD8ucGFyYW1zPy5bYGltYWdlcy4ke2l9YF0pIHtcclxuICAgICAgICBleGlzdGluZ0ltYWdlcy5wdXNoKHtcclxuICAgICAgICAgIGZpbGU6IG51bGwsXHJcbiAgICAgICAgICBwcmV2aWV3VXJsOiByZWNvcmQucGFyYW1zW2BpbWFnZXMuJHtpfWBdLFxyXG4gICAgICAgICAgaXNOZXc6IGZhbHNlLFxyXG4gICAgICAgIH0pO1xyXG4gICAgICAgIGkrKztcclxuICAgICAgfVxyXG5cclxuICAgICAgaWYgKGV4aXN0aW5nSW1hZ2VzLmxlbmd0aCA+IDApIHtcclxuICAgICAgICBjb25zb2xlLmxvZyhcIvCfk7ggTG9hZGVkIGZyb20gZmxhdHRlbmVkIGltYWdlczpcIiwgZXhpc3RpbmdJbWFnZXMpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgc2V0SW1hZ2VzKGV4aXN0aW5nSW1hZ2VzKTtcclxuICAgIHNldEluaXRpYWxpemVkKHRydWUpO1xyXG4gIH0sIFtyZWNvcmQsIGluaXRpYWxpemVkXSk7XHJcblxyXG4gIC8vIHdoZW5ldmVyIGltYWdlcyBjaGFuZ2VzLCBzeW5jIGRhdGEgYmFjayB0byBBZG1pbkpTXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGlmICghaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICAvLyBidWlsZCB0aGUgZGF0YSBvYmplY3QgdG8gc2VuZCB0byB0aGUgYmFja2VuZFxyXG4gICAgY29uc3QgaW1hZ2VzRGF0YSA9IGltYWdlcy5tYXAoKGltZykgPT4gKHtcclxuICAgICAgdXJsOiBpbWcuaXNOZXcgPyBcIlwiIDogaW1nLnByZXZpZXdVcmwsXHJcbiAgICAgIGlzTmV3OiBpbWcuaXNOZXcsXHJcbiAgICB9KSk7XHJcblxyXG4gICAgY29uc3QganNvbkRhdGEgPSBKU09OLnN0cmluZ2lmeShpbWFnZXNEYXRhKTtcclxuICAgIGNvbnNvbGUubG9nKFwi8J+TuCBTeW5jaW5nIGltYWdlc0RhdGE6XCIsIGpzb25EYXRhKTtcclxuXHJcbiAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAvLyBwYXNzIGltYWdlcyBtZXRhZGF0YSBhcyBhIEpTT04gc3RyaW5nXHJcbiAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJpbWFnZXNEYXRhXCIsIGpzb25EYXRhKTtcclxuXHJcbiAgICAgIC8vIHJlZ2lzdGVyIGVhY2ggbmV3IGZpbGUgd2l0aCBpdHMgaW5kZXggc28gc2VydmVyIGdldHMgdXBsb2FkSW1hZ2VzLjAsIHVwbG9hZEltYWdlcy4xLCBldGMuXHJcbiAgICAgIC8vIGluZGV4IHN0YXlzIHNlcXVlbnRpYWwgZXZlbiBhZnRlciBkZWxldGlvbnMg4oCUIG5vIGdhcHNcclxuICAgICAgY29uc3QgbmV3SW1hZ2VzID0gaW1hZ2VzLmZpbHRlcigoaW1nKSA9PiBpbWcuaXNOZXcpO1xyXG4gICAgICBuZXdJbWFnZXMuZm9yRWFjaCgoaW1nLCBpKSA9PiB7XHJcbiAgICAgICAgaWYgKGltZy5maWxlKSB7XHJcbiAgICAgICAgICBvbkNoYW5nZVJlZi5jdXJyZW50KGAke3Byb3BlcnR5LnBhdGh9LiR7aX1gLCBpbWcuZmlsZSk7XHJcbiAgICAgICAgfVxyXG4gICAgICB9KTtcclxuICAgIH1cclxuICB9LCBbaW1hZ2VzLCBpbml0aWFsaXplZF0pO1xyXG5cclxuICAvLyBoYW5kbGUgZmlsZSBpbnB1dCBjaGFuZ2VcclxuICBjb25zdCBoYW5kbGVDaGFuZ2UgPSAoZXZlbnQpID0+IHtcclxuICAgIGNvbnN0IGZpbGVzID0gQXJyYXkuZnJvbShldmVudC50YXJnZXQuZmlsZXMpO1xyXG4gICAgY29uc29sZS5sb2coXCLwn5O4IEZpbGVzIHNlbGVjdGVkOlwiLCBmaWxlcy5sZW5ndGgpO1xyXG5cclxuICAgIGlmIChmaWxlcy5sZW5ndGggPT09IDApIHJldHVybjtcclxuXHJcbiAgICAvLyBjcmVhdGUgYSBwcmV2aWV3IGZvciBlYWNoIGZpbGUgYW5kIGFkZCB0byBzdGF0ZVxyXG4gICAgLy8gZG9uJ3QgcmVnaXN0ZXIgZmlsZXMgaGVyZSDigJQgbGV0IHRoZSB1c2VFZmZlY3QgaGFuZGxlIGl0IGFmdGVyIHJlYWRpbmcgaXMgZG9uZVxyXG4gICAgZmlsZXMuZm9yRWFjaCgoZmlsZSkgPT4ge1xyXG4gICAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xyXG4gICAgICByZWFkZXIub25sb2FkID0gKGUpID0+IHtcclxuICAgICAgICBjb25zb2xlLmxvZyhcIvCfk7ggRmlsZSByZWFkIGNvbXBsZXRlOlwiLCBmaWxlLm5hbWUpO1xyXG4gICAgICAgIHNldEltYWdlcygocHJldikgPT4ge1xyXG4gICAgICAgICAgY29uc3QgbmV3SW1hZ2VzID0gW1xyXG4gICAgICAgICAgICAuLi5wcmV2LFxyXG4gICAgICAgICAgICB7XHJcbiAgICAgICAgICAgICAgZmlsZSxcclxuICAgICAgICAgICAgICBwcmV2aWV3VXJsOiBlLnRhcmdldC5yZXN1bHQsXHJcbiAgICAgICAgICAgICAgaXNOZXc6IHRydWUsXHJcbiAgICAgICAgICAgICAgZmlsZVNpemU6IGZpbGUuc2l6ZSxcclxuICAgICAgICAgICAgICBmaWxlTmFtZTogZmlsZS5uYW1lLFxyXG4gICAgICAgICAgICB9LFxyXG4gICAgICAgICAgXTtcclxuICAgICAgICAgIGNvbnNvbGUubG9nKFwi8J+TuCBVcGRhdGVkIGltYWdlcyBzdGF0ZTpcIiwgbmV3SW1hZ2VzLmxlbmd0aCwgXCJpbWFnZXNcIik7XHJcbiAgICAgICAgICByZXR1cm4gbmV3SW1hZ2VzO1xyXG4gICAgICAgIH0pO1xyXG4gICAgICB9O1xyXG4gICAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICAgIH0pO1xyXG5cclxuICAgIC8vIHJlc2V0IGlucHV0IHNvIHRoZSBzYW1lIGZpbGUgY2FuIGJlIHBpY2tlZCBhZ2FpblxyXG4gICAgZXZlbnQudGFyZ2V0LnZhbHVlID0gXCJcIjtcclxuICB9O1xyXG5cclxuICAvLyBoYW5kbGUgaW1hZ2UgZGVsZXRpb25cclxuICBjb25zdCBoYW5kbGVEZWxldGVJbWFnZSA9IChpbmRleCkgPT4ge1xyXG4gICAgY29uc3QgaW1hZ2VUb0RlbGV0ZSA9IGltYWdlc1tpbmRleF07XHJcblxyXG4gICAgaWYgKCFpbWFnZVRvRGVsZXRlLmlzTmV3KSB7XHJcbiAgICAgIC8vIGV4aXN0aW5nIGltYWdlIOKAlCB0cmFjayB0aGUgVVJMIHNvIHdlIGNhbiBkZWxldGUgaXQgZnJvbSBDbG91ZGluYXJ5IGxhdGVyXHJcbiAgICAgIGNvbnN0IG5ld0RlbGV0ZWRVcmxzID0gWy4uLmRlbGV0ZWRJbWFnZVVybHMsIGltYWdlVG9EZWxldGUucHJldmlld1VybF07XHJcbiAgICAgIHNldERlbGV0ZWRJbWFnZVVybHMobmV3RGVsZXRlZFVybHMpO1xyXG4gICAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJkZWxldGVkSW1hZ2VVcmxzXCIsIG5ld0RlbGV0ZWRVcmxzLmpvaW4oXCJ8fHxcIikpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8gcmVtb3ZlIGZyb20gc3RhdGVcclxuICAgIHNldEltYWdlcygocHJldikgPT4gcHJldi5maWx0ZXIoKF8sIGkpID0+IGkgIT09IGluZGV4KSk7XHJcbiAgfTtcclxuXHJcbiAgLy8gc3BsaXQgaW50byBleGlzdGluZyB2cyBuZXdseSBhZGRlZFxyXG4gIGNvbnN0IGV4aXN0aW5nSW1hZ2VzID0gaW1hZ2VzLmZpbHRlcigoaW1nKSA9PiAhaW1nLmlzTmV3KTtcclxuICBjb25zdCBuZXdJbWFnZXMgPSBpbWFnZXMuZmlsdGVyKChpbWcpID0+IGltZy5pc05ldyk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogXCIyNHB4XCIgfX0+XHJcbiAgICAgIDxsYWJlbFxyXG4gICAgICAgIGh0bWxGb3I9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiBcIjYwMFwiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEycHhcIixcclxuICAgICAgICAgIGNvbG9yOiBcIiMzMzNcIixcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IFwiNHB4IHNvbGlkICMzZjUxYjVcIixcclxuICAgICAgICAgIHBhZGRpbmdMZWZ0OiBcIjEycHhcIixcclxuICAgICAgICB9fVxyXG4gICAgICA+XHJcbiAgICAgICAge3Byb3BlcnR5LmxhYmVsIHx8IFwiVXBsb2FkIEltYWdlc1wifVxyXG4gICAgICA8L2xhYmVsPlxyXG5cclxuICAgICAgey8qIHVwbG9hZCBidXR0b24gKi99XHJcbiAgICAgIDxsYWJlbFxyXG4gICAgICAgIGh0bWxGb3I9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBwYWRkaW5nOiBcIjZweCAxMnB4XCIsXHJcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IFwiIzNmNTFiNVwiLFxyXG4gICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgIGJvcmRlclJhZGl1czogXCI0cHhcIixcclxuICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEwcHhcIixcclxuICAgICAgICB9fVxyXG4gICAgICA+XHJcbiAgICAgICAgQ2hvb3NlIEZpbGVzXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1pbWFnZVwiXHJcbiAgICAgICAgdHlwZT1cImZpbGVcIlxyXG4gICAgICAgIG11bHRpcGxlXHJcbiAgICAgICAgYWNjZXB0PVwiaW1hZ2UvKlwiXHJcbiAgICAgICAgb25DaGFuZ2U9e2hhbmRsZUNoYW5nZX1cclxuICAgICAgICBzdHlsZT17eyBkaXNwbGF5OiBcIm5vbmVcIiB9fVxyXG4gICAgICAvPlxyXG5cclxuICAgICAgey8qIHNpemUgbGltaXQgd2FybmluZyAqL31cclxuICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgIGZvbnRTaXplOiBcIjEycHhcIixcclxuICAgICAgICBjb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEwcHhcIlxyXG4gICAgICB9fT5cclxuICAgICAgICAqIEltYWdlIHNpemUgbXVzdCBub3QgZXhjZWVkIDEwTUJcclxuICAgICAgPC9kaXY+XHJcblxyXG4gICAgICB7LyogZXhpc3RpbmcgaW1hZ2VzICovfVxyXG4gICAgICB7ZXhpc3RpbmdJbWFnZXMubGVuZ3RoID4gMCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiMTBweFwiIH19PlxyXG4gICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICBzdHlsZT17eyBmb250U2l6ZTogXCIxMnB4XCIsIGNvbG9yOiBcIiM2NjZcIiwgbWFyZ2luQm90dG9tOiBcIjVweFwiIH19XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIEN1cnJlbnQgSW1hZ2VzOlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgZGlzcGxheTogXCJmbGV4XCIsXHJcbiAgICAgICAgICAgICAgZ2FwOiBcIjEwcHhcIixcclxuICAgICAgICAgICAgICBmbGV4V3JhcDogXCJ3cmFwXCIsXHJcbiAgICAgICAgICAgICAgYWxpZ25JdGVtczogXCJmbGV4LXN0YXJ0XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIHtleGlzdGluZ0ltYWdlcy5tYXAoKGltZywgaSkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGdsb2JhbEluZGV4ID0gaW1hZ2VzLmZpbmRJbmRleCgoeCkgPT4geCA9PT0gaW1nKTtcclxuICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICBrZXk9e2BvbGQtJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwicmVsYXRpdmVcIixcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgICAgICAgICAgc3JjPXtpbWcucHJldmlld1VybH1cclxuICAgICAgICAgICAgICAgICAgICBhbHQ9e2BPbGQgJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICAgIGhlaWdodDogXCIxMjBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiYXV0b1wiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyOiBcIjFweCBzb2xpZCAjZGRkXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZURlbGV0ZUltYWdlKGdsb2JhbEluZGV4KX1cclxuICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHJpZ2h0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6IFwibm9uZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjUwJVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgaGVpZ2h0OiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBqdXN0aWZ5Q29udGVudDogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6IFwiMFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgbGluZUhlaWdodDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIkRlbGV0ZSB0aGlzIGltYWdlXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHhcclxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICApO1xyXG4gICAgICAgICAgICB9KX1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIHByZXZpZXcgb2YgbmV3bHkgYWRkZWQgaW1hZ2VzICovfVxyXG4gICAgICB7bmV3SW1hZ2VzLmxlbmd0aCA+IDAgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIHN0eWxlPXt7IGZvbnRTaXplOiBcIjEycHhcIiwgY29sb3I6IFwiIzY2NlwiLCBtYXJnaW5Cb3R0b206IFwiNXB4XCIgfX1cclxuICAgICAgICAgID5cclxuICAgICAgICAgICAgTmV3IEltYWdlcyB0byBVcGxvYWQ6XHJcbiAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICBnYXA6IFwiMTBweFwiLFxyXG4gICAgICAgICAgICAgIGZsZXhXcmFwOiBcIndyYXBcIixcclxuICAgICAgICAgICAgICBhbGlnbkl0ZW1zOiBcImZsZXgtc3RhcnRcIixcclxuICAgICAgICAgICAgfX1cclxuICAgICAgICAgID5cclxuICAgICAgICAgICAge25ld0ltYWdlcy5tYXAoKGltZywgaSkgPT4ge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGdsb2JhbEluZGV4ID0gaW1hZ2VzLmZpbmRJbmRleCgoeCkgPT4geCA9PT0gaW1nKTtcclxuICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICBrZXk9e2BuZXctJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwicmVsYXRpdmVcIixcclxuICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImlubGluZS1ibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgICAgICAgICAgc3JjPXtpbWcucHJldmlld1VybH1cclxuICAgICAgICAgICAgICAgICAgICBhbHQ9e2BQcmV2aWV3ICR7aX1gfVxyXG4gICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICBoZWlnaHQ6IFwiMTIwcHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHdpZHRoOiBcImF1dG9cIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJvcmRlcjogXCIycHggc29saWQgIzRjYWY1MFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogXCJibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgICAgICAgIHsvKiBmaWxlIHNpemUgYmFkZ2UgKi99XHJcbiAgICAgICAgICAgICAgICAgIHtpbWcuZmlsZVNpemUgJiYgKFxyXG4gICAgICAgICAgICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHBvc2l0aW9uOiBcImFic29sdXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgbGVmdDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBpbWcuZmlsZVNpemUgPiAxMCAqIDEwMjQgKiAxMDI0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPyBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDogXCJyZ2JhKDAsIDAsIDAsIDAuNilcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgcGFkZGluZzogXCIycHggNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGJvcmRlclJhZGl1czogXCI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgZm9udFNpemU6IFwiMTBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgICB7Zm9ybWF0RmlsZVNpemUoaW1nLmZpbGVTaXplKX1cclxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgKX1cclxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZURlbGV0ZUltYWdlKGdsb2JhbEluZGV4KX1cclxuICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHRvcDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHJpZ2h0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcInJnYmEoMjQ0LCA2NywgNTQsIDAuOSlcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6IFwibm9uZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjUwJVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgaGVpZ2h0OiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGN1cnNvcjogXCJwb2ludGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImZsZXhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBqdXN0aWZ5Q29udGVudDogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6IFwiMFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgbGluZUhlaWdodDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlJlbW92ZSB0aGlzIGltYWdlXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHhcclxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICApO1xyXG4gICAgICAgICAgICB9KX1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBVcGxvYWRJbWFnZTtcclxuIiwiLy91cGxvYWQtbWFya2VyLmpzeFxyXG4vLyBzaW5nbGUgbWFya2VyIGltYWdlIHVwbG9hZFxyXG5pbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUgfSBmcm9tIFwicmVhY3RcIjtcclxuXHJcbmNvbnN0IFVwbG9hZE1hcmtlciA9IChwcm9wcykgPT4ge1xyXG4gIGNvbnN0IHsgb25DaGFuZ2UsIHByb3BlcnR5LCByZWNvcmQgfSA9IHByb3BzO1xyXG5cclxuICBjb25zdCBbcHJldmlldywgc2V0UHJldmlld10gPSB1c2VTdGF0ZShudWxsKTsgLy8gbmV3bHkgc2VsZWN0ZWQgaW1hZ2UgcHJldmlld1xyXG5cclxuICAvLyBnZXQgdGhlIGV4aXN0aW5nIG1hcmtlciBVUkwgZm9yIHRoZSBlZGl0IHBhZ2VcclxuICBjb25zdCBvbGRNYXJrZXJJbWFnZSA9IHJlY29yZD8ucGFyYW1zPy5tYXJrZXJJbWFnZVVybCB8fCBudWxsO1xyXG5cclxuICBjb25zdCBoYW5kbGVDaGFuZ2UgPSAoZXZlbnQpID0+IHtcclxuICAgIGNvbnN0IGZpbGUgPSBldmVudC50YXJnZXQuZmlsZXNbMF07IC8vIG9ubHkgdGFrZSB0aGUgZmlyc3QgZmlsZVxyXG5cclxuICAgIGlmICghZmlsZSkgcmV0dXJuO1xyXG5cclxuICAgIC8vIHRlbGwgQWRtaW5KUyBhYm91dCB0aGUgZmlsZSDigJQgbmVlZHMgdG8gYmUgaW4gYXJyYXkgZm9ybWF0XHJcbiAgICBpZiAob25DaGFuZ2UpIHtcclxuICAgICAgb25DaGFuZ2UocHJvcGVydHkucGF0aCwgW2ZpbGVdKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBnZW5lcmF0ZSBwcmV2aWV3XHJcbiAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xyXG4gICAgcmVhZGVyLm9ubG9hZCA9IChlKSA9PiB7XHJcbiAgICAgIHNldFByZXZpZXcoZS50YXJnZXQucmVzdWx0KTtcclxuICAgIH07XHJcbiAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IFwiMjRweFwiIH19PlxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIGRpc3BsYXk6IFwiYmxvY2tcIixcclxuICAgICAgICAgIGZvbnRTaXplOiBcIjE2cHhcIixcclxuICAgICAgICAgIGZvbnRXZWlnaHQ6IFwiNjAwXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTJweFwiLFxyXG4gICAgICAgICAgY29sb3I6IFwiIzMzM1wiLFxyXG4gICAgICAgICAgYm9yZGVyTGVmdDogXCI0cHggc29saWQgI2Y0NDMzNlwiLFxyXG4gICAgICAgICAgcGFkZGluZ0xlZnQ6IFwiMTJweFwiXHJcbiAgICAgICAgfX1cclxuICAgICAgPlxyXG4gICAgICAgIHtwcm9wZXJ0eS5sYWJlbCB8fCBcIlVwbG9hZCBNYXJrZXIgSW1hZ2VcIn1cclxuICAgICAgPC9sYWJlbD5cclxuXHJcbiAgICAgIHsvKiB1cGxvYWQgYnV0dG9uICovfVxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIHBhZGRpbmc6IFwiNnB4IDEycHhcIixcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgICBjb2xvcjogXCJ3aGl0ZVwiLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgY3Vyc29yOiBcInBvaW50ZXJcIixcclxuICAgICAgICAgIGRpc3BsYXk6IFwiaW5saW5lLWJsb2NrXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTBweFwiLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICBDaG9vc2UgTWFya2VyIEltYWdlXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1tYXJrZXJcIlxyXG4gICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICBhY2NlcHQ9XCJpbWFnZS8qXCJcclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHN0eWxlPXt7IGRpc3BsYXk6IFwibm9uZVwiIH19XHJcbiAgICAgIC8+XHJcblxyXG4gICAgICB7Lyogc2hvdyBuZXcgaW1hZ2UgcHJldmlldyBpZiBhIGZpbGUgd2FzIHNlbGVjdGVkICovfVxyXG4gICAgICB7cHJldmlldyAmJiAoXHJcbiAgICAgICAgPGRpdj5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXtwcmV2aWV3fVxyXG4gICAgICAgICAgICBhbHQ9XCJNYXJrZXIgUHJldmlld1wiXHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWF4V2lkdGg6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBtYXhIZWlnaHQ6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBib3JkZXI6IFwiMnB4IHNvbGlkICMwMDAwMDBcIixcclxuICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIG5vIG5ldyBpbWFnZSDigJQgc2hvdyB0aGUgZXhpc3Rpbmcgb25lICovfVxyXG4gICAgICB7IXByZXZpZXcgJiYgb2xkTWFya2VySW1hZ2UgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgIHNyYz17b2xkTWFya2VySW1hZ2V9XHJcbiAgICAgICAgICAgIGFsdD1cIk9sZCBNYXJrZXJcIlxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIG1heFdpZHRoOiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgbWF4SGVpZ2h0OiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyOiBcIjJweCBzb2xpZCAjY2NjXCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgLz5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuXHJcbiAgICAgIHshcHJldmlldyAmJiAhb2xkTWFya2VySW1hZ2UgJiYgKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiBcIiM5OTlcIiwgZm9udFNpemU6IFwiMTRweFwiIH19PlBsZWFzZSB1cGxvYWQgbWFya2VyJ3MgaW1hZ2UuIDwvcD5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBVcGxvYWRNYXJrZXI7XHJcbiIsIi8vIFNob3dJbWFnZS5qc3hcclxuLy8gaW1hZ2UgZGlzcGxheSBjb21wb25lbnQg4oCUIHN1cHBvcnRzIGdyaWQsIGNhcm91c2VsLCBhbmQgc2luZ2xlIG1vZGVcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xyXG5cclxuLy8gcHVsbCBhcnJheSBvdXQgb2YgZmxhdHRlbmVkIHJlY29yZC5wYXJhbXNcclxuY29uc3QgZXh0cmFjdEFycmF5ID0gKHBhcmFtcywgZmllbGROYW1lKSA9PiB7XHJcbiAgaWYgKEFycmF5LmlzQXJyYXkocGFyYW1zPy5bZmllbGROYW1lXSkpIHJldHVybiBwYXJhbXNbZmllbGROYW1lXTtcclxuICBjb25zdCBhcnIgPSBbXTtcclxuICBsZXQgaSA9IDA7XHJcbiAgd2hpbGUgKHBhcmFtcz8uW2Ake2ZpZWxkTmFtZX0uJHtpfWBdKSB7XHJcbiAgICBhcnIucHVzaChwYXJhbXNbYCR7ZmllbGROYW1lfS4ke2l9YF0pO1xyXG4gICAgaSsrO1xyXG4gIH1cclxuICByZXR1cm4gYXJyO1xyXG59O1xyXG5cclxuLy8gc2hhcmVkIHRpdGxlIHN0eWxlXHJcbmNvbnN0IHRpdGxlU3R5bGUgPSAoY29sb3IpID0+ICh7XHJcbiAgZm9udFNpemU6ICcxNnB4JyxcclxuICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICBjb2xvcjogJyMzMzMnLFxyXG4gIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHtjb2xvcn1gLFxyXG4gIHBhZGRpbmdMZWZ0OiAnMTJweCcsXHJcbn0pO1xyXG5cclxuLy8gZ3JpZCBtb2RlIOKAlCBzaG93cyBhbGwgaW1hZ2VzIHNpZGUgYnkgc2lkZVxyXG5jb25zdCBHcmlkTW9kZSA9ICh7IHVybHMgfSkgPT4gKFxyXG4gIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2ZsZXgnLCBnYXA6ICcxNnB4JywgZmxleFdyYXA6ICd3cmFwJywgYWxpZ25JdGVtczogJ2ZsZXgtc3RhcnQnIH19PlxyXG4gICAge3VybHMubWFwKCh1cmwsIGkpID0+IChcclxuICAgICAgPGltZ1xyXG4gICAgICAgIGtleT17aX1cclxuICAgICAgICBzcmM9e3VybH1cclxuICAgICAgICBhbHQ9e2BJbWFnZSAke2kgKyAxfWB9XHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIGhlaWdodDogJzIwMHB4JyxcclxuICAgICAgICAgIHdpZHRoOiAnYXV0bycsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgYm9yZGVyOiAnMXB4IHNvbGlkICNkZGQnLFxyXG4gICAgICAgICAgYm94U2hhZG93OiAnMCAycHggNHB4IHJnYmEoMCwwLDAsMC4xKScsXHJcbiAgICAgICAgICB0cmFuc2l0aW9uOiAndHJhbnNmb3JtIDAuMnMsIGJveC1zaGFkb3cgMC4ycycsXHJcbiAgICAgICAgICBjdXJzb3I6ICdwb2ludGVyJyxcclxuICAgICAgICB9fVxyXG4gICAgICAgIG9uTW91c2VFbnRlcj17KGUpID0+IHtcclxuICAgICAgICAgIGUuY3VycmVudFRhcmdldC5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlWSgtMnB4KSc7XHJcbiAgICAgICAgICBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYm94U2hhZG93ID0gJzAgNHB4IDEycHggcmdiYSgwLDAsMCwwLjE1KSc7XHJcbiAgICAgICAgfX1cclxuICAgICAgICBvbk1vdXNlTGVhdmU9eyhlKSA9PiB7XHJcbiAgICAgICAgICBlLmN1cnJlbnRUYXJnZXQuc3R5bGUudHJhbnNmb3JtID0gJ3RyYW5zbGF0ZVkoMCknO1xyXG4gICAgICAgICAgZS5jdXJyZW50VGFyZ2V0LnN0eWxlLmJveFNoYWRvdyA9ICcwIDJweCA0cHggcmdiYSgwLDAsMCwwLjEpJztcclxuICAgICAgICB9fVxyXG4gICAgICAvPlxyXG4gICAgKSl9XHJcbiAgPC9kaXY+XHJcbik7XHJcblxyXG4vLyBjYXJvdXNlbCBtb2RlIOKAlCBvbmUgaW1hZ2UgYXQgYSB0aW1lIHdpdGggcHJldi9uZXh0IGJ1dHRvbnNcclxuY29uc3QgQ2Fyb3VzZWxNb2RlID0gKHsgdXJscyB9KSA9PiB7XHJcbiAgY29uc3QgW2luZGV4LCBzZXRJbmRleF0gPSB1c2VTdGF0ZSgwKTtcclxuICBjb25zdCBidG5TdHlsZSA9IChkaXNhYmxlZCkgPT4gKHtcclxuICAgIHBhZGRpbmc6ICcxMHB4IDE1cHgnLFxyXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2UwZTBlMCcsXHJcbiAgICBib3JkZXI6ICdub25lJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBjdXJzb3I6IGRpc2FibGVkID8gJ25vdC1hbGxvd2VkJyA6ICdwb2ludGVyJyxcclxuICAgIGZvbnRTaXplOiAnMjBweCcsXHJcbiAgICBmb250V2VpZ2h0OiAnYm9sZCcsXHJcbiAgICBtaW5XaWR0aDogJzQ0cHgnLFxyXG4gICAgb3BhY2l0eTogZGlzYWJsZWQgPyAwLjMgOiAxLFxyXG4gIH0pO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPD5cclxuICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogJzE0cHgnLCBmb250V2VpZ2h0OiAnNjAwJywgY29sb3I6ICcjNjY2JywgbWFyZ2luQm90dG9tOiAnMTJweCcgfX0+XHJcbiAgICAgICAge2luZGV4ICsgMX0gLyB7dXJscy5sZW5ndGh9XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgICA8ZGl2IHN0eWxlPXt7IGRpc3BsYXk6ICdmbGV4JywgYWxpZ25JdGVtczogJ2NlbnRlcicsIGp1c3RpZnlDb250ZW50OiAnY2VudGVyJywgZ2FwOiAnMTBweCcgfX0+XHJcbiAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9e2J0blN0eWxlKGluZGV4ID09PSAwKX0gb25DbGljaz17KCkgPT4gc2V0SW5kZXgoaSA9PiBpIC0gMSl9IGRpc2FibGVkPXtpbmRleCA9PT0gMH0+Jmx0OzwvYnV0dG9uPlxyXG4gICAgICAgIDxpbWcgc3JjPXt1cmxzW2luZGV4XX0gYWx0PXtgSW1hZ2UgJHtpbmRleCArIDF9YH0gc3R5bGU9e3sgbWF4V2lkdGg6ICc2MDBweCcsIG1heEhlaWdodDogJzQ1MHB4JywgYm9yZGVyUmFkaXVzOiAnOHB4JywgYm9yZGVyOiAnMXB4IHNvbGlkICNkZGQnLCBib3hTaGFkb3c6ICcwIDJweCA0cHggcmdiYSgwLDAsMCwwLjEpJyB9fSAvPlxyXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIHN0eWxlPXtidG5TdHlsZShpbmRleCA9PT0gdXJscy5sZW5ndGggLSAxKX0gb25DbGljaz17KCkgPT4gc2V0SW5kZXgoaSA9PiBpICsgMSl9IGRpc2FibGVkPXtpbmRleCA9PT0gdXJscy5sZW5ndGggLSAxfT4mZ3Q7PC9idXR0b24+XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC8+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHNpbmdsZSBtb2RlIOKAlCBmaXhlZCBzaXplIGJveCwgb25lIGltYWdlIG9ubHlcclxuY29uc3QgU2luZ2xlTW9kZSA9ICh7IHVybCwgc2l6ZSA9IDIwMCB9KSA9PiAoXHJcbiAgPGRpdiBzdHlsZT17e1xyXG4gICAgd2lkdGg6IHNpemUsXHJcbiAgICBoZWlnaHQ6IHNpemUsXHJcbiAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgYm9yZGVyOiAnMnB4IHNvbGlkICMwMDAnLFxyXG4gICAgb3ZlcmZsb3c6ICdoaWRkZW4nLFxyXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2ZhZmFmYScsXHJcbiAgICBkaXNwbGF5OiAnZmxleCcsXHJcbiAgICBhbGlnbkl0ZW1zOiAnY2VudGVyJyxcclxuICAgIGp1c3RpZnlDb250ZW50OiAnY2VudGVyJyxcclxuICB9fT5cclxuICAgIDxpbWcgc3JjPXt1cmx9IGFsdD1cIkltYWdlXCIgc3R5bGU9e3sgd2lkdGg6ICcxMDAlJywgaGVpZ2h0OiAnMTAwJScsIG9iamVjdEZpdDogJ2NvbnRhaW4nIH19IC8+XHJcbiAgPC9kaXY+XHJcbik7XHJcblxyXG4vLyB0aGUgbWFpbiBjb21wb25lbnQg4oCUIHBpY2tzIHdoaWNoIG1vZGUgdG8gdXNlXHJcbmNvbnN0IFNob3dJbWFnZUJhc2UgPSAoe1xyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnIzNmNTFiNScsXHJcbiAgbW9kZSA9ICdncmlkJyxcclxuICBzaXplLFxyXG4gIGVtcHR5VGV4dCA9ICdObyBpbWFnZXMgYXZhaWxhYmxlJyxcclxufSkgPT4ge1xyXG4gIGNvbnN0IGlzU2luZ2xlID0gbW9kZSA9PT0gJ3NpbmdsZSc7XHJcbiAgY29uc3QgdXJscyA9IGlzU2luZ2xlXHJcbiAgICA/IFtyZWNvcmQ/LnBhcmFtcz8uW2ZpZWxkTmFtZV1dLmZpbHRlcihCb29sZWFuKVxyXG4gICAgOiBleHRyYWN0QXJyYXkocmVjb3JkPy5wYXJhbXMsIGZpZWxkTmFtZSk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzI0cHgnIH19PlxyXG4gICAgICA8aDMgc3R5bGU9e3RpdGxlU3R5bGUoY29sb3IpfT57dGl0bGV9PC9oMz5cclxuICAgICAge3VybHMubGVuZ3RoID09PSAwID8gKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScgfX0+e2VtcHR5VGV4dH08L3A+XHJcbiAgICAgICkgOiBtb2RlID09PSAnZ3JpZCcgPyAoXHJcbiAgICAgICAgPEdyaWRNb2RlIHVybHM9e3VybHN9IC8+XHJcbiAgICAgICkgOiBtb2RlID09PSAnY2Fyb3VzZWwnID8gKFxyXG4gICAgICAgIDxDYXJvdXNlbE1vZGUgdXJscz17dXJsc30gLz5cclxuICAgICAgKSA6IChcclxuICAgICAgICA8U2luZ2xlTW9kZSB1cmw9e3VybHNbMF19IHNpemU9e3NpemV9IC8+XHJcbiAgICAgICl9XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59O1xyXG5cclxuLy8gcHJlc2V0IGNvbXBvbmVudHNcclxuZXhwb3J0IGNvbnN0IFNob3dJbWFnZSA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93SW1hZ2VCYXNlIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW1hZ2VVcmxzXCIgdGl0bGU9XCJJbWFnZVwiIGNvbG9yPVwiIzNmNTFiNVwiIG1vZGU9XCJncmlkXCIgLz5cclxuKTtcclxuXHJcbmV4cG9ydCBjb25zdCBTaG93SW1hZ2VzID0gKHByb3BzKSA9PiAoXHJcbiAgPFNob3dJbWFnZUJhc2Ugey4uLnByb3BzfSBmaWVsZE5hbWU9XCJpbWFnZXNcIiB0aXRsZT1cIkltYWdlc1wiIGNvbG9yPVwiIzNmNTFiNVwiIG1vZGU9XCJjYXJvdXNlbFwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd01hcmtlciA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93SW1hZ2VCYXNlIHsuLi5wcm9wc30gZmllbGROYW1lPVwibWFya2VySW1hZ2VVcmxcIiB0aXRsZT1cIk1hcmtlclwiIGNvbG9yPVwiI2Y0NDMzNlwiIG1vZGU9XCJzaW5nbGVcIiBzaXplPXsyMDB9IGVtcHR5VGV4dD1cIk5vIG1hcmtlciBpbWFnZSBhdmFpbGFibGVcIiAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgU2hvd0ltYWdlQmFzZTtcclxuIiwiLy8gbWFya2VyLmpzeFxyXG4vLyBzaG93IG1hcmtlciBpbWFnZSArIGNoZWNrIGl0cyBWdWZvcmlhIHRyYWNraW5nIHJhdGluZ1xyXG5pbXBvcnQgeyB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcclxuXHJcbmNvbnN0IFNob3dNYXJrZXIgPSAoeyByZWNvcmQgfSkgPT4ge1xyXG4gIGNvbnN0IFtyYXRpbmcsIHNldFJhdGluZ10gPSB1c2VTdGF0ZShudWxsKTtcclxuICBjb25zdCBbc3RhdHVzLCBzZXRTdGF0dXNdID0gdXNlU3RhdGUobnVsbCk7XHJcbiAgY29uc3QgW2xvYWRpbmcsIHNldExvYWRpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xyXG4gIGNvbnN0IFtlcnJvciwgc2V0RXJyb3JdID0gdXNlU3RhdGUobnVsbCk7XHJcblxyXG4gIGNvbnN0IG1hcmtlckltYWdlVXJsID0gcmVjb3JkPy5wYXJhbXM/Lm1hcmtlckltYWdlVXJsO1xyXG4gIGNvbnN0IHRhcmdldElkID0gcmVjb3JkPy5wYXJhbXM/LnRhcmdldElkO1xyXG5cclxuICBjb25zdCBoYW5kbGVDaGVja1JhdGluZyA9IGFzeW5jICgpID0+IHtcclxuICAgIGlmICghdGFyZ2V0SWQpIHtcclxuICAgICAgc2V0RXJyb3IoJ05vIG1hcmtlciBJRCBmb3VuZCcpO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgc2V0TG9hZGluZyh0cnVlKTtcclxuICAgIHNldEVycm9yKG51bGwpO1xyXG5cclxuICAgIHRyeSB7XHJcbiAgICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZmV0Y2goYC9tYXJrZXItcmF0aW5nP3RhcmdldElkPSR7ZW5jb2RlVVJJQ29tcG9uZW50KHRhcmdldElkKX1gKTtcclxuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlc3BvbnNlLmpzb24oKTtcclxuXHJcbiAgICAgIGlmICghcmVzcG9uc2Uub2spIHtcclxuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoZGF0YS5lcnJvciB8fCAnRmFpbGVkIHRvIGdldCByYXRpbmcnKTtcclxuICAgICAgfVxyXG5cclxuICAgICAgc2V0U3RhdHVzKGRhdGEuc3RhdHVzKTtcclxuICAgICAgc2V0UmF0aW5nKGRhdGEudHJhY2tpbmdSYXRpbmcpO1xyXG4gICAgfSBjYXRjaCAoZXJyKSB7XHJcbiAgICAgIHNldEVycm9yKGVyci5tZXNzYWdlKTtcclxuICAgIH0gZmluYWxseSB7XHJcbiAgICAgIHNldExvYWRpbmcoZmFsc2UpO1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIC8vIGRyYXcgc3RhciByYXRpbmcgaWNvbnNcclxuICBjb25zdCByZW5kZXJTdGFycyA9IChyYXRpbmcpID0+IHtcclxuICAgIGlmIChyYXRpbmcgPT09IG51bGwgfHwgcmF0aW5nID09PSB1bmRlZmluZWQpIHJldHVybiBudWxsO1xyXG4gICAgY29uc3Qgc3RhcnMgPSBbXTtcclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XHJcbiAgICAgIHN0YXJzLnB1c2goXHJcbiAgICAgICAgPHNwYW4ga2V5PXtpfSBzdHlsZT17eyBjb2xvcjogaSA8IHJhdGluZyA/ICcjZmZjMTA3JyA6ICcjZTBlMGUwJywgZm9udFNpemU6ICcyMHB4JyB9fT5cclxuICAgICAgICAgIOKYhVxyXG4gICAgICAgIDwvc3Bhbj5cclxuICAgICAgKTtcclxuICAgIH1cclxuICAgIHJldHVybiBzdGFycztcclxuICB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt7XHJcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgIGJvcmRlckxlZnQ6ICc0cHggc29saWQgI2Y0NDMzNicsXHJcbiAgICAgICAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxuICAgICAgfX0+XHJcbiAgICAgICAgTWFya2VyXHJcbiAgICAgIDwvaDM+XHJcblxyXG4gICAgICB7LyogbWFya2VyIGltYWdlICovfVxyXG4gICAgICB7bWFya2VySW1hZ2VVcmwgPyAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgd2lkdGg6IDIwMCxcclxuICAgICAgICAgIGhlaWdodDogMjAwLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiAnOHB4JyxcclxuICAgICAgICAgIGJvcmRlcjogJzJweCBzb2xpZCAjMDAwJyxcclxuICAgICAgICAgIG92ZXJmbG93OiAnaGlkZGVuJyxcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmYWZhZmEnLFxyXG4gICAgICAgICAgZGlzcGxheTogJ2ZsZXgnLFxyXG4gICAgICAgICAgYWxpZ25JdGVtczogJ2NlbnRlcicsXHJcbiAgICAgICAgICBqdXN0aWZ5Q29udGVudDogJ2NlbnRlcicsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxNnB4JyxcclxuICAgICAgICB9fT5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXttYXJrZXJJbWFnZVVybH1cclxuICAgICAgICAgICAgYWx0PVwiTWFya2VyXCJcclxuICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6ICcxMDAlJywgaGVpZ2h0OiAnMTAwJScsIG9iamVjdEZpdDogJ2NvbnRhaW4nIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApIDogKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScsIG1hcmdpbkJvdHRvbTogJzE2cHgnIH19Pk5vIG1hcmtlciBpbWFnZSBhdmFpbGFibGU8L3A+XHJcbiAgICAgICl9XHJcblxyXG4gICAgICB7LyogcmF0aW5nIHNlY3Rpb24gKi99XHJcbiAgICAgIHt0YXJnZXRJZCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgcGFkZGluZzogJzEycHgnLFxyXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Y1ZjVmNScsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgbWF4V2lkdGg6ICczMDBweCcsXHJcbiAgICAgICAgfX0+XHJcbiAgICAgICAgICB7Lyogc2hvdyByYXRpbmcg4oCUIGhpZGUgd2hpbGUgc3RpbGwgcHJvY2Vzc2luZyAqL31cclxuICAgICAgICAgIHtyYXRpbmcgIT09IG51bGwgJiYgc3RhdHVzICE9PSAncHJvY2Vzc2luZycgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzEycHgnIH19PlxyXG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2ZsZXgnLCBhbGlnbkl0ZW1zOiAnY2VudGVyJywgZ2FwOiAnOHB4JyB9fT5cclxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRXZWlnaHQ6ICc2MDAnLCBjb2xvcjogJyMzMzMnIH19PlJhdGluZzo8L3NwYW4+XHJcbiAgICAgICAgICAgICAgICB7cmVuZGVyU3RhcnMocmF0aW5nKX1cclxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGNvbG9yOiAnIzY2NicgfX0+KHtyYXRpbmd9LzUpPC9zcGFuPlxyXG4gICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICl9XHJcblxyXG4gICAgICAgICAgey8qIHNob3cgc3RhdHVzIGlmIG5vdCBzdWNjZXNzICovfVxyXG4gICAgICAgICAge3N0YXR1cyAmJiBzdGF0dXMgIT09ICdzdWNjZXNzJyAmJiAoXHJcbiAgICAgICAgICAgIDxkaXYgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICAgICAgICBwYWRkaW5nOiAnOHB4JyxcclxuICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNmZmYzZTAnIDogJyNmZmViZWUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNlNjUxMDAnIDogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtzdGF0dXMgPT09ICdwcm9jZXNzaW5nJyA/ICfij7MgTWFya2VyIGlzIHN0aWxsIHByb2Nlc3NpbmcuLi4nIDogYFN0YXR1czogJHtzdGF0dXN9YH1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBzaG93IGVycm9yIG1lc3NhZ2UgKi99XHJcbiAgICAgICAgICB7ZXJyb3IgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgICAgICAgcGFkZGluZzogJzhweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZWJlZScsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgICAgICAgICAgICBjb2xvcjogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtlcnJvcn1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBjaGVjayByYXRpbmcgYnV0dG9uICovfVxyXG4gICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgb25DbGljaz17aGFuZGxlQ2hlY2tSYXRpbmd9XHJcbiAgICAgICAgICAgIGRpc2FibGVkPXtsb2FkaW5nfVxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIHBhZGRpbmc6ICc4cHggMTZweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBsb2FkaW5nID8gJyNiZGJkYmQnIDogJyNmNDQzMzYnLFxyXG4gICAgICAgICAgICAgIGNvbG9yOiAnd2hpdGUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlcjogJ25vbmUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY3Vyc29yOiBsb2FkaW5nID8gJ25vdC1hbGxvd2VkJyA6ICdwb2ludGVyJyxcclxuICAgICAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxyXG4gICAgICAgICAgICAgIGZvbnRXZWlnaHQ6ICc1MDAnLFxyXG4gICAgICAgICAgICAgIHRyYW5zaXRpb246ICdiYWNrZ3JvdW5kLWNvbG9yIDAuMnMnLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlRW50ZXI9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNkMzJmMmYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlTGVhdmU9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNmNDQzMzYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7bG9hZGluZyA/ICdDaGVja2luZy4uLicgOiByYXRpbmcgIT09IG51bGwgPyAnUmVmcmVzaCBSYXRpbmcnIDogJ0NoZWNrIFJhdGluZyd9XHJcbiAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93TWFya2VyO1xyXG4iLCIvLyBTaG93RmllbGQuanN4XHJcbi8vIHJldXNhYmxlIHNob3cgZmllbGQgY29tcG9uZW50XHJcbmltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XHJcblxyXG4vLyBjb2xvciB0aGVtZVxyXG5jb25zdCBDT0xPUlMgPSB7XHJcbiAgZ3JlZW46ICcjNGNhZjUwJyxcclxuICBvcmFuZ2U6ICcjZmY5ODAwJyxcclxuICBwdXJwbGU6ICcjOWMyN2IwJyxcclxuICBibHVlOiAnIzIxOTZmMycsXHJcbn07XHJcblxyXG4vLyB0d28gbGF5b3V0IHN0eWxlcyBmb3IgdGhlIGNvbnRlbnQgYXJlYVxyXG5jb25zdCBWQVJJQU5UUyA9IHtcclxuICBpbmxpbmU6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgcGFkZGluZzogJzhweCAxMnB4JyxcclxuICAgIGJhY2tncm91bmRDb2xvcjogJyNmNWY1ZjUnLFxyXG4gICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgIGRpc3BsYXk6ICdpbmxpbmUtYmxvY2snLFxyXG4gIH0sXHJcbiAgYmxvY2s6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgbGluZUhlaWdodDogJzEuNicsXHJcbiAgICBwYWRkaW5nOiAnMTJweCcsXHJcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmFmYWZhJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2UwZTBlMCcsXHJcbiAgICB3aGl0ZVNwYWNlOiAncHJlLXdyYXAnLFxyXG4gICAgd29yZEJyZWFrOiAnYnJlYWstd29yZCcsXHJcbiAgICBvdmVyZmxvd1dyYXA6ICdicmVhay13b3JkJyxcclxuICB9LFxyXG59O1xyXG5cclxuLy8gZm9ybWF0IGRhdGUgdG8gYSByZWFkYWJsZSBzdHJpbmdcclxuZXhwb3J0IGNvbnN0IGZvcm1hdERhdGUgPSAoZGF0ZVN0cmluZykgPT4ge1xyXG4gIGlmICghZGF0ZVN0cmluZykgcmV0dXJuIG51bGw7XHJcbiAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKGRhdGVTdHJpbmcpO1xyXG4gIHJldHVybiBkYXRlLnRvTG9jYWxlU3RyaW5nKCd6aC1DTicsIHtcclxuICAgIHllYXI6ICdudW1lcmljJyxcclxuICAgIG1vbnRoOiAnMi1kaWdpdCcsXHJcbiAgICBkYXk6ICcyLWRpZ2l0JyxcclxuICAgIGhvdXI6ICcyLWRpZ2l0JyxcclxuICAgIG1pbnV0ZTogJzItZGlnaXQnLFxyXG4gICAgaG91cjEyOiBmYWxzZSxcclxuICB9KTtcclxufTtcclxuXHJcbi8vIHRoZSBtYWluIGNvbXBvbmVudFxyXG5jb25zdCBTaG93RmllbGQgPSAoe1xyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnZ3JlZW4nLFxyXG4gIHZhcmlhbnQgPSAnaW5saW5lJyxcclxuICBmb3JtYXR0ZXIsXHJcbiAgZW1wdHlUZXh0ID0gJ04vQScsXHJcbn0pID0+IHtcclxuICBjb25zdCB2YWx1ZSA9IHJlY29yZD8ucGFyYW1zPy5bZmllbGROYW1lXTtcclxuICBjb25zdCB0aGVtZUNvbG9yID0gQ09MT1JTW2NvbG9yXSB8fCBjb2xvcjtcclxuICBjb25zdCBjb250ZW50U3R5bGUgPSBWQVJJQU5UU1t2YXJpYW50XSB8fCBWQVJJQU5UUy5pbmxpbmU7XHJcbiAgY29uc3QgZGlzcGxheVZhbHVlID0gZm9ybWF0dGVyID8gZm9ybWF0dGVyKHZhbHVlKSA6IHZhbHVlO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGgzIHN0eWxlPXt7XHJcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHt0aGVtZUNvbG9yfWAsXHJcbiAgICAgICAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxuICAgICAgfX0+XHJcbiAgICAgICAge3RpdGxlfVxyXG4gICAgICA8L2gzPlxyXG4gICAgICA8ZGl2IHN0eWxlPXtjb250ZW50U3R5bGV9PlxyXG4gICAgICAgIHtkaXNwbGF5VmFsdWUgfHwgPHNwYW4gc3R5bGU9e3sgY29sb3I6ICcjOTk5JyB9fT57ZW1wdHlUZXh0fTwvc3Bhbj59XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHByZXNldCBjb21wb25lbnRzIHdpdGggZml4ZWQgc2V0dGluZ3NcclxuZXhwb3J0IGNvbnN0IFNob3dUaXRsZSA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ0aXRsZVwiIHRpdGxlPVwiVGl0bGVcIiBjb2xvcj1cImdyZWVuXCIgdmFyaWFudD1cImlubGluZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd0ludHJvZHVjdGlvbiA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJpbnRyb2R1Y3Rpb25cIiB0aXRsZT1cIkludHJvZHVjdGlvblwiIGNvbG9yPVwib3JhbmdlXCIgdmFyaWFudD1cImJsb2NrXCIgZW1wdHlUZXh0PVwiTm8gaW50cm9kdWN0aW9uIGF2YWlsYWJsZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd1VwZGF0ZWRBdCA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ1cGRhdGVkQXRcIiB0aXRsZT1cIkxhc3QgVXBkYXRlZFwiIGNvbG9yPVwiYmx1ZVwiIHZhcmlhbnQ9XCJpbmxpbmVcIiBmb3JtYXR0ZXI9e2Zvcm1hdERhdGV9IC8+XHJcbik7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93RmllbGQ7XHJcbiIsIi8vIEVkaXRGaWVsZC5qc3hcclxuLy8gcmV1c2FibGUgZWRpdCBmaWVsZCBjb21wb25lbnRcclxuaW1wb3J0IFJlYWN0IGZyb20gJ3JlYWN0JztcclxuXHJcbi8vIGNvbG9yIHRoZW1lXHJcbmNvbnN0IENPTE9SUyA9IHtcclxuICBncmVlbjogJyM0Y2FmNTAnLFxyXG4gIG9yYW5nZTogJyNmZjk4MDAnLFxyXG4gIHB1cnBsZTogJyM5YzI3YjAnLFxyXG4gIGJsdWU6ICcjMjE5NmYzJyxcclxufTtcclxuXHJcbmNvbnN0IEZPQ1VTX1NIQURPV1MgPSB7XHJcbiAgJyM0Y2FmNTAnOiAncmdiYSg3NiwgMTc1LCA4MCwgMC4xKScsXHJcbiAgJyNmZjk4MDAnOiAncmdiYSgyNTUsIDE1MiwgMCwgMC4xKScsXHJcbiAgJyM5YzI3YjAnOiAncmdiYSgxNTYsIDM5LCAxNzYsIDAuMSknLFxyXG4gICcjMjE5NmYzJzogJ3JnYmEoMzMsIDE1MCwgMjQzLCAwLjEpJyxcclxufTtcclxuXHJcbi8vIHRoZSBtYWluIGNvbXBvbmVudFxyXG5jb25zdCBFZGl0RmllbGQgPSAoe1xyXG4gIG9uQ2hhbmdlLFxyXG4gIHByb3BlcnR5LFxyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnZ3JlZW4nLFxyXG4gIGZpZWxkVHlwZSA9ICd0ZXh0JyxcclxuICBwbGFjZWhvbGRlciA9ICcnLFxyXG4gIHJvd3MgPSA2LFxyXG4gIHJlcXVpcmVkID0gZmFsc2UsXHJcbn0pID0+IHtcclxuICBjb25zdCB2YWx1ZSA9IHJlY29yZD8ucGFyYW1zPy5bZmllbGROYW1lXSB8fCAnJztcclxuICBjb25zdCB0aGVtZUNvbG9yID0gQ09MT1JTW2NvbG9yXSB8fCBjb2xvcjtcclxuICBjb25zdCBmb2N1c1NoYWRvdyA9IEZPQ1VTX1NIQURPV1NbdGhlbWVDb2xvcl0gfHwgJ3JnYmEoMCwgMCwgMCwgMC4xKSc7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoYW5nZSA9IChlKSA9PiBvbkNoYW5nZShwcm9wZXJ0eS5wYXRoLCBlLnRhcmdldC52YWx1ZSk7XHJcbiAgY29uc3QgaGFuZGxlRm9jdXMgPSAoZSkgPT4ge1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm9yZGVyQ29sb3IgPSB0aGVtZUNvbG9yO1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm94U2hhZG93ID0gYDAgMCAwIDNweCAke2ZvY3VzU2hhZG93fWA7XHJcbiAgfTtcclxuICBjb25zdCBoYW5kbGVCbHVyID0gKGUpID0+IHtcclxuICAgIGUudGFyZ2V0LnN0eWxlLmJvcmRlckNvbG9yID0gJyNkZGQnO1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm94U2hhZG93ID0gJ25vbmUnO1xyXG4gIH07XHJcblxyXG4gIGNvbnN0IGJhc2VTdHlsZSA9IHtcclxuICAgIHdpZHRoOiAnMTAwJScsXHJcbiAgICBwYWRkaW5nOiAnMTBweCAxMnB4JyxcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2RkZCcsXHJcbiAgICBib3JkZXJSYWRpdXM6ICc0cHgnLFxyXG4gICAgb3V0bGluZTogJ25vbmUnLFxyXG4gICAgdHJhbnNpdGlvbjogJ2JvcmRlci1jb2xvciAwLjJzLCBib3gtc2hhZG93IDAuMnMnLFxyXG4gICAgZm9udEZhbWlseTogJ2luaGVyaXQnLFxyXG4gIH07XHJcblxyXG4gIGNvbnN0IGlucHV0SWQgPSBmaWVsZE5hbWUgfHwgcHJvcGVydHk/LnBhdGg7XHJcbiAgY29uc3QgSW5wdXRDb21wb25lbnQgPSBmaWVsZFR5cGUgPT09ICd0ZXh0YXJlYScgPyAndGV4dGFyZWEnIDogJ2lucHV0JztcclxuICBjb25zdCBleHRyYVByb3BzID0gZmllbGRUeXBlID09PSAndGV4dGFyZWEnXHJcbiAgICA/IHsgcm93cywgc3R5bGU6IHsgLi4uYmFzZVN0eWxlLCByZXNpemU6ICd2ZXJ0aWNhbCcsIGxpbmVIZWlnaHQ6ICcxLjYnIH0gfVxyXG4gICAgOiB7IHR5cGU6ICd0ZXh0Jywgc3R5bGU6IGJhc2VTdHlsZSB9O1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBzdHlsZT17eyBtYXJnaW5Cb3R0b206ICcyNHB4JyB9fT5cclxuICAgICAgPGxhYmVsXHJcbiAgICAgICAgaHRtbEZvcj17aW5wdXRJZH1cclxuICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgZGlzcGxheTogJ2Jsb2NrJyxcclxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiAnNjAwJyxcclxuICAgICAgICAgIG1hcmdpbkJvdHRvbTogJzEycHgnLFxyXG4gICAgICAgICAgY29sb3I6ICcjMzMzJyxcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IGA0cHggc29saWQgJHt0aGVtZUNvbG9yfWAsXHJcbiAgICAgICAgICBwYWRkaW5nTGVmdDogJzEycHgnLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICB7dGl0bGV9XHJcbiAgICAgIDwvbGFiZWw+XHJcbiAgICAgIDxJbnB1dENvbXBvbmVudFxyXG4gICAgICAgIGlkPXtpbnB1dElkfVxyXG4gICAgICAgIHZhbHVlPXt2YWx1ZX1cclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHBsYWNlaG9sZGVyPXtwbGFjZWhvbGRlcn1cclxuICAgICAgICByZXF1aXJlZD17cmVxdWlyZWR9XHJcbiAgICAgICAgb25Gb2N1cz17aGFuZGxlRm9jdXN9XHJcbiAgICAgICAgb25CbHVyPXtoYW5kbGVCbHVyfVxyXG4gICAgICAgIHsuLi5leHRyYVByb3BzfVxyXG4gICAgICAvPlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbi8vIHByZXNldCBjb21wb25lbnRzXHJcbmV4cG9ydCBjb25zdCBFZGl0VGl0bGUgPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwidGl0bGVcIiB0aXRsZT1cIlRpdGxlXCIgY29sb3I9XCJncmVlblwiIHBsYWNlaG9sZGVyPVwiRW50ZXIgdGl0bGUuLi5cIiByZXF1aXJlZCAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGNvbnN0IEVkaXRJbnRyb2R1Y3Rpb24gPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW50cm9kdWN0aW9uXCIgdGl0bGU9XCJJbnRyb2R1Y3Rpb25cIiBjb2xvcj1cIm9yYW5nZVwiIGZpZWxkVHlwZT1cInRleHRhcmVhXCIgcGxhY2Vob2xkZXI9XCJFbnRlciBpbnRyb2R1Y3Rpb24uLi5cIiByb3dzPXs2fSAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgRWRpdEZpZWxkO1xyXG4iLCJBZG1pbkpTLlVzZXJDb21wb25lbnRzID0ge31cbmltcG9ydCBEYXNoYm9hcmQgZnJvbSAnLi4vY29tcG9uZW50cy9kYXNoYm9hcmQvaW5kZXgnXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLkRhc2hib2FyZCA9IERhc2hib2FyZFxuaW1wb3J0IFVwbG9hZEltYWdlIGZyb20gJy4uL2NvbXBvbmVudHMvdXBsb2FkL2ltYWdlJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5VcGxvYWRJbWFnZSA9IFVwbG9hZEltYWdlXG5pbXBvcnQgVXBsb2FkTWFya2VyIGZyb20gJy4uL2NvbXBvbmVudHMvdXBsb2FkL21hcmtlcidcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuVXBsb2FkTWFya2VyID0gVXBsb2FkTWFya2VyXG5pbXBvcnQgU2hvd0ltYWdlcyBmcm9tICcuLi9jb21wb25lbnRzL3Nob3cvaW1hZ2VzJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5TaG93SW1hZ2VzID0gU2hvd0ltYWdlc1xuaW1wb3J0IFNob3dNYXJrZXIgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L21hcmtlcidcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd01hcmtlciA9IFNob3dNYXJrZXJcbmltcG9ydCBTaG93VGl0bGUgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L3RpdGxlJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5TaG93VGl0bGUgPSBTaG93VGl0bGVcbmltcG9ydCBTaG93SW50cm9kdWN0aW9uIGZyb20gJy4uL2NvbXBvbmVudHMvc2hvdy9pbnRyb2R1Y3Rpb24nXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNob3dJbnRyb2R1Y3Rpb24gPSBTaG93SW50cm9kdWN0aW9uXG5pbXBvcnQgU2hvd1VwZGF0ZWRBdCBmcm9tICcuLi9jb21wb25lbnRzL3Nob3cvdXBkYXRlZC1hdCdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd1VwZGF0ZWRBdCA9IFNob3dVcGRhdGVkQXRcbmltcG9ydCBFZGl0VGl0bGUgZnJvbSAnLi4vY29tcG9uZW50cy9lZGl0L3RpdGxlJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5FZGl0VGl0bGUgPSBFZGl0VGl0bGVcbmltcG9ydCBFZGl0SW50cm9kdWN0aW9uIGZyb20gJy4uL2NvbXBvbmVudHMvZWRpdC9pbnRyb2R1Y3Rpb24nXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLkVkaXRJbnRyb2R1Y3Rpb24gPSBFZGl0SW50cm9kdWN0aW9uIl0sIm5hbWVzIjpbIlBSSU1BUlkiLCJjYXJkQmFzZSIsImJhY2tncm91bmQiLCJib3JkZXJSYWRpdXMiLCJwYWRkaW5nIiwiYm94U2hhZG93IiwiYm9yZGVyIiwiZGlzcGxheSIsInRleHREZWNvcmF0aW9uIiwiY29sb3IiLCJ0cmFuc2l0aW9uIiwiQ2FyZCIsImhyZWYiLCJjaGlsZHJlbiIsImhvdmVyZWQiLCJzZXRIb3ZlcmVkIiwidXNlU3RhdGUiLCJzdHlsZSIsImN1cnNvciIsInRyYW5zZm9ybSIsIlJlYWN0IiwiY3JlYXRlRWxlbWVudCIsIm9uTW91c2VFbnRlciIsIm9uTW91c2VMZWF2ZSIsIkxhYmVsIiwiZm9udFNpemUiLCJtYXJnaW4iLCJsZXR0ZXJTcGFjaW5nIiwidGV4dFRyYW5zZm9ybSIsIlRpdGxlIiwiZm9udFdlaWdodCIsIkRhc2hib2FyZCIsImNvdW50Iiwic2V0Q291bnQiLCJ1c2VFZmZlY3QiLCJmZXRjaCIsInRoZW4iLCJyZXMiLCJqc29uIiwiZGF0YSIsIm1ldGEiLCJ0b3RhbCIsImNhdGNoIiwibWF4V2lkdGgiLCJtYXJnaW5Cb3R0b20iLCJncmlkVGVtcGxhdGVDb2x1bW5zIiwiZ2FwIiwibGluZUhlaWdodCIsImZvcm1hdEZpbGVTaXplIiwiYnl0ZXMiLCJ0b0ZpeGVkIiwiVXBsb2FkSW1hZ2UiLCJwcm9wcyIsIm9uQ2hhbmdlIiwicHJvcGVydHkiLCJyZWNvcmQiLCJpbWFnZXMiLCJzZXRJbWFnZXMiLCJkZWxldGVkSW1hZ2VVcmxzIiwic2V0RGVsZXRlZEltYWdlVXJscyIsImluaXRpYWxpemVkIiwic2V0SW5pdGlhbGl6ZWQiLCJvbkNoYW5nZVJlZiIsInVzZVJlZiIsImN1cnJlbnQiLCJjb25zb2xlIiwibG9nIiwicGFyYW1zIiwiZXhpc3RpbmdJbWFnZXMiLCJBcnJheSIsImlzQXJyYXkiLCJsZW5ndGgiLCJtYXAiLCJ1cmwiLCJmaWxlIiwicHJldmlld1VybCIsImlzTmV3IiwiaSIsInB1c2giLCJpbWFnZXNEYXRhIiwiaW1nIiwianNvbkRhdGEiLCJKU09OIiwic3RyaW5naWZ5IiwibmV3SW1hZ2VzIiwiZmlsdGVyIiwiZm9yRWFjaCIsInBhdGgiLCJoYW5kbGVDaGFuZ2UiLCJldmVudCIsImZpbGVzIiwiZnJvbSIsInRhcmdldCIsInJlYWRlciIsIkZpbGVSZWFkZXIiLCJvbmxvYWQiLCJlIiwibmFtZSIsInByZXYiLCJyZXN1bHQiLCJmaWxlU2l6ZSIsInNpemUiLCJmaWxlTmFtZSIsInJlYWRBc0RhdGFVUkwiLCJ2YWx1ZSIsImhhbmRsZURlbGV0ZUltYWdlIiwiaW5kZXgiLCJpbWFnZVRvRGVsZXRlIiwibmV3RGVsZXRlZFVybHMiLCJqb2luIiwiXyIsImh0bWxGb3IiLCJib3JkZXJMZWZ0IiwicGFkZGluZ0xlZnQiLCJsYWJlbCIsImJhY2tncm91bmRDb2xvciIsImlkIiwidHlwZSIsIm11bHRpcGxlIiwiYWNjZXB0IiwiZmxleFdyYXAiLCJhbGlnbkl0ZW1zIiwiZ2xvYmFsSW5kZXgiLCJmaW5kSW5kZXgiLCJ4Iiwia2V5IiwicG9zaXRpb24iLCJzcmMiLCJhbHQiLCJoZWlnaHQiLCJ3aWR0aCIsIm9uQ2xpY2siLCJ0b3AiLCJyaWdodCIsImp1c3RpZnlDb250ZW50IiwidGl0bGUiLCJsZWZ0IiwiVXBsb2FkTWFya2VyIiwicHJldmlldyIsInNldFByZXZpZXciLCJvbGRNYXJrZXJJbWFnZSIsIm1hcmtlckltYWdlVXJsIiwibWF4SGVpZ2h0IiwiZXh0cmFjdEFycmF5IiwiZmllbGROYW1lIiwiYXJyIiwidGl0bGVTdHlsZSIsIkdyaWRNb2RlIiwidXJscyIsImN1cnJlbnRUYXJnZXQiLCJDYXJvdXNlbE1vZGUiLCJzZXRJbmRleCIsImJ0blN0eWxlIiwiZGlzYWJsZWQiLCJtaW5XaWR0aCIsIm9wYWNpdHkiLCJGcmFnbWVudCIsIlNpbmdsZU1vZGUiLCJvdmVyZmxvdyIsIm9iamVjdEZpdCIsIlNob3dJbWFnZUJhc2UiLCJtb2RlIiwiZW1wdHlUZXh0IiwiaXNTaW5nbGUiLCJCb29sZWFuIiwiU2hvd0ltYWdlcyIsIl9leHRlbmRzIiwiU2hvd01hcmtlciIsInJhdGluZyIsInNldFJhdGluZyIsInN0YXR1cyIsInNldFN0YXR1cyIsImxvYWRpbmciLCJzZXRMb2FkaW5nIiwiZXJyb3IiLCJzZXRFcnJvciIsInRhcmdldElkIiwiaGFuZGxlQ2hlY2tSYXRpbmciLCJyZXNwb25zZSIsImVuY29kZVVSSUNvbXBvbmVudCIsIm9rIiwiRXJyb3IiLCJ0cmFja2luZ1JhdGluZyIsImVyciIsIm1lc3NhZ2UiLCJyZW5kZXJTdGFycyIsInVuZGVmaW5lZCIsInN0YXJzIiwiQ09MT1JTIiwiZ3JlZW4iLCJvcmFuZ2UiLCJwdXJwbGUiLCJibHVlIiwiVkFSSUFOVFMiLCJpbmxpbmUiLCJibG9jayIsIndoaXRlU3BhY2UiLCJ3b3JkQnJlYWsiLCJvdmVyZmxvd1dyYXAiLCJmb3JtYXREYXRlIiwiZGF0ZVN0cmluZyIsImRhdGUiLCJEYXRlIiwidG9Mb2NhbGVTdHJpbmciLCJ5ZWFyIiwibW9udGgiLCJkYXkiLCJob3VyIiwibWludXRlIiwiaG91cjEyIiwiU2hvd0ZpZWxkIiwidmFyaWFudCIsImZvcm1hdHRlciIsInRoZW1lQ29sb3IiLCJjb250ZW50U3R5bGUiLCJkaXNwbGF5VmFsdWUiLCJTaG93VGl0bGUiLCJTaG93SW50cm9kdWN0aW9uIiwiU2hvd1VwZGF0ZWRBdCIsIkZPQ1VTX1NIQURPV1MiLCJFZGl0RmllbGQiLCJmaWVsZFR5cGUiLCJwbGFjZWhvbGRlciIsInJvd3MiLCJyZXF1aXJlZCIsImZvY3VzU2hhZG93IiwiaGFuZGxlRm9jdXMiLCJib3JkZXJDb2xvciIsImhhbmRsZUJsdXIiLCJiYXNlU3R5bGUiLCJvdXRsaW5lIiwiZm9udEZhbWlseSIsImlucHV0SWQiLCJJbnB1dENvbXBvbmVudCIsImV4dHJhUHJvcHMiLCJyZXNpemUiLCJvbkZvY3VzIiwib25CbHVyIiwiRWRpdFRpdGxlIiwiRWRpdEludHJvZHVjdGlvbiIsIkFkbWluSlMiLCJVc2VyQ29tcG9uZW50cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7OztFQUVBLE1BQU1BLE9BQU8sR0FBRyxTQUFTO0VBRXpCLE1BQU1DLFFBQVEsR0FBRztFQUNmQyxFQUFBQSxVQUFVLEVBQUUsTUFBTTtFQUNsQkMsRUFBQUEsWUFBWSxFQUFFLE1BQU07RUFDcEJDLEVBQUFBLE9BQU8sRUFBRSxNQUFNO0VBQ2ZDLEVBQUFBLFNBQVMsRUFBRSw0QkFBNEI7RUFDdkNDLEVBQUFBLE1BQU0sRUFBRSxnQkFBZ0I7RUFDeEJDLEVBQUFBLE9BQU8sRUFBRSxPQUFPO0VBQ2hCQyxFQUFBQSxjQUFjLEVBQUUsTUFBTTtFQUN0QkMsRUFBQUEsS0FBSyxFQUFFLFNBQVM7RUFDaEJDLEVBQUFBLFVBQVUsRUFBRTtFQUNkLENBQUM7RUFFRCxNQUFNQyxJQUFJLEdBQUdBLENBQUM7SUFBRUMsSUFBSTtFQUFFQyxFQUFBQTtFQUFTLENBQUMsS0FBSztJQUNuQyxNQUFNLENBQUNDLE9BQU8sRUFBRUMsVUFBVSxDQUFDLEdBQUdDLGdCQUFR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
