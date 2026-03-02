(function (React$1) {
  'use strict';

  function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

  var React__default = /*#__PURE__*/_interopDefault(React$1);

  //upload-image.jsx

  // 格式化文件大小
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

    // images 状态：统一管理所有图片（新的和已有的）
    // 格式：[{ file, previewUrl, isNew, fileSize }]
    const [images, setImages] = React$1.useState([]);
    const [deletedImageUrls, setDeletedImageUrls] = React$1.useState([]);
    const [initialized, setInitialized] = React$1.useState(false);

    // 使用 ref 来存储 onChange，避免 useEffect 依赖问题
    const onChangeRef = React$1.useRef(onChange);
    onChangeRef.current = onChange;

    // 初始化：加载已有图片数据
    React$1.useEffect(() => {
      if (initialized) return;
      console.log("📸 Initializing upload-image, record:", record?.params);
      let existingImages = [];

      // 方法1: 从 images 数组读取（字符串数组）
      if (Array.isArray(record?.params?.images) && record.params.images.length > 0) {
        existingImages = record.params.images.map(url => ({
          file: null,
          previewUrl: url,
          isNew: false
        }));
        console.log("📸 Loaded from images array:", existingImages);
      } else {
        // 方法2: 从扁平化的 images 数据重建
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

    // 当 images 状态改变时，同步 imagesData 和文件列表到 AdminJS
    React$1.useEffect(() => {
      if (!initialized) return;

      // 构建要传递给后端的数据
      const imagesData = images.map(img => ({
        url: img.isNew ? "" : img.previewUrl,
        isNew: img.isNew
      }));
      const jsonData = JSON.stringify(imagesData);
      console.log("📸 Syncing imagesData:", jsonData);
      if (onChangeRef.current) {
        // 传递 images 数据（JSON 字符串）
        onChangeRef.current("imagesData", jsonData);

        // 按顺序索引逐一注册新图片文件到 AdminJS
        // 这样服务端 payload 中会有 uploadImages.0, uploadImages.1 等独立键
        // 同时保证删除图片后索引始终连续，不会错位
        const newImages = images.filter(img => img.isNew);
        newImages.forEach((img, i) => {
          if (img.file) {
            onChangeRef.current(`${property.path}.${i}`, img.file);
          }
        });
      }
    }, [images, initialized]);

    // 处理新图片上传
    const handleChange = event => {
      const files = Array.from(event.target.files);
      console.log("📸 Files selected:", files.length);
      if (files.length === 0) return;

      // 为每个文件创建预览并添加到 images 数组
      // 注意：不在此处调用 onChange 注册文件，改由下方 useEffect 在文件读取完成后按顺序索引注册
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

      // 清空 input 以允许选择相同文件
      event.target.value = "";
    };

    // 处理删除图片
    const handleDeleteImage = index => {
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
      setImages(prev => prev.filter((_, i) => i !== index));
    };

    // 计算已有图片和新图片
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
  // 单张Marker图片上传组件
  const UploadMarker = props => {
    const {
      onChange,
      property,
      record
    } = props;
    const [preview, setPreview] = React$1.useState(null); // 新上传的图片预览

    // 编辑页面：获取旧的marker图片URL（字符串）
    const oldMarkerImage = record?.params?.markerImageUrl || null;
    const handleChange = event => {
      const file = event.target.files[0]; // ⭐ 只取第一个文件

      if (!file) return;

      // ⭐ 告诉 AdminJS 上传的文件（单个文件数组形式）
      if (onChange) {
        onChange(property.path, [file]); // AdminJS需要数组格式
      }

      // ⭐ 生成预览图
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

  // 从 record.params 提取扁平化数组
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

  // 标题样式
  const titleStyle = color => ({
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '12px',
    color: '#333',
    borderLeft: `4px solid ${color}`,
    paddingLeft: '12px'
  });

  // 网格模式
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
    alt: `图片 ${i + 1}`,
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

  // 轮播模式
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

  // 单图模式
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

  // 通用图片展示组件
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
  // Marker展示组件，包含评分检查功能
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

    // 渲染星星评分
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

  // 颜色主题
  const COLORS$1 = {
    green: '#4caf50',
    orange: '#ff9800',
    purple: '#9c27b0',
    blue: '#2196f3'
  };

  // 内容样式变体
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

  // 日期格式化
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

  // 通用展示组件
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

  // 预设组件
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

  // 颜色主题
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

  // 通用编辑组件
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

  // 预设组件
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9jb21wb25lbnRzL3VwbG9hZC9pbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3VwbG9hZC9tYXJrZXIuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL1Nob3dJbWFnZS5qc3giLCIuLi9jb21wb25lbnRzL3Nob3cvbWFya2VyLmpzeCIsIi4uL2NvbXBvbmVudHMvY29yZS9TaG93RmllbGQuanN4IiwiLi4vY29tcG9uZW50cy9jb3JlL0VkaXRGaWVsZC5qc3giLCJlbnRyeS5qcyJdLCJzb3VyY2VzQ29udGVudCI6WyIvL3VwbG9hZC1pbWFnZS5qc3hcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlLCB1c2VFZmZlY3QsIHVzZVJlZiB9IGZyb20gXCJyZWFjdFwiO1xyXG5cclxuLy8g5qC85byP5YyW5paH5Lu25aSn5bCPXHJcbmNvbnN0IGZvcm1hdEZpbGVTaXplID0gKGJ5dGVzKSA9PiB7XHJcbiAgaWYgKCFieXRlcykgcmV0dXJuICcnO1xyXG4gIGlmIChieXRlcyA8IDEwMjQpIHJldHVybiBieXRlcyArICcgQic7XHJcbiAgaWYgKGJ5dGVzIDwgMTAyNCAqIDEwMjQpIHJldHVybiAoYnl0ZXMgLyAxMDI0KS50b0ZpeGVkKDEpICsgJyBLQic7XHJcbiAgcmV0dXJuIChieXRlcyAvICgxMDI0ICogMTAyNCkpLnRvRml4ZWQoMSkgKyAnIE1CJztcclxufTtcclxuXHJcbmNvbnN0IFVwbG9hZEltYWdlID0gKHByb3BzKSA9PiB7XHJcbiAgY29uc3QgeyBvbkNoYW5nZSwgcHJvcGVydHksIHJlY29yZCB9ID0gcHJvcHM7XHJcblxyXG4gIC8vIGltYWdlcyDnirbmgIHvvJrnu5/kuIDnrqHnkIbmiYDmnInlm77niYfvvIjmlrDnmoTlkozlt7LmnInnmoTvvIlcclxuICAvLyDmoLzlvI/vvJpbeyBmaWxlLCBwcmV2aWV3VXJsLCBpc05ldywgZmlsZVNpemUgfV1cclxuICBjb25zdCBbaW1hZ2VzLCBzZXRJbWFnZXNdID0gdXNlU3RhdGUoW10pO1xyXG4gIGNvbnN0IFtkZWxldGVkSW1hZ2VVcmxzLCBzZXREZWxldGVkSW1hZ2VVcmxzXSA9IHVzZVN0YXRlKFtdKTtcclxuICBjb25zdCBbaW5pdGlhbGl6ZWQsIHNldEluaXRpYWxpemVkXSA9IHVzZVN0YXRlKGZhbHNlKTtcclxuXHJcbiAgLy8g5L2/55SoIHJlZiDmnaXlrZjlgqggb25DaGFuZ2XvvIzpgb/lhY0gdXNlRWZmZWN0IOS+nei1lumXrumimFxyXG4gIGNvbnN0IG9uQ2hhbmdlUmVmID0gdXNlUmVmKG9uQ2hhbmdlKTtcclxuICBvbkNoYW5nZVJlZi5jdXJyZW50ID0gb25DaGFuZ2U7XHJcblxyXG4gIC8vIOWIneWni+WMlu+8muWKoOi9veW3suacieWbvueJh+aVsOaNrlxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBpZiAoaW5pdGlhbGl6ZWQpIHJldHVybjtcclxuXHJcbiAgICBjb25zb2xlLmxvZyhcIvCfk7ggSW5pdGlhbGl6aW5nIHVwbG9hZC1pbWFnZSwgcmVjb3JkOlwiLCByZWNvcmQ/LnBhcmFtcyk7XHJcblxyXG4gICAgbGV0IGV4aXN0aW5nSW1hZ2VzID0gW107XHJcblxyXG4gICAgLy8g5pa55rOVMTog5LuOIGltYWdlcyDmlbDnu4Tor7vlj5bvvIjlrZfnrKbkuLLmlbDnu4TvvIlcclxuICAgIGlmIChBcnJheS5pc0FycmF5KHJlY29yZD8ucGFyYW1zPy5pbWFnZXMpICYmIHJlY29yZC5wYXJhbXMuaW1hZ2VzLmxlbmd0aCA+IDApIHtcclxuICAgICAgZXhpc3RpbmdJbWFnZXMgPSByZWNvcmQucGFyYW1zLmltYWdlcy5tYXAoKHVybCkgPT4gKHtcclxuICAgICAgICBmaWxlOiBudWxsLFxyXG4gICAgICAgIHByZXZpZXdVcmw6IHVybCxcclxuICAgICAgICBpc05ldzogZmFsc2UsXHJcbiAgICAgIH0pKTtcclxuICAgICAgY29uc29sZS5sb2coXCLwn5O4IExvYWRlZCBmcm9tIGltYWdlcyBhcnJheTpcIiwgZXhpc3RpbmdJbWFnZXMpO1xyXG4gICAgfSBlbHNlIHtcclxuICAgICAgLy8g5pa55rOVMjog5LuO5omB5bmz5YyW55qEIGltYWdlcyDmlbDmja7ph43lu7pcclxuICAgICAgbGV0IGkgPSAwO1xyXG4gICAgICB3aGlsZSAocmVjb3JkPy5wYXJhbXM/LltgaW1hZ2VzLiR7aX1gXSkge1xyXG4gICAgICAgIGV4aXN0aW5nSW1hZ2VzLnB1c2goe1xyXG4gICAgICAgICAgZmlsZTogbnVsbCxcclxuICAgICAgICAgIHByZXZpZXdVcmw6IHJlY29yZC5wYXJhbXNbYGltYWdlcy4ke2l9YF0sXHJcbiAgICAgICAgICBpc05ldzogZmFsc2UsXHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgaSsrO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBpZiAoZXhpc3RpbmdJbWFnZXMubGVuZ3RoID4gMCkge1xyXG4gICAgICAgIGNvbnNvbGUubG9nKFwi8J+TuCBMb2FkZWQgZnJvbSBmbGF0dGVuZWQgaW1hZ2VzOlwiLCBleGlzdGluZ0ltYWdlcyk7XHJcbiAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBzZXRJbWFnZXMoZXhpc3RpbmdJbWFnZXMpO1xyXG4gICAgc2V0SW5pdGlhbGl6ZWQodHJ1ZSk7XHJcbiAgfSwgW3JlY29yZCwgaW5pdGlhbGl6ZWRdKTtcclxuXHJcbiAgLy8g5b2TIGltYWdlcyDnirbmgIHmlLnlj5jml7bvvIzlkIzmraUgaW1hZ2VzRGF0YSDlkozmlofku7bliJfooajliLAgQWRtaW5KU1xyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBpZiAoIWluaXRpYWxpemVkKSByZXR1cm47XHJcblxyXG4gICAgLy8g5p6E5bu66KaB5Lyg6YCS57uZ5ZCO56uv55qE5pWw5o2uXHJcbiAgICBjb25zdCBpbWFnZXNEYXRhID0gaW1hZ2VzLm1hcCgoaW1nKSA9PiAoe1xyXG4gICAgICB1cmw6IGltZy5pc05ldyA/IFwiXCIgOiBpbWcucHJldmlld1VybCxcclxuICAgICAgaXNOZXc6IGltZy5pc05ldyxcclxuICAgIH0pKTtcclxuXHJcbiAgICBjb25zdCBqc29uRGF0YSA9IEpTT04uc3RyaW5naWZ5KGltYWdlc0RhdGEpO1xyXG4gICAgY29uc29sZS5sb2coXCLwn5O4IFN5bmNpbmcgaW1hZ2VzRGF0YTpcIiwganNvbkRhdGEpO1xyXG5cclxuICAgIGlmIChvbkNoYW5nZVJlZi5jdXJyZW50KSB7XHJcbiAgICAgIC8vIOS8oOmAkiBpbWFnZXMg5pWw5o2u77yISlNPTiDlrZfnrKbkuLLvvIlcclxuICAgICAgb25DaGFuZ2VSZWYuY3VycmVudChcImltYWdlc0RhdGFcIiwganNvbkRhdGEpO1xyXG5cclxuICAgICAgLy8g5oyJ6aG65bqP57Si5byV6YCQ5LiA5rOo5YaM5paw5Zu+54mH5paH5Lu25YiwIEFkbWluSlNcclxuICAgICAgLy8g6L+Z5qC35pyN5Yqh56uvIHBheWxvYWQg5Lit5Lya5pyJIHVwbG9hZEltYWdlcy4wLCB1cGxvYWRJbWFnZXMuMSDnrYnni6znq4vplK5cclxuICAgICAgLy8g5ZCM5pe25L+d6K+B5Yig6Zmk5Zu+54mH5ZCO57Si5byV5aeL57uI6L+e57ut77yM5LiN5Lya6ZSZ5L2NXHJcbiAgICAgIGNvbnN0IG5ld0ltYWdlcyA9IGltYWdlcy5maWx0ZXIoKGltZykgPT4gaW1nLmlzTmV3KTtcclxuICAgICAgbmV3SW1hZ2VzLmZvckVhY2goKGltZywgaSkgPT4ge1xyXG4gICAgICAgIGlmIChpbWcuZmlsZSkge1xyXG4gICAgICAgICAgb25DaGFuZ2VSZWYuY3VycmVudChgJHtwcm9wZXJ0eS5wYXRofS4ke2l9YCwgaW1nLmZpbGUpO1xyXG4gICAgICAgIH1cclxuICAgICAgfSk7XHJcbiAgICB9XHJcbiAgfSwgW2ltYWdlcywgaW5pdGlhbGl6ZWRdKTtcclxuXHJcbiAgLy8g5aSE55CG5paw5Zu+54mH5LiK5LygXHJcbiAgY29uc3QgaGFuZGxlQ2hhbmdlID0gKGV2ZW50KSA9PiB7XHJcbiAgICBjb25zdCBmaWxlcyA9IEFycmF5LmZyb20oZXZlbnQudGFyZ2V0LmZpbGVzKTtcclxuICAgIGNvbnNvbGUubG9nKFwi8J+TuCBGaWxlcyBzZWxlY3RlZDpcIiwgZmlsZXMubGVuZ3RoKTtcclxuXHJcbiAgICBpZiAoZmlsZXMubGVuZ3RoID09PSAwKSByZXR1cm47XHJcblxyXG4gICAgLy8g5Li65q+P5Liq5paH5Lu25Yib5bu66aKE6KeI5bm25re75Yqg5YiwIGltYWdlcyDmlbDnu4RcclxuICAgIC8vIOazqOaEj++8muS4jeWcqOatpOWkhOiwg+eUqCBvbkNoYW5nZSDms6jlhozmlofku7bvvIzmlLnnlLHkuIvmlrkgdXNlRWZmZWN0IOWcqOaWh+S7tuivu+WPluWujOaIkOWQjuaMiemhuuW6j+e0ouW8leazqOWGjFxyXG4gICAgZmlsZXMuZm9yRWFjaCgoZmlsZSkgPT4ge1xyXG4gICAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xyXG4gICAgICByZWFkZXIub25sb2FkID0gKGUpID0+IHtcclxuICAgICAgICBjb25zb2xlLmxvZyhcIvCfk7ggRmlsZSByZWFkIGNvbXBsZXRlOlwiLCBmaWxlLm5hbWUpO1xyXG4gICAgICAgIHNldEltYWdlcygocHJldikgPT4ge1xyXG4gICAgICAgICAgY29uc3QgbmV3SW1hZ2VzID0gW1xyXG4gICAgICAgICAgICAuLi5wcmV2LFxyXG4gICAgICAgICAgICB7XHJcbiAgICAgICAgICAgICAgZmlsZSxcclxuICAgICAgICAgICAgICBwcmV2aWV3VXJsOiBlLnRhcmdldC5yZXN1bHQsXHJcbiAgICAgICAgICAgICAgaXNOZXc6IHRydWUsXHJcbiAgICAgICAgICAgICAgZmlsZVNpemU6IGZpbGUuc2l6ZSxcclxuICAgICAgICAgICAgICBmaWxlTmFtZTogZmlsZS5uYW1lLFxyXG4gICAgICAgICAgICB9LFxyXG4gICAgICAgICAgXTtcclxuICAgICAgICAgIGNvbnNvbGUubG9nKFwi8J+TuCBVcGRhdGVkIGltYWdlcyBzdGF0ZTpcIiwgbmV3SW1hZ2VzLmxlbmd0aCwgXCJpbWFnZXNcIik7XHJcbiAgICAgICAgICByZXR1cm4gbmV3SW1hZ2VzO1xyXG4gICAgICAgIH0pO1xyXG4gICAgICB9O1xyXG4gICAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcclxuICAgIH0pO1xyXG5cclxuICAgIC8vIOa4heepuiBpbnB1dCDku6XlhYHorrjpgInmi6nnm7jlkIzmlofku7ZcclxuICAgIGV2ZW50LnRhcmdldC52YWx1ZSA9IFwiXCI7XHJcbiAgfTtcclxuXHJcbiAgLy8g5aSE55CG5Yig6Zmk5Zu+54mHXHJcbiAgY29uc3QgaGFuZGxlRGVsZXRlSW1hZ2UgPSAoaW5kZXgpID0+IHtcclxuICAgIGNvbnN0IGltYWdlVG9EZWxldGUgPSBpbWFnZXNbaW5kZXhdO1xyXG5cclxuICAgIGlmICghaW1hZ2VUb0RlbGV0ZS5pc05ldykge1xyXG4gICAgICAvLyDlt7LmnInlm77niYfvvJrorrDlvZXpnIDopoHku44gQ2xvdWRpbmFyeSDliKDpmaTnmoQgVVJMXHJcbiAgICAgIGNvbnN0IG5ld0RlbGV0ZWRVcmxzID0gWy4uLmRlbGV0ZWRJbWFnZVVybHMsIGltYWdlVG9EZWxldGUucHJldmlld1VybF07XHJcbiAgICAgIHNldERlbGV0ZWRJbWFnZVVybHMobmV3RGVsZXRlZFVybHMpO1xyXG4gICAgICBpZiAob25DaGFuZ2VSZWYuY3VycmVudCkge1xyXG4gICAgICAgIG9uQ2hhbmdlUmVmLmN1cnJlbnQoXCJkZWxldGVkSW1hZ2VVcmxzXCIsIG5ld0RlbGV0ZWRVcmxzLmpvaW4oXCJ8fHxcIikpO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8g5LuOIGltYWdlcyDmlbDnu4TkuK3np7vpmaRcclxuICAgIHNldEltYWdlcygocHJldikgPT4gcHJldi5maWx0ZXIoKF8sIGkpID0+IGkgIT09IGluZGV4KSk7XHJcbiAgfTtcclxuXHJcbiAgLy8g6K6h566X5bey5pyJ5Zu+54mH5ZKM5paw5Zu+54mHXHJcbiAgY29uc3QgZXhpc3RpbmdJbWFnZXMgPSBpbWFnZXMuZmlsdGVyKChpbWcpID0+ICFpbWcuaXNOZXcpO1xyXG4gIGNvbnN0IG5ld0ltYWdlcyA9IGltYWdlcy5maWx0ZXIoKGltZykgPT4gaW1nLmlzTmV3KTtcclxuXHJcbiAgcmV0dXJuIChcclxuICAgIDxkaXYgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiBcIjI0cHhcIiB9fT5cclxuICAgICAgPGxhYmVsXHJcbiAgICAgICAgaHRtbEZvcj1cInVwbG9hZC1pbWFnZVwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIGRpc3BsYXk6IFwiYmxvY2tcIixcclxuICAgICAgICAgIGZvbnRTaXplOiBcIjE2cHhcIixcclxuICAgICAgICAgIGZvbnRXZWlnaHQ6IFwiNjAwXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTJweFwiLFxyXG4gICAgICAgICAgY29sb3I6IFwiIzMzM1wiLFxyXG4gICAgICAgICAgYm9yZGVyTGVmdDogXCI0cHggc29saWQgIzNmNTFiNVwiLFxyXG4gICAgICAgICAgcGFkZGluZ0xlZnQ6IFwiMTJweFwiLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICB7cHJvcGVydHkubGFiZWwgfHwgXCJVcGxvYWQgSW1hZ2VzXCJ9XHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICB7Lyog5LiK5Lyg5oyJ6ZKuICovfVxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLWltYWdlXCJcclxuICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgcGFkZGluZzogXCI2cHggMTJweFwiLFxyXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBcIiMzZjUxYjVcIixcclxuICAgICAgICAgIGNvbG9yOiBcIndoaXRlXCIsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICBjdXJzb3I6IFwicG9pbnRlclwiLFxyXG4gICAgICAgICAgZGlzcGxheTogXCJpbmxpbmUtYmxvY2tcIixcclxuICAgICAgICAgIG1hcmdpbkJvdHRvbTogXCIxMHB4XCIsXHJcbiAgICAgICAgfX1cclxuICAgICAgPlxyXG4gICAgICAgIENob29zZSBGaWxlc1xyXG4gICAgICA8L2xhYmVsPlxyXG5cclxuICAgICAgPGlucHV0XHJcbiAgICAgICAgaWQ9XCJ1cGxvYWQtaW1hZ2VcIlxyXG4gICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICBtdWx0aXBsZVxyXG4gICAgICAgIGFjY2VwdD1cImltYWdlLypcIlxyXG4gICAgICAgIG9uQ2hhbmdlPXtoYW5kbGVDaGFuZ2V9XHJcbiAgICAgICAgc3R5bGU9e3sgZGlzcGxheTogXCJub25lXCIgfX1cclxuICAgICAgLz5cclxuXHJcbiAgICAgIHsvKiDmlofku7blpKflsI/pmZDliLbmj5DnpLogKi99XHJcbiAgICAgIDxkaXYgc3R5bGU9e3tcclxuICAgICAgICBmb250U2l6ZTogXCIxMnB4XCIsXHJcbiAgICAgICAgY29sb3I6IFwiI2Y0NDMzNlwiLFxyXG4gICAgICAgIG1hcmdpbkJvdHRvbTogXCIxMHB4XCJcclxuICAgICAgfX0+XHJcbiAgICAgICAgKiBJbWFnZSBzaXplIG11c3Qgbm90IGV4Y2VlZCAxME1CXHJcbiAgICAgIDwvZGl2PlxyXG5cclxuICAgICAgey8qIOaYvuekuuW3suacieWbvueJhyAqL31cclxuICAgICAge2V4aXN0aW5nSW1hZ2VzLmxlbmd0aCA+IDAgJiYgKFxyXG4gICAgICAgIDxkaXYgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiBcIjEwcHhcIiB9fT5cclxuICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgc3R5bGU9e3sgZm9udFNpemU6IFwiMTJweFwiLCBjb2xvcjogXCIjNjY2XCIsIG1hcmdpbkJvdHRvbTogXCI1cHhcIiB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICBDdXJyZW50IEltYWdlczpcclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIGRpc3BsYXk6IFwiZmxleFwiLFxyXG4gICAgICAgICAgICAgIGdhcDogXCIxMHB4XCIsXHJcbiAgICAgICAgICAgICAgZmxleFdyYXA6IFwid3JhcFwiLFxyXG4gICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiZmxleC1zdGFydFwiLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7ZXhpc3RpbmdJbWFnZXMubWFwKChpbWcsIGkpID0+IHtcclxuICAgICAgICAgICAgICBjb25zdCBnbG9iYWxJbmRleCA9IGltYWdlcy5maW5kSW5kZXgoKHgpID0+IHggPT09IGltZyk7XHJcbiAgICAgICAgICAgICAgcmV0dXJuIChcclxuICAgICAgICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgICAgICAga2V5PXtgb2xkLSR7aX1gfVxyXG4gICAgICAgICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgICAgICAgIHBvc2l0aW9uOiBcInJlbGF0aXZlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogXCJpbmxpbmUtYmxvY2tcIixcclxuICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgICAgPGltZ1xyXG4gICAgICAgICAgICAgICAgICAgIHNyYz17aW1nLnByZXZpZXdVcmx9XHJcbiAgICAgICAgICAgICAgICAgICAgYWx0PXtgT2xkICR7aX1gfVxyXG4gICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICBoZWlnaHQ6IFwiMTIwcHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHdpZHRoOiBcImF1dG9cIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJvcmRlcjogXCIxcHggc29saWQgI2RkZFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogXCJibG9ja1wiLFxyXG4gICAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgICAgICAgIDxidXR0b25cclxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBoYW5kbGVEZWxldGVJbWFnZShnbG9iYWxJbmRleCl9XHJcbiAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICAgIHBvc2l0aW9uOiBcImFic29sdXRlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICB0b3A6IFwiNXB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICByaWdodDogXCI1cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogXCJyZ2JhKDI0NCwgNjcsIDU0LCAwLjkpXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBjb2xvcjogXCJ3aGl0ZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyOiBcIm5vbmVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJvcmRlclJhZGl1czogXCI1MCVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIHdpZHRoOiBcIjI0cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGhlaWdodDogXCIyNHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBjdXJzb3I6IFwicG9pbnRlclwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgZm9udFNpemU6IFwiMTZweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogXCJmbGV4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBhbGlnbkl0ZW1zOiBcImNlbnRlclwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAganVzdGlmeUNvbnRlbnQ6IFwiY2VudGVyXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBwYWRkaW5nOiBcIjBcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGxpbmVIZWlnaHQ6IFwiMVwiLFxyXG4gICAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICAgICAgdGl0bGU9XCJEZWxldGUgdGhpcyBpbWFnZVwiXHJcbiAgICAgICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgICAgICB4XHJcbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgKTtcclxuICAgICAgICAgICAgfSl9XHJcbiAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuXHJcbiAgICAgIHsvKiDmmL7npLrmlrDkuIrkvKDnmoTlm77niYfpooTop4ggKi99XHJcbiAgICAgIHtuZXdJbWFnZXMubGVuZ3RoID4gMCAmJiAoXHJcbiAgICAgICAgPGRpdj5cclxuICAgICAgICAgIDxkaXZcclxuICAgICAgICAgICAgc3R5bGU9e3sgZm9udFNpemU6IFwiMTJweFwiLCBjb2xvcjogXCIjNjY2XCIsIG1hcmdpbkJvdHRvbTogXCI1cHhcIiB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICBOZXcgSW1hZ2VzIHRvIFVwbG9hZDpcclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIGRpc3BsYXk6IFwiZmxleFwiLFxyXG4gICAgICAgICAgICAgIGdhcDogXCIxMHB4XCIsXHJcbiAgICAgICAgICAgICAgZmxleFdyYXA6IFwid3JhcFwiLFxyXG4gICAgICAgICAgICAgIGFsaWduSXRlbXM6IFwiZmxleC1zdGFydFwiLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7bmV3SW1hZ2VzLm1hcCgoaW1nLCBpKSA9PiB7XHJcbiAgICAgICAgICAgICAgY29uc3QgZ2xvYmFsSW5kZXggPSBpbWFnZXMuZmluZEluZGV4KCh4KSA9PiB4ID09PSBpbWcpO1xyXG4gICAgICAgICAgICAgIHJldHVybiAoXHJcbiAgICAgICAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgICAgICAgIGtleT17YG5ldy0ke2l9YH1cclxuICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICBwb3NpdGlvbjogXCJyZWxhdGl2ZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgIGRpc3BsYXk6IFwiaW5saW5lLWJsb2NrXCIsXHJcbiAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgICAgICAgICBzcmM9e2ltZy5wcmV2aWV3VXJsfVxyXG4gICAgICAgICAgICAgICAgICAgIGFsdD17YFByZXZpZXcgJHtpfWB9XHJcbiAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICAgIGhlaWdodDogXCIxMjBweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgd2lkdGg6IFwiYXV0b1wiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYm9yZGVyOiBcIjJweCBzb2xpZCAjNGNhZjUwXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgICAgICAgey8qIOaWh+S7tuWkp+Wwj+aYvuekuiAqL31cclxuICAgICAgICAgICAgICAgICAge2ltZy5maWxlU2l6ZSAmJiAoXHJcbiAgICAgICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgICAgICAgICAgICAgICAgcG9zaXRpb246IFwiYWJzb2x1dGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgdG9wOiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBsZWZ0OiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IGltZy5maWxlU2l6ZSA+IDEwICogMTAyNCAqIDEwMjRcclxuICAgICAgICAgICAgICAgICAgICAgICAgICA/IFwicmdiYSgyNDQsIDY3LCA1NCwgMC45KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgOiBcInJnYmEoMCwgMCwgMCwgMC42KVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb2xvcjogXCJ3aGl0ZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBwYWRkaW5nOiBcIjJweCA2cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogXCIxMHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgICAgICAgIHtmb3JtYXRGaWxlU2l6ZShpbWcuZmlsZVNpemUpfVxyXG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgICApfVxyXG4gICAgICAgICAgICAgICAgICA8YnV0dG9uXHJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXHJcbiAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gaGFuZGxlRGVsZXRlSW1hZ2UoZ2xvYmFsSW5kZXgpfVxyXG4gICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgICAgICAgICBwb3NpdGlvbjogXCJhYnNvbHV0ZVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgdG9wOiBcIjVweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgcmlnaHQ6IFwiNXB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IFwicmdiYSgyNDQsIDY3LCA1NCwgMC45KVwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgY29sb3I6IFwid2hpdGVcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGJvcmRlcjogXCJub25lXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNTAlXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICB3aWR0aDogXCIyNHB4XCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBoZWlnaHQ6IFwiMjRweFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgY3Vyc29yOiBcInBvaW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGZvbnRTaXplOiBcIjE2cHhcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGRpc3BsYXk6IFwiZmxleFwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgYWxpZ25JdGVtczogXCJjZW50ZXJcIixcclxuICAgICAgICAgICAgICAgICAgICAgIGp1c3RpZnlDb250ZW50OiBcImNlbnRlclwiLFxyXG4gICAgICAgICAgICAgICAgICAgICAgcGFkZGluZzogXCIwXCIsXHJcbiAgICAgICAgICAgICAgICAgICAgICBsaW5lSGVpZ2h0OiBcIjFcIixcclxuICAgICAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgICAgIHRpdGxlPVwiUmVtb3ZlIHRoaXMgaW1hZ2VcIlxyXG4gICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgeFxyXG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICk7XHJcbiAgICAgICAgICAgIH0pfVxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgICl9XHJcblxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IFVwbG9hZEltYWdlO1xyXG4iLCIvL3VwbG9hZC1tYXJrZXIuanN4XHJcbi8vIOWNleW8oE1hcmtlcuWbvueJh+S4iuS8oOe7hOS7tlxyXG5pbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUgfSBmcm9tIFwicmVhY3RcIjtcclxuXHJcbmNvbnN0IFVwbG9hZE1hcmtlciA9IChwcm9wcykgPT4ge1xyXG4gIGNvbnN0IHsgb25DaGFuZ2UsIHByb3BlcnR5LCByZWNvcmQgfSA9IHByb3BzO1xyXG5cclxuICBjb25zdCBbcHJldmlldywgc2V0UHJldmlld10gPSB1c2VTdGF0ZShudWxsKTsgLy8g5paw5LiK5Lyg55qE5Zu+54mH6aKE6KeIXHJcblxyXG4gIC8vIOe8lui+kemhtemdou+8muiOt+WPluaXp+eahG1hcmtlcuWbvueJh1VSTO+8iOWtl+espuS4su+8iVxyXG4gIGNvbnN0IG9sZE1hcmtlckltYWdlID0gcmVjb3JkPy5wYXJhbXM/Lm1hcmtlckltYWdlVXJsIHx8IG51bGw7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoYW5nZSA9IChldmVudCkgPT4ge1xyXG4gICAgY29uc3QgZmlsZSA9IGV2ZW50LnRhcmdldC5maWxlc1swXTsgLy8g4q2QIOWPquWPluesrOS4gOS4quaWh+S7tlxyXG5cclxuICAgIGlmICghZmlsZSkgcmV0dXJuO1xyXG5cclxuICAgIC8vIOKtkCDlkYror4kgQWRtaW5KUyDkuIrkvKDnmoTmlofku7bvvIjljZXkuKrmlofku7bmlbDnu4TlvaLlvI/vvIlcclxuICAgIGlmIChvbkNoYW5nZSkge1xyXG4gICAgICBvbkNoYW5nZShwcm9wZXJ0eS5wYXRoLCBbZmlsZV0pOyAvLyBBZG1pbkpT6ZyA6KaB5pWw57uE5qC85byPXHJcbiAgICB9XHJcblxyXG4gICAgLy8g4q2QIOeUn+aIkOmihOiniOWbvlxyXG4gICAgY29uc3QgcmVhZGVyID0gbmV3IEZpbGVSZWFkZXIoKTtcclxuICAgIHJlYWRlci5vbmxvYWQgPSAoZSkgPT4ge1xyXG4gICAgICBzZXRQcmV2aWV3KGUudGFyZ2V0LnJlc3VsdCk7XHJcbiAgICB9O1xyXG4gICAgcmVhZGVyLnJlYWRBc0RhdGFVUkwoZmlsZSk7XHJcbiAgfTtcclxuXHJcbiAgcmV0dXJuIChcclxuICAgIDxkaXYgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiBcIjI0cHhcIiB9fT5cclxuICAgICAgPGxhYmVsXHJcbiAgICAgICAgaHRtbEZvcj1cInVwbG9hZC1tYXJrZXJcIlxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBkaXNwbGF5OiBcImJsb2NrXCIsXHJcbiAgICAgICAgICBmb250U2l6ZTogXCIxNnB4XCIsXHJcbiAgICAgICAgICBmb250V2VpZ2h0OiBcIjYwMFwiLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiBcIjEycHhcIixcclxuICAgICAgICAgIGNvbG9yOiBcIiMzMzNcIixcclxuICAgICAgICAgIGJvcmRlckxlZnQ6IFwiNHB4IHNvbGlkICNmNDQzMzZcIixcclxuICAgICAgICAgIHBhZGRpbmdMZWZ0OiBcIjEycHhcIlxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICB7cHJvcGVydHkubGFiZWwgfHwgXCJVcGxvYWQgTWFya2VyIEltYWdlXCJ9XHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICB7Lyog5LiK5Lyg5oyJ6ZKuICovfVxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPVwidXBsb2FkLW1hcmtlclwiXHJcbiAgICAgICAgc3R5bGU9e3tcclxuICAgICAgICAgIHBhZGRpbmc6IFwiNnB4IDEycHhcIixcclxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogXCIjZjQ0MzM2XCIsXHJcbiAgICAgICAgICBjb2xvcjogXCJ3aGl0ZVwiLFxyXG4gICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgY3Vyc29yOiBcInBvaW50ZXJcIixcclxuICAgICAgICAgIGRpc3BsYXk6IFwiaW5saW5lLWJsb2NrXCIsXHJcbiAgICAgICAgICBtYXJnaW5Cb3R0b206IFwiMTBweFwiLFxyXG4gICAgICAgIH19XHJcbiAgICAgID5cclxuICAgICAgICBDaG9vc2UgTWFya2VyIEltYWdlXHJcbiAgICAgIDwvbGFiZWw+XHJcblxyXG4gICAgICA8aW5wdXRcclxuICAgICAgICBpZD1cInVwbG9hZC1tYXJrZXJcIlxyXG4gICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICBhY2NlcHQ9XCJpbWFnZS8qXCJcclxuICAgICAgICBvbkNoYW5nZT17aGFuZGxlQ2hhbmdlfVxyXG4gICAgICAgIHN0eWxlPXt7IGRpc3BsYXk6IFwibm9uZVwiIH19XHJcbiAgICAgIC8+XHJcblxyXG4gICAgICB7Lyog4q2QIOaYvuekuuaWsOS4iuS8oOeahG1hcmtlcuWbvueJh++8iOS8mOWFiOe6p+acgOmrmO+8iSAqL31cclxuICAgICAge3ByZXZpZXcgJiYgKFxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8aW1nXHJcbiAgICAgICAgICAgIHNyYz17cHJldmlld31cclxuICAgICAgICAgICAgYWx0PVwiTWFya2VyIFByZXZpZXdcIlxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIG1heFdpZHRoOiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgbWF4SGVpZ2h0OiBcIjIwMHB4XCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyOiBcIjJweCBzb2xpZCAjMDAwMDAwXCIsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiBcIjRweFwiLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgLz5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuXHJcbiAgICAgIHsvKiDirZAg5pyq5LiK5Lyg5paw5Zu+54mHIOKGkiDmmL7npLrml6dtYXJrZXLlm77niYcgKi99XHJcbiAgICAgIHshcHJldmlldyAmJiBvbGRNYXJrZXJJbWFnZSAmJiAoXHJcbiAgICAgICAgPGRpdj5cclxuICAgICAgICAgIDxpbWdcclxuICAgICAgICAgICAgc3JjPXtvbGRNYXJrZXJJbWFnZX1cclxuICAgICAgICAgICAgYWx0PVwiT2xkIE1hcmtlclwiXHJcbiAgICAgICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWF4V2lkdGg6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBtYXhIZWlnaHQ6IFwiMjAwcHhcIixcclxuICAgICAgICAgICAgICBib3JkZXI6IFwiMnB4IHNvbGlkICNjY2NcIixcclxuICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IFwiNHB4XCIsXHJcbiAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAgeyFwcmV2aWV3ICYmICFvbGRNYXJrZXJJbWFnZSAmJiAoXHJcbiAgICAgICAgPHAgc3R5bGU9e3sgY29sb3I6IFwiIzk5OVwiLCBmb250U2l6ZTogXCIxNHB4XCIgfX0+UGxlYXNlIHVwbG9hZCBtYXJrZXIncyBpbWFnZS4gPC9wPlxyXG4gICAgICApfVxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IFVwbG9hZE1hcmtlcjtcclxuIiwiLy8gU2hvd0ltYWdlLmpzeFxyXG4vLyDpgJrnlKjlm77niYflsZXnpLrnu4Tku7bvvIzmlK/mjIEgZ3JpZC9jYXJvdXNlbC9zaW5nbGUg5LiJ56eN5qih5byPXHJcbmltcG9ydCBSZWFjdCwgeyB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JztcclxuXHJcbi8vIOS7jiByZWNvcmQucGFyYW1zIOaPkOWPluaJgeW5s+WMluaVsOe7hFxyXG5jb25zdCBleHRyYWN0QXJyYXkgPSAocGFyYW1zLCBmaWVsZE5hbWUpID0+IHtcclxuICBpZiAoQXJyYXkuaXNBcnJheShwYXJhbXM/LltmaWVsZE5hbWVdKSkgcmV0dXJuIHBhcmFtc1tmaWVsZE5hbWVdO1xyXG4gIGNvbnN0IGFyciA9IFtdO1xyXG4gIGxldCBpID0gMDtcclxuICB3aGlsZSAocGFyYW1zPy5bYCR7ZmllbGROYW1lfS4ke2l9YF0pIHtcclxuICAgIGFyci5wdXNoKHBhcmFtc1tgJHtmaWVsZE5hbWV9LiR7aX1gXSk7XHJcbiAgICBpKys7XHJcbiAgfVxyXG4gIHJldHVybiBhcnI7XHJcbn07XHJcblxyXG4vLyDmoIfpopjmoLflvI9cclxuY29uc3QgdGl0bGVTdHlsZSA9IChjb2xvcikgPT4gKHtcclxuICBmb250U2l6ZTogJzE2cHgnLFxyXG4gIGZvbnRXZWlnaHQ6ICc2MDAnLFxyXG4gIG1hcmdpbkJvdHRvbTogJzEycHgnLFxyXG4gIGNvbG9yOiAnIzMzMycsXHJcbiAgYm9yZGVyTGVmdDogYDRweCBzb2xpZCAke2NvbG9yfWAsXHJcbiAgcGFkZGluZ0xlZnQ6ICcxMnB4JyxcclxufSk7XHJcblxyXG4vLyDnvZHmoLzmqKHlvI9cclxuY29uc3QgR3JpZE1vZGUgPSAoeyB1cmxzIH0pID0+IChcclxuICA8ZGl2IHN0eWxlPXt7IGRpc3BsYXk6ICdmbGV4JywgZ2FwOiAnMTZweCcsIGZsZXhXcmFwOiAnd3JhcCcsIGFsaWduSXRlbXM6ICdmbGV4LXN0YXJ0JyB9fT5cclxuICAgIHt1cmxzLm1hcCgodXJsLCBpKSA9PiAoXHJcbiAgICAgIDxpbWdcclxuICAgICAgICBrZXk9e2l9XHJcbiAgICAgICAgc3JjPXt1cmx9XHJcbiAgICAgICAgYWx0PXtg5Zu+54mHICR7aSArIDF9YH1cclxuICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgaGVpZ2h0OiAnMjAwcHgnLFxyXG4gICAgICAgICAgd2lkdGg6ICdhdXRvJyxcclxuICAgICAgICAgIGJvcmRlclJhZGl1czogJzhweCcsXHJcbiAgICAgICAgICBib3JkZXI6ICcxcHggc29saWQgI2RkZCcsXHJcbiAgICAgICAgICBib3hTaGFkb3c6ICcwIDJweCA0cHggcmdiYSgwLDAsMCwwLjEpJyxcclxuICAgICAgICAgIHRyYW5zaXRpb246ICd0cmFuc2Zvcm0gMC4ycywgYm94LXNoYWRvdyAwLjJzJyxcclxuICAgICAgICAgIGN1cnNvcjogJ3BvaW50ZXInLFxyXG4gICAgICAgIH19XHJcbiAgICAgICAgb25Nb3VzZUVudGVyPXsoZSkgPT4ge1xyXG4gICAgICAgICAgZS5jdXJyZW50VGFyZ2V0LnN0eWxlLnRyYW5zZm9ybSA9ICd0cmFuc2xhdGVZKC0ycHgpJztcclxuICAgICAgICAgIGUuY3VycmVudFRhcmdldC5zdHlsZS5ib3hTaGFkb3cgPSAnMCA0cHggMTJweCByZ2JhKDAsMCwwLDAuMTUpJztcclxuICAgICAgICB9fVxyXG4gICAgICAgIG9uTW91c2VMZWF2ZT17KGUpID0+IHtcclxuICAgICAgICAgIGUuY3VycmVudFRhcmdldC5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlWSgwKSc7XHJcbiAgICAgICAgICBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYm94U2hhZG93ID0gJzAgMnB4IDRweCByZ2JhKDAsMCwwLDAuMSknO1xyXG4gICAgICAgIH19XHJcbiAgICAgIC8+XHJcbiAgICApKX1cclxuICA8L2Rpdj5cclxuKTtcclxuXHJcbi8vIOi9ruaSreaooeW8j1xyXG5jb25zdCBDYXJvdXNlbE1vZGUgPSAoeyB1cmxzIH0pID0+IHtcclxuICBjb25zdCBbaW5kZXgsIHNldEluZGV4XSA9IHVzZVN0YXRlKDApO1xyXG4gIGNvbnN0IGJ0blN0eWxlID0gKGRpc2FibGVkKSA9PiAoe1xyXG4gICAgcGFkZGluZzogJzEwcHggMTVweCcsXHJcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZTBlMGUwJyxcclxuICAgIGJvcmRlcjogJ25vbmUnLFxyXG4gICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgIGN1cnNvcjogZGlzYWJsZWQgPyAnbm90LWFsbG93ZWQnIDogJ3BvaW50ZXInLFxyXG4gICAgZm9udFNpemU6ICcyMHB4JyxcclxuICAgIGZvbnRXZWlnaHQ6ICdib2xkJyxcclxuICAgIG1pbldpZHRoOiAnNDRweCcsXHJcbiAgICBvcGFjaXR5OiBkaXNhYmxlZCA/IDAuMyA6IDEsXHJcbiAgfSk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8PlxyXG4gICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAnMTRweCcsIGZvbnRXZWlnaHQ6ICc2MDAnLCBjb2xvcjogJyM2NjYnLCBtYXJnaW5Cb3R0b206ICcxMnB4JyB9fT5cclxuICAgICAgICB7aW5kZXggKyAxfSAvIHt1cmxzLmxlbmd0aH1cclxuICAgICAgPC9kaXY+XHJcbiAgICAgIDxkaXYgc3R5bGU9e3sgZGlzcGxheTogJ2ZsZXgnLCBhbGlnbkl0ZW1zOiAnY2VudGVyJywganVzdGlmeUNvbnRlbnQ6ICdjZW50ZXInLCBnYXA6ICcxMHB4JyB9fT5cclxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBzdHlsZT17YnRuU3R5bGUoaW5kZXggPT09IDApfSBvbkNsaWNrPXsoKSA9PiBzZXRJbmRleChpID0+IGkgLSAxKX0gZGlzYWJsZWQ9e2luZGV4ID09PSAwfT4mbHQ7PC9idXR0b24+XHJcbiAgICAgICAgPGltZyBzcmM9e3VybHNbaW5kZXhdfSBhbHQ9e2BJbWFnZSAke2luZGV4ICsgMX1gfSBzdHlsZT17eyBtYXhXaWR0aDogJzYwMHB4JywgbWF4SGVpZ2h0OiAnNDUwcHgnLCBib3JkZXJSYWRpdXM6ICc4cHgnLCBib3JkZXI6ICcxcHggc29saWQgI2RkZCcsIGJveFNoYWRvdzogJzAgMnB4IDRweCByZ2JhKDAsMCwwLDAuMSknIH19IC8+XHJcbiAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9e2J0blN0eWxlKGluZGV4ID09PSB1cmxzLmxlbmd0aCAtIDEpfSBvbkNsaWNrPXsoKSA9PiBzZXRJbmRleChpID0+IGkgKyAxKX0gZGlzYWJsZWQ9e2luZGV4ID09PSB1cmxzLmxlbmd0aCAtIDF9PiZndDs8L2J1dHRvbj5cclxuICAgICAgPC9kaXY+XHJcbiAgICA8Lz5cclxuICApO1xyXG59O1xyXG5cclxuLy8g5Y2V5Zu+5qih5byPXHJcbmNvbnN0IFNpbmdsZU1vZGUgPSAoeyB1cmwsIHNpemUgPSAyMDAgfSkgPT4gKFxyXG4gIDxkaXYgc3R5bGU9e3tcclxuICAgIHdpZHRoOiBzaXplLFxyXG4gICAgaGVpZ2h0OiBzaXplLFxyXG4gICAgYm9yZGVyUmFkaXVzOiAnOHB4JyxcclxuICAgIGJvcmRlcjogJzJweCBzb2xpZCAjMDAwJyxcclxuICAgIG92ZXJmbG93OiAnaGlkZGVuJyxcclxuICAgIGJhY2tncm91bmRDb2xvcjogJyNmYWZhZmEnLFxyXG4gICAgZGlzcGxheTogJ2ZsZXgnLFxyXG4gICAgYWxpZ25JdGVtczogJ2NlbnRlcicsXHJcbiAgICBqdXN0aWZ5Q29udGVudDogJ2NlbnRlcicsXHJcbiAgfX0+XHJcbiAgICA8aW1nIHNyYz17dXJsfSBhbHQ9XCJJbWFnZVwiIHN0eWxlPXt7IHdpZHRoOiAnMTAwJScsIGhlaWdodDogJzEwMCUnLCBvYmplY3RGaXQ6ICdjb250YWluJyB9fSAvPlxyXG4gIDwvZGl2PlxyXG4pO1xyXG5cclxuLy8g6YCa55So5Zu+54mH5bGV56S657uE5Lu2XHJcbmNvbnN0IFNob3dJbWFnZUJhc2UgPSAoe1xyXG4gIHJlY29yZCxcclxuICBmaWVsZE5hbWUsXHJcbiAgdGl0bGUsXHJcbiAgY29sb3IgPSAnIzNmNTFiNScsXHJcbiAgbW9kZSA9ICdncmlkJyxcclxuICBzaXplLFxyXG4gIGVtcHR5VGV4dCA9ICdObyBpbWFnZXMgYXZhaWxhYmxlJyxcclxufSkgPT4ge1xyXG4gIGNvbnN0IGlzU2luZ2xlID0gbW9kZSA9PT0gJ3NpbmdsZSc7XHJcbiAgY29uc3QgdXJscyA9IGlzU2luZ2xlXHJcbiAgICA/IFtyZWNvcmQ/LnBhcmFtcz8uW2ZpZWxkTmFtZV1dLmZpbHRlcihCb29sZWFuKVxyXG4gICAgOiBleHRyYWN0QXJyYXkocmVjb3JkPy5wYXJhbXMsIGZpZWxkTmFtZSk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzI0cHgnIH19PlxyXG4gICAgICA8aDMgc3R5bGU9e3RpdGxlU3R5bGUoY29sb3IpfT57dGl0bGV9PC9oMz5cclxuICAgICAge3VybHMubGVuZ3RoID09PSAwID8gKFxyXG4gICAgICAgIDxwIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScgfX0+e2VtcHR5VGV4dH08L3A+XHJcbiAgICAgICkgOiBtb2RlID09PSAnZ3JpZCcgPyAoXHJcbiAgICAgICAgPEdyaWRNb2RlIHVybHM9e3VybHN9IC8+XHJcbiAgICAgICkgOiBtb2RlID09PSAnY2Fyb3VzZWwnID8gKFxyXG4gICAgICAgIDxDYXJvdXNlbE1vZGUgdXJscz17dXJsc30gLz5cclxuICAgICAgKSA6IChcclxuICAgICAgICA8U2luZ2xlTW9kZSB1cmw9e3VybHNbMF19IHNpemU9e3NpemV9IC8+XHJcbiAgICAgICl9XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59O1xyXG5cclxuLy8g6aKE6K6+57uE5Lu2XHJcbmV4cG9ydCBjb25zdCBTaG93SW1hZ2UgPSAocHJvcHMpID0+IChcclxuICA8U2hvd0ltYWdlQmFzZSB7Li4ucHJvcHN9IGZpZWxkTmFtZT1cImltYWdlVXJsc1wiIHRpdGxlPVwiSW1hZ2VcIiBjb2xvcj1cIiMzZjUxYjVcIiBtb2RlPVwiZ3JpZFwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd0ltYWdlcyA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93SW1hZ2VCYXNlIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW1hZ2VzXCIgdGl0bGU9XCJJbWFnZXNcIiBjb2xvcj1cIiMzZjUxYjVcIiBtb2RlPVwiY2Fyb3VzZWxcIiAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGNvbnN0IFNob3dNYXJrZXIgPSAocHJvcHMpID0+IChcclxuICA8U2hvd0ltYWdlQmFzZSB7Li4ucHJvcHN9IGZpZWxkTmFtZT1cIm1hcmtlckltYWdlVXJsXCIgdGl0bGU9XCJNYXJrZXJcIiBjb2xvcj1cIiNmNDQzMzZcIiBtb2RlPVwic2luZ2xlXCIgc2l6ZT17MjAwfSBlbXB0eVRleHQ9XCJObyBtYXJrZXIgaW1hZ2UgYXZhaWxhYmxlXCIgLz5cclxuKTtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IFNob3dJbWFnZUJhc2U7XHJcbiIsIi8vIG1hcmtlci5qc3hcclxuLy8gTWFya2Vy5bGV56S657uE5Lu277yM5YyF5ZCr6K+E5YiG5qOA5p+l5Yqf6IO9XHJcbmltcG9ydCB7IHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xyXG5cclxuY29uc3QgU2hvd01hcmtlciA9ICh7IHJlY29yZCB9KSA9PiB7XHJcbiAgY29uc3QgW3JhdGluZywgc2V0UmF0aW5nXSA9IHVzZVN0YXRlKG51bGwpO1xyXG4gIGNvbnN0IFtzdGF0dXMsIHNldFN0YXR1c10gPSB1c2VTdGF0ZShudWxsKTtcclxuICBjb25zdCBbbG9hZGluZywgc2V0TG9hZGluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XHJcbiAgY29uc3QgW2Vycm9yLCBzZXRFcnJvcl0gPSB1c2VTdGF0ZShudWxsKTtcclxuXHJcbiAgY29uc3QgbWFya2VySW1hZ2VVcmwgPSByZWNvcmQ/LnBhcmFtcz8ubWFya2VySW1hZ2VVcmw7XHJcbiAgY29uc3QgdGFyZ2V0SWQgPSByZWNvcmQ/LnBhcmFtcz8udGFyZ2V0SWQ7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoZWNrUmF0aW5nID0gYXN5bmMgKCkgPT4ge1xyXG4gICAgaWYgKCF0YXJnZXRJZCkge1xyXG4gICAgICBzZXRFcnJvcignTm8gbWFya2VyIElEIGZvdW5kJyk7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICBzZXRMb2FkaW5nKHRydWUpO1xyXG4gICAgc2V0RXJyb3IobnVsbCk7XHJcblxyXG4gICAgdHJ5IHtcclxuICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaChgL21hcmtlci1yYXRpbmc/dGFyZ2V0SWQ9JHtlbmNvZGVVUklDb21wb25lbnQodGFyZ2V0SWQpfWApO1xyXG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgcmVzcG9uc2UuanNvbigpO1xyXG5cclxuICAgICAgaWYgKCFyZXNwb25zZS5vaykge1xyXG4gICAgICAgIHRocm93IG5ldyBFcnJvcihkYXRhLmVycm9yIHx8ICdGYWlsZWQgdG8gZ2V0IHJhdGluZycpO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBzZXRTdGF0dXMoZGF0YS5zdGF0dXMpO1xyXG4gICAgICBzZXRSYXRpbmcoZGF0YS50cmFja2luZ1JhdGluZyk7XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgc2V0RXJyb3IoZXJyLm1lc3NhZ2UpO1xyXG4gICAgfSBmaW5hbGx5IHtcclxuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XHJcbiAgICB9XHJcbiAgfTtcclxuXHJcbiAgLy8g5riy5p+T5pif5pif6K+E5YiGXHJcbiAgY29uc3QgcmVuZGVyU3RhcnMgPSAocmF0aW5nKSA9PiB7XHJcbiAgICBpZiAocmF0aW5nID09PSBudWxsIHx8IHJhdGluZyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gbnVsbDtcclxuICAgIGNvbnN0IHN0YXJzID0gW107XHJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xyXG4gICAgICBzdGFycy5wdXNoKFxyXG4gICAgICAgIDxzcGFuIGtleT17aX0gc3R5bGU9e3sgY29sb3I6IGkgPCByYXRpbmcgPyAnI2ZmYzEwNycgOiAnI2UwZTBlMCcsIGZvbnRTaXplOiAnMjBweCcgfX0+XHJcbiAgICAgICAgICDimIVcclxuICAgICAgICA8L3NwYW4+XHJcbiAgICAgICk7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gc3RhcnM7XHJcbiAgfTtcclxuXHJcbiAgcmV0dXJuIChcclxuICAgIDxkaXYgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiAnMjRweCcgfX0+XHJcbiAgICAgIDxoMyBzdHlsZT17e1xyXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXHJcbiAgICAgICAgZm9udFdlaWdodDogJzYwMCcsXHJcbiAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgY29sb3I6ICcjMzMzJyxcclxuICAgICAgICBib3JkZXJMZWZ0OiAnNHB4IHNvbGlkICNmNDQzMzYnLFxyXG4gICAgICAgIHBhZGRpbmdMZWZ0OiAnMTJweCcsXHJcbiAgICAgIH19PlxyXG4gICAgICAgIE1hcmtlclxyXG4gICAgICA8L2gzPlxyXG5cclxuICAgICAgey8qIE1hcmtlciDlm77niYcgKi99XHJcbiAgICAgIHttYXJrZXJJbWFnZVVybCA/IChcclxuICAgICAgICA8ZGl2IHN0eWxlPXt7XHJcbiAgICAgICAgICB3aWR0aDogMjAwLFxyXG4gICAgICAgICAgaGVpZ2h0OiAyMDAsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgYm9yZGVyOiAnMnB4IHNvbGlkICMwMDAnLFxyXG4gICAgICAgICAgb3ZlcmZsb3c6ICdoaWRkZW4nLFxyXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZhZmFmYScsXHJcbiAgICAgICAgICBkaXNwbGF5OiAnZmxleCcsXHJcbiAgICAgICAgICBhbGlnbkl0ZW1zOiAnY2VudGVyJyxcclxuICAgICAgICAgIGp1c3RpZnlDb250ZW50OiAnY2VudGVyJyxcclxuICAgICAgICAgIG1hcmdpbkJvdHRvbTogJzE2cHgnLFxyXG4gICAgICAgIH19PlxyXG4gICAgICAgICAgPGltZ1xyXG4gICAgICAgICAgICBzcmM9e21hcmtlckltYWdlVXJsfVxyXG4gICAgICAgICAgICBhbHQ9XCJNYXJrZXJcIlxyXG4gICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogJzEwMCUnLCBoZWlnaHQ6ICcxMDAlJywgb2JqZWN0Rml0OiAnY29udGFpbicgfX1cclxuICAgICAgICAgIC8+XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgICkgOiAoXHJcbiAgICAgICAgPHAgc3R5bGU9e3sgY29sb3I6ICcjOTk5JywgbWFyZ2luQm90dG9tOiAnMTZweCcgfX0+Tm8gbWFya2VyIGltYWdlIGF2YWlsYWJsZTwvcD5cclxuICAgICAgKX1cclxuXHJcbiAgICAgIHsvKiDor4TliIbljLrln58gKi99XHJcbiAgICAgIHt0YXJnZXRJZCAmJiAoXHJcbiAgICAgICAgPGRpdiBzdHlsZT17e1xyXG4gICAgICAgICAgcGFkZGluZzogJzEycHgnLFxyXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Y1ZjVmNScsXHJcbiAgICAgICAgICBib3JkZXJSYWRpdXM6ICc4cHgnLFxyXG4gICAgICAgICAgbWF4V2lkdGg6ICczMDBweCcsXHJcbiAgICAgICAgfX0+XHJcbiAgICAgICAgICB7Lyog5pi+56S66K+E5YiG57uT5p6cIC0g5aSE55CG5Lit5pe25LiN5pi+56S6ICovfVxyXG4gICAgICAgICAge3JhdGluZyAhPT0gbnVsbCAmJiBzdGF0dXMgIT09ICdwcm9jZXNzaW5nJyAmJiAoXHJcbiAgICAgICAgICAgIDxkaXYgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiAnMTJweCcgfX0+XHJcbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBkaXNwbGF5OiAnZmxleCcsIGFsaWduSXRlbXM6ICdjZW50ZXInLCBnYXA6ICc4cHgnIH19PlxyXG4gICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9e3sgZm9udFdlaWdodDogJzYwMCcsIGNvbG9yOiAnIzMzMycgfX0+UmF0aW5nOjwvc3Bhbj5cclxuICAgICAgICAgICAgICAgIHtyZW5kZXJTdGFycyhyYXRpbmcpfVxyXG4gICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9e3sgY29sb3I6ICcjNjY2JyB9fT4oe3JhdGluZ30vNSk8L3NwYW4+XHJcbiAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgKX1cclxuXHJcbiAgICAgICAgICB7Lyog5pi+56S654q25oCBICovfVxyXG4gICAgICAgICAge3N0YXR1cyAmJiBzdGF0dXMgIT09ICdzdWNjZXNzJyAmJiAoXHJcbiAgICAgICAgICAgIDxkaXYgc3R5bGU9e3tcclxuICAgICAgICAgICAgICBtYXJnaW5Cb3R0b206ICcxMnB4JyxcclxuICAgICAgICAgICAgICBwYWRkaW5nOiAnOHB4JyxcclxuICAgICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNmZmYzZTAnIDogJyNmZmViZWUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY29sb3I6IHN0YXR1cyA9PT0gJ3Byb2Nlc3NpbmcnID8gJyNlNjUxMDAnIDogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtzdGF0dXMgPT09ICdwcm9jZXNzaW5nJyA/ICfij7MgTWFya2VyIGlzIHN0aWxsIHByb2Nlc3NpbmcuLi4nIDogYFN0YXR1czogJHtzdGF0dXN9YH1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiDmmL7npLrplJnor68gKi99XHJcbiAgICAgICAgICB7ZXJyb3IgJiYgKFxyXG4gICAgICAgICAgICA8ZGl2IHN0eWxlPXt7XHJcbiAgICAgICAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgICAgICAgcGFkZGluZzogJzhweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZWJlZScsXHJcbiAgICAgICAgICAgICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgICAgICAgICAgICBjb2xvcjogJyNjNjI4MjgnLFxyXG4gICAgICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICAgICAgICAgIH19PlxyXG4gICAgICAgICAgICAgIHtlcnJvcn1cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG5cclxuICAgICAgICAgIHsvKiBDaGVjayBSYXRpbmcg5oyJ6ZKuICovfVxyXG4gICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgb25DbGljaz17aGFuZGxlQ2hlY2tSYXRpbmd9XHJcbiAgICAgICAgICAgIGRpc2FibGVkPXtsb2FkaW5nfVxyXG4gICAgICAgICAgICBzdHlsZT17e1xyXG4gICAgICAgICAgICAgIHBhZGRpbmc6ICc4cHggMTZweCcsXHJcbiAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBsb2FkaW5nID8gJyNiZGJkYmQnIDogJyNmNDQzMzYnLFxyXG4gICAgICAgICAgICAgIGNvbG9yOiAnd2hpdGUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlcjogJ25vbmUnLFxyXG4gICAgICAgICAgICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICAgICAgICAgICAgY3Vyc29yOiBsb2FkaW5nID8gJ25vdC1hbGxvd2VkJyA6ICdwb2ludGVyJyxcclxuICAgICAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxyXG4gICAgICAgICAgICAgIGZvbnRXZWlnaHQ6ICc1MDAnLFxyXG4gICAgICAgICAgICAgIHRyYW5zaXRpb246ICdiYWNrZ3JvdW5kLWNvbG9yIDAuMnMnLFxyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlRW50ZXI9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNkMzJmMmYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICBvbk1vdXNlTGVhdmU9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgaWYgKCFsb2FkaW5nKSBlLmN1cnJlbnRUYXJnZXQuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyNmNDQzMzYnO1xyXG4gICAgICAgICAgICB9fVxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7bG9hZGluZyA/ICdDaGVja2luZy4uLicgOiByYXRpbmcgIT09IG51bGwgPyAnUmVmcmVzaCBSYXRpbmcnIDogJ0NoZWNrIFJhdGluZyd9XHJcbiAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgKX1cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93TWFya2VyO1xyXG4iLCIvLyBTaG93RmllbGQuanN4XHJcbi8vIOmAmueUqOWxleekuuWtl+autee7hOS7tlxyXG5pbXBvcnQgUmVhY3QgZnJvbSAncmVhY3QnO1xyXG5cclxuLy8g6aKc6Imy5Li76aKYXHJcbmNvbnN0IENPTE9SUyA9IHtcclxuICBncmVlbjogJyM0Y2FmNTAnLFxyXG4gIG9yYW5nZTogJyNmZjk4MDAnLFxyXG4gIHB1cnBsZTogJyM5YzI3YjAnLFxyXG4gIGJsdWU6ICcjMjE5NmYzJyxcclxufTtcclxuXHJcbi8vIOWGheWuueagt+W8j+WPmOS9k1xyXG5jb25zdCBWQVJJQU5UUyA9IHtcclxuICBpbmxpbmU6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgcGFkZGluZzogJzhweCAxMnB4JyxcclxuICAgIGJhY2tncm91bmRDb2xvcjogJyNmNWY1ZjUnLFxyXG4gICAgYm9yZGVyUmFkaXVzOiAnNHB4JyxcclxuICAgIGRpc3BsYXk6ICdpbmxpbmUtYmxvY2snLFxyXG4gIH0sXHJcbiAgYmxvY2s6IHtcclxuICAgIGZvbnRTaXplOiAnMTRweCcsXHJcbiAgICBjb2xvcjogJyM1NTUnLFxyXG4gICAgbGluZUhlaWdodDogJzEuNicsXHJcbiAgICBwYWRkaW5nOiAnMTJweCcsXHJcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmFmYWZhJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBib3JkZXI6ICcxcHggc29saWQgI2UwZTBlMCcsXHJcbiAgICB3aGl0ZVNwYWNlOiAncHJlLXdyYXAnLFxyXG4gICAgd29yZEJyZWFrOiAnYnJlYWstd29yZCcsXHJcbiAgICBvdmVyZmxvd1dyYXA6ICdicmVhay13b3JkJyxcclxuICB9LFxyXG59O1xyXG5cclxuLy8g5pel5pyf5qC85byP5YyWXHJcbmV4cG9ydCBjb25zdCBmb3JtYXREYXRlID0gKGRhdGVTdHJpbmcpID0+IHtcclxuICBpZiAoIWRhdGVTdHJpbmcpIHJldHVybiBudWxsO1xyXG4gIGNvbnN0IGRhdGUgPSBuZXcgRGF0ZShkYXRlU3RyaW5nKTtcclxuICByZXR1cm4gZGF0ZS50b0xvY2FsZVN0cmluZygnemgtQ04nLCB7XHJcbiAgICB5ZWFyOiAnbnVtZXJpYycsXHJcbiAgICBtb250aDogJzItZGlnaXQnLFxyXG4gICAgZGF5OiAnMi1kaWdpdCcsXHJcbiAgICBob3VyOiAnMi1kaWdpdCcsXHJcbiAgICBtaW51dGU6ICcyLWRpZ2l0JyxcclxuICAgIGhvdXIxMjogZmFsc2UsXHJcbiAgfSk7XHJcbn07XHJcblxyXG4vLyDpgJrnlKjlsZXnpLrnu4Tku7ZcclxuY29uc3QgU2hvd0ZpZWxkID0gKHtcclxuICByZWNvcmQsXHJcbiAgZmllbGROYW1lLFxyXG4gIHRpdGxlLFxyXG4gIGNvbG9yID0gJ2dyZWVuJyxcclxuICB2YXJpYW50ID0gJ2lubGluZScsXHJcbiAgZm9ybWF0dGVyLFxyXG4gIGVtcHR5VGV4dCA9ICdOL0EnLFxyXG59KSA9PiB7XHJcbiAgY29uc3QgdmFsdWUgPSByZWNvcmQ/LnBhcmFtcz8uW2ZpZWxkTmFtZV07XHJcbiAgY29uc3QgdGhlbWVDb2xvciA9IENPTE9SU1tjb2xvcl0gfHwgY29sb3I7XHJcbiAgY29uc3QgY29udGVudFN0eWxlID0gVkFSSUFOVFNbdmFyaWFudF0gfHwgVkFSSUFOVFMuaW5saW5lO1xyXG4gIGNvbnN0IGRpc3BsYXlWYWx1ZSA9IGZvcm1hdHRlciA/IGZvcm1hdHRlcih2YWx1ZSkgOiB2YWx1ZTtcclxuXHJcbiAgcmV0dXJuIChcclxuICAgIDxkaXYgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiAnMjRweCcgfX0+XHJcbiAgICAgIDxoMyBzdHlsZT17e1xyXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXHJcbiAgICAgICAgZm9udFdlaWdodDogJzYwMCcsXHJcbiAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgY29sb3I6ICcjMzMzJyxcclxuICAgICAgICBib3JkZXJMZWZ0OiBgNHB4IHNvbGlkICR7dGhlbWVDb2xvcn1gLFxyXG4gICAgICAgIHBhZGRpbmdMZWZ0OiAnMTJweCcsXHJcbiAgICAgIH19PlxyXG4gICAgICAgIHt0aXRsZX1cclxuICAgICAgPC9oMz5cclxuICAgICAgPGRpdiBzdHlsZT17Y29udGVudFN0eWxlfT5cclxuICAgICAgICB7ZGlzcGxheVZhbHVlIHx8IDxzcGFuIHN0eWxlPXt7IGNvbG9yOiAnIzk5OScgfX0+e2VtcHR5VGV4dH08L3NwYW4+fVxyXG4gICAgICA8L2Rpdj5cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG4vLyDpooTorr7nu4Tku7ZcclxuZXhwb3J0IGNvbnN0IFNob3dUaXRsZSA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ0aXRsZVwiIHRpdGxlPVwiVGl0bGVcIiBjb2xvcj1cImdyZWVuXCIgdmFyaWFudD1cImlubGluZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd0ludHJvZHVjdGlvbiA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJpbnRyb2R1Y3Rpb25cIiB0aXRsZT1cIkludHJvZHVjdGlvblwiIGNvbG9yPVwib3JhbmdlXCIgdmFyaWFudD1cImJsb2NrXCIgZW1wdHlUZXh0PVwiTm8gaW50cm9kdWN0aW9uIGF2YWlsYWJsZVwiIC8+XHJcbik7XHJcblxyXG5leHBvcnQgY29uc3QgU2hvd1VwZGF0ZWRBdCA9IChwcm9wcykgPT4gKFxyXG4gIDxTaG93RmllbGQgey4uLnByb3BzfSBmaWVsZE5hbWU9XCJ1cGRhdGVkQXRcIiB0aXRsZT1cIkxhc3QgVXBkYXRlZFwiIGNvbG9yPVwiYmx1ZVwiIHZhcmlhbnQ9XCJpbmxpbmVcIiBmb3JtYXR0ZXI9e2Zvcm1hdERhdGV9IC8+XHJcbik7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaG93RmllbGQ7XHJcbiIsIi8vIEVkaXRGaWVsZC5qc3hcclxuLy8g6YCa55So57yW6L6R5a2X5q6157uE5Lu2XHJcbmltcG9ydCBSZWFjdCBmcm9tICdyZWFjdCc7XHJcblxyXG4vLyDpopzoibLkuLvpophcclxuY29uc3QgQ09MT1JTID0ge1xyXG4gIGdyZWVuOiAnIzRjYWY1MCcsXHJcbiAgb3JhbmdlOiAnI2ZmOTgwMCcsXHJcbiAgcHVycGxlOiAnIzljMjdiMCcsXHJcbiAgYmx1ZTogJyMyMTk2ZjMnLFxyXG59O1xyXG5cclxuY29uc3QgRk9DVVNfU0hBRE9XUyA9IHtcclxuICAnIzRjYWY1MCc6ICdyZ2JhKDc2LCAxNzUsIDgwLCAwLjEpJyxcclxuICAnI2ZmOTgwMCc6ICdyZ2JhKDI1NSwgMTUyLCAwLCAwLjEpJyxcclxuICAnIzljMjdiMCc6ICdyZ2JhKDE1NiwgMzksIDE3NiwgMC4xKScsXHJcbiAgJyMyMTk2ZjMnOiAncmdiYSgzMywgMTUwLCAyNDMsIDAuMSknLFxyXG59O1xyXG5cclxuLy8g6YCa55So57yW6L6R57uE5Lu2XHJcbmNvbnN0IEVkaXRGaWVsZCA9ICh7XHJcbiAgb25DaGFuZ2UsXHJcbiAgcHJvcGVydHksXHJcbiAgcmVjb3JkLFxyXG4gIGZpZWxkTmFtZSxcclxuICB0aXRsZSxcclxuICBjb2xvciA9ICdncmVlbicsXHJcbiAgZmllbGRUeXBlID0gJ3RleHQnLFxyXG4gIHBsYWNlaG9sZGVyID0gJycsXHJcbiAgcm93cyA9IDYsXHJcbiAgcmVxdWlyZWQgPSBmYWxzZSxcclxufSkgPT4ge1xyXG4gIGNvbnN0IHZhbHVlID0gcmVjb3JkPy5wYXJhbXM/LltmaWVsZE5hbWVdIHx8ICcnO1xyXG4gIGNvbnN0IHRoZW1lQ29sb3IgPSBDT0xPUlNbY29sb3JdIHx8IGNvbG9yO1xyXG4gIGNvbnN0IGZvY3VzU2hhZG93ID0gRk9DVVNfU0hBRE9XU1t0aGVtZUNvbG9yXSB8fCAncmdiYSgwLCAwLCAwLCAwLjEpJztcclxuXHJcbiAgY29uc3QgaGFuZGxlQ2hhbmdlID0gKGUpID0+IG9uQ2hhbmdlKHByb3BlcnR5LnBhdGgsIGUudGFyZ2V0LnZhbHVlKTtcclxuICBjb25zdCBoYW5kbGVGb2N1cyA9IChlKSA9PiB7XHJcbiAgICBlLnRhcmdldC5zdHlsZS5ib3JkZXJDb2xvciA9IHRoZW1lQ29sb3I7XHJcbiAgICBlLnRhcmdldC5zdHlsZS5ib3hTaGFkb3cgPSBgMCAwIDAgM3B4ICR7Zm9jdXNTaGFkb3d9YDtcclxuICB9O1xyXG4gIGNvbnN0IGhhbmRsZUJsdXIgPSAoZSkgPT4ge1xyXG4gICAgZS50YXJnZXQuc3R5bGUuYm9yZGVyQ29sb3IgPSAnI2RkZCc7XHJcbiAgICBlLnRhcmdldC5zdHlsZS5ib3hTaGFkb3cgPSAnbm9uZSc7XHJcbiAgfTtcclxuXHJcbiAgY29uc3QgYmFzZVN0eWxlID0ge1xyXG4gICAgd2lkdGg6ICcxMDAlJyxcclxuICAgIHBhZGRpbmc6ICcxMHB4IDEycHgnLFxyXG4gICAgZm9udFNpemU6ICcxNHB4JyxcclxuICAgIGJvcmRlcjogJzFweCBzb2xpZCAjZGRkJyxcclxuICAgIGJvcmRlclJhZGl1czogJzRweCcsXHJcbiAgICBvdXRsaW5lOiAnbm9uZScsXHJcbiAgICB0cmFuc2l0aW9uOiAnYm9yZGVyLWNvbG9yIDAuMnMsIGJveC1zaGFkb3cgMC4ycycsXHJcbiAgICBmb250RmFtaWx5OiAnaW5oZXJpdCcsXHJcbiAgfTtcclxuXHJcbiAgY29uc3QgaW5wdXRJZCA9IGZpZWxkTmFtZSB8fCBwcm9wZXJ0eT8ucGF0aDtcclxuICBjb25zdCBJbnB1dENvbXBvbmVudCA9IGZpZWxkVHlwZSA9PT0gJ3RleHRhcmVhJyA/ICd0ZXh0YXJlYScgOiAnaW5wdXQnO1xyXG4gIGNvbnN0IGV4dHJhUHJvcHMgPSBmaWVsZFR5cGUgPT09ICd0ZXh0YXJlYSdcclxuICAgID8geyByb3dzLCBzdHlsZTogeyAuLi5iYXNlU3R5bGUsIHJlc2l6ZTogJ3ZlcnRpY2FsJywgbGluZUhlaWdodDogJzEuNicgfSB9XHJcbiAgICA6IHsgdHlwZTogJ3RleHQnLCBzdHlsZTogYmFzZVN0eWxlIH07XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IHN0eWxlPXt7IG1hcmdpbkJvdHRvbTogJzI0cHgnIH19PlxyXG4gICAgICA8bGFiZWxcclxuICAgICAgICBodG1sRm9yPXtpbnB1dElkfVxyXG4gICAgICAgIHN0eWxlPXt7XHJcbiAgICAgICAgICBkaXNwbGF5OiAnYmxvY2snLFxyXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcclxuICAgICAgICAgIGZvbnRXZWlnaHQ6ICc2MDAnLFxyXG4gICAgICAgICAgbWFyZ2luQm90dG9tOiAnMTJweCcsXHJcbiAgICAgICAgICBjb2xvcjogJyMzMzMnLFxyXG4gICAgICAgICAgYm9yZGVyTGVmdDogYDRweCBzb2xpZCAke3RoZW1lQ29sb3J9YCxcclxuICAgICAgICAgIHBhZGRpbmdMZWZ0OiAnMTJweCcsXHJcbiAgICAgICAgfX1cclxuICAgICAgPlxyXG4gICAgICAgIHt0aXRsZX1cclxuICAgICAgPC9sYWJlbD5cclxuICAgICAgPElucHV0Q29tcG9uZW50XHJcbiAgICAgICAgaWQ9e2lucHV0SWR9XHJcbiAgICAgICAgdmFsdWU9e3ZhbHVlfVxyXG4gICAgICAgIG9uQ2hhbmdlPXtoYW5kbGVDaGFuZ2V9XHJcbiAgICAgICAgcGxhY2Vob2xkZXI9e3BsYWNlaG9sZGVyfVxyXG4gICAgICAgIHJlcXVpcmVkPXtyZXF1aXJlZH1cclxuICAgICAgICBvbkZvY3VzPXtoYW5kbGVGb2N1c31cclxuICAgICAgICBvbkJsdXI9e2hhbmRsZUJsdXJ9XHJcbiAgICAgICAgey4uLmV4dHJhUHJvcHN9XHJcbiAgICAgIC8+XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59O1xyXG5cclxuLy8g6aKE6K6+57uE5Lu2XHJcbmV4cG9ydCBjb25zdCBFZGl0VGl0bGUgPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwidGl0bGVcIiB0aXRsZT1cIlRpdGxlXCIgY29sb3I9XCJncmVlblwiIHBsYWNlaG9sZGVyPVwiRW50ZXIgdGl0bGUuLi5cIiByZXF1aXJlZCAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGNvbnN0IEVkaXRJbnRyb2R1Y3Rpb24gPSAocHJvcHMpID0+IChcclxuICA8RWRpdEZpZWxkIHsuLi5wcm9wc30gZmllbGROYW1lPVwiaW50cm9kdWN0aW9uXCIgdGl0bGU9XCJJbnRyb2R1Y3Rpb25cIiBjb2xvcj1cIm9yYW5nZVwiIGZpZWxkVHlwZT1cInRleHRhcmVhXCIgcGxhY2Vob2xkZXI9XCJFbnRlciBpbnRyb2R1Y3Rpb24uLi5cIiByb3dzPXs2fSAvPlxyXG4pO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgRWRpdEZpZWxkO1xyXG4iLCJBZG1pbkpTLlVzZXJDb21wb25lbnRzID0ge31cbmltcG9ydCBVcGxvYWRJbWFnZSBmcm9tICcuLi9jb21wb25lbnRzL3VwbG9hZC9pbWFnZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuVXBsb2FkSW1hZ2UgPSBVcGxvYWRJbWFnZVxuaW1wb3J0IFVwbG9hZE1hcmtlciBmcm9tICcuLi9jb21wb25lbnRzL3VwbG9hZC9tYXJrZXInXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlVwbG9hZE1hcmtlciA9IFVwbG9hZE1hcmtlclxuaW1wb3J0IFNob3dJbWFnZXMgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L2ltYWdlcydcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd0ltYWdlcyA9IFNob3dJbWFnZXNcbmltcG9ydCBTaG93TWFya2VyIGZyb20gJy4uL2NvbXBvbmVudHMvc2hvdy9tYXJrZXInXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNob3dNYXJrZXIgPSBTaG93TWFya2VyXG5pbXBvcnQgU2hvd1RpdGxlIGZyb20gJy4uL2NvbXBvbmVudHMvc2hvdy90aXRsZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuU2hvd1RpdGxlID0gU2hvd1RpdGxlXG5pbXBvcnQgU2hvd0ludHJvZHVjdGlvbiBmcm9tICcuLi9jb21wb25lbnRzL3Nob3cvaW50cm9kdWN0aW9uJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5TaG93SW50cm9kdWN0aW9uID0gU2hvd0ludHJvZHVjdGlvblxuaW1wb3J0IFNob3dVcGRhdGVkQXQgZnJvbSAnLi4vY29tcG9uZW50cy9zaG93L3VwZGF0ZWQtYXQnXG5BZG1pbkpTLlVzZXJDb21wb25lbnRzLlNob3dVcGRhdGVkQXQgPSBTaG93VXBkYXRlZEF0XG5pbXBvcnQgRWRpdFRpdGxlIGZyb20gJy4uL2NvbXBvbmVudHMvZWRpdC90aXRsZSdcbkFkbWluSlMuVXNlckNvbXBvbmVudHMuRWRpdFRpdGxlID0gRWRpdFRpdGxlXG5pbXBvcnQgRWRpdEludHJvZHVjdGlvbiBmcm9tICcuLi9jb21wb25lbnRzL2VkaXQvaW50cm9kdWN0aW9uJ1xuQWRtaW5KUy5Vc2VyQ29tcG9uZW50cy5FZGl0SW50cm9kdWN0aW9uID0gRWRpdEludHJvZHVjdGlvbiJdLCJuYW1lcyI6WyJmb3JtYXRGaWxlU2l6ZSIsImJ5dGVzIiwidG9GaXhlZCIsIlVwbG9hZEltYWdlIiwicHJvcHMiLCJvbkNoYW5nZSIsInByb3BlcnR5IiwicmVjb3JkIiwiaW1hZ2VzIiwic2V0SW1hZ2VzIiwidXNlU3RhdGUiLCJkZWxldGVkSW1hZ2VVcmxzIiwic2V0RGVsZXRlZEltYWdlVXJscyIsImluaXRpYWxpemVkIiwic2V0SW5pdGlhbGl6ZWQiLCJvbkNoYW5nZVJlZiIsInVzZVJlZiIsImN1cnJlbnQiLCJ1c2VFZmZlY3QiLCJjb25zb2xlIiwibG9nIiwicGFyYW1zIiwiZXhpc3RpbmdJbWFnZXMiLCJBcnJheSIsImlzQXJyYXkiLCJsZW5ndGgiLCJtYXAiLCJ1cmwiLCJmaWxlIiwicHJldmlld1VybCIsImlzTmV3IiwiaSIsInB1c2giLCJpbWFnZXNEYXRhIiwiaW1nIiwianNvbkRhdGEiLCJKU09OIiwic3RyaW5naWZ5IiwibmV3SW1hZ2VzIiwiZmlsdGVyIiwiZm9yRWFjaCIsInBhdGgiLCJoYW5kbGVDaGFuZ2UiLCJldmVudCIsImZpbGVzIiwiZnJvbSIsInRhcmdldCIsInJlYWRlciIsIkZpbGVSZWFkZXIiLCJvbmxvYWQiLCJlIiwibmFtZSIsInByZXYiLCJyZXN1bHQiLCJmaWxlU2l6ZSIsInNpemUiLCJmaWxlTmFtZSIsInJlYWRBc0RhdGFVUkwiLCJ2YWx1ZSIsImhhbmRsZURlbGV0ZUltYWdlIiwiaW5kZXgiLCJpbWFnZVRvRGVsZXRlIiwibmV3RGVsZXRlZFVybHMiLCJqb2luIiwiXyIsIlJlYWN0IiwiY3JlYXRlRWxlbWVudCIsInN0eWxlIiwibWFyZ2luQm90dG9tIiwiaHRtbEZvciIsImRpc3BsYXkiLCJmb250U2l6ZSIsImZvbnRXZWlnaHQiLCJjb2xvciIsImJvcmRlckxlZnQiLCJwYWRkaW5nTGVmdCIsImxhYmVsIiwicGFkZGluZyIsImJhY2tncm91bmRDb2xvciIsImJvcmRlclJhZGl1cyIsImN1cnNvciIsImlkIiwidHlwZSIsIm11bHRpcGxlIiwiYWNjZXB0IiwiZ2FwIiwiZmxleFdyYXAiLCJhbGlnbkl0ZW1zIiwiZ2xvYmFsSW5kZXgiLCJmaW5kSW5kZXgiLCJ4Iiwia2V5IiwicG9zaXRpb24iLCJzcmMiLCJhbHQiLCJoZWlnaHQiLCJ3aWR0aCIsImJvcmRlciIsIm9uQ2xpY2siLCJ0b3AiLCJyaWdodCIsImp1c3RpZnlDb250ZW50IiwibGluZUhlaWdodCIsInRpdGxlIiwibGVmdCIsIlVwbG9hZE1hcmtlciIsInByZXZpZXciLCJzZXRQcmV2aWV3Iiwib2xkTWFya2VySW1hZ2UiLCJtYXJrZXJJbWFnZVVybCIsIm1heFdpZHRoIiwibWF4SGVpZ2h0IiwiZXh0cmFjdEFycmF5IiwiZmllbGROYW1lIiwiYXJyIiwidGl0bGVTdHlsZSIsIkdyaWRNb2RlIiwidXJscyIsImJveFNoYWRvdyIsInRyYW5zaXRpb24iLCJvbk1vdXNlRW50ZXIiLCJjdXJyZW50VGFyZ2V0IiwidHJhbnNmb3JtIiwib25Nb3VzZUxlYXZlIiwiQ2Fyb3VzZWxNb2RlIiwic2V0SW5kZXgiLCJidG5TdHlsZSIsImRpc2FibGVkIiwibWluV2lkdGgiLCJvcGFjaXR5IiwiRnJhZ21lbnQiLCJTaW5nbGVNb2RlIiwib3ZlcmZsb3ciLCJvYmplY3RGaXQiLCJTaG93SW1hZ2VCYXNlIiwibW9kZSIsImVtcHR5VGV4dCIsImlzU2luZ2xlIiwiQm9vbGVhbiIsIlNob3dJbWFnZXMiLCJfZXh0ZW5kcyIsIlNob3dNYXJrZXIiLCJyYXRpbmciLCJzZXRSYXRpbmciLCJzdGF0dXMiLCJzZXRTdGF0dXMiLCJsb2FkaW5nIiwic2V0TG9hZGluZyIsImVycm9yIiwic2V0RXJyb3IiLCJ0YXJnZXRJZCIsImhhbmRsZUNoZWNrUmF0aW5nIiwicmVzcG9uc2UiLCJmZXRjaCIsImVuY29kZVVSSUNvbXBvbmVudCIsImRhdGEiLCJqc29uIiwib2siLCJFcnJvciIsInRyYWNraW5nUmF0aW5nIiwiZXJyIiwibWVzc2FnZSIsInJlbmRlclN0YXJzIiwidW5kZWZpbmVkIiwic3RhcnMiLCJDT0xPUlMiLCJncmVlbiIsIm9yYW5nZSIsInB1cnBsZSIsImJsdWUiLCJWQVJJQU5UUyIsImlubGluZSIsImJsb2NrIiwid2hpdGVTcGFjZSIsIndvcmRCcmVhayIsIm92ZXJmbG93V3JhcCIsImZvcm1hdERhdGUiLCJkYXRlU3RyaW5nIiwiZGF0ZSIsIkRhdGUiLCJ0b0xvY2FsZVN0cmluZyIsInllYXIiLCJtb250aCIsImRheSIsImhvdXIiLCJtaW51dGUiLCJob3VyMTIiLCJTaG93RmllbGQiLCJ2YXJpYW50IiwiZm9ybWF0dGVyIiwidGhlbWVDb2xvciIsImNvbnRlbnRTdHlsZSIsImRpc3BsYXlWYWx1ZSIsIlNob3dUaXRsZSIsIlNob3dJbnRyb2R1Y3Rpb24iLCJTaG93VXBkYXRlZEF0IiwiRk9DVVNfU0hBRE9XUyIsIkVkaXRGaWVsZCIsImZpZWxkVHlwZSIsInBsYWNlaG9sZGVyIiwicm93cyIsInJlcXVpcmVkIiwiZm9jdXNTaGFkb3ciLCJoYW5kbGVGb2N1cyIsImJvcmRlckNvbG9yIiwiaGFuZGxlQmx1ciIsImJhc2VTdHlsZSIsIm91dGxpbmUiLCJmb250RmFtaWx5IiwiaW5wdXRJZCIsIklucHV0Q29tcG9uZW50IiwiZXh0cmFQcm9wcyIsInJlc2l6ZSIsIm9uRm9jdXMiLCJvbkJsdXIiLCJFZGl0VGl0bGUiLCJFZGl0SW50cm9kdWN0aW9uIiwiQWRtaW5KUyIsIlVzZXJDb21wb25lbnRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7O0VBQUE7O0VBR0E7RUFDQSxNQUFNQSxjQUFjLEdBQUlDLEtBQUssSUFBSztFQUNoQyxFQUFBLElBQUksQ0FBQ0EsS0FBSyxFQUFFLE9BQU8sRUFBRTtFQUNyQixFQUFBLElBQUlBLEtBQUssR0FBRyxJQUFJLEVBQUUsT0FBT0EsS0FBSyxHQUFHLElBQUk7RUFDckMsRUFBQSxJQUFJQSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPLENBQUNBLEtBQUssR0FBRyxJQUFJLEVBQUVDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxLQUFLO0VBQ2pFLEVBQUEsT0FBTyxDQUFDRCxLQUFLLElBQUksSUFBSSxHQUFHLElBQUksQ0FBQyxFQUFFQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsS0FBSztFQUNuRCxDQUFDO0VBRUQsTUFBTUMsV0FBVyxHQUFJQyxLQUFLLElBQUs7SUFDN0IsTUFBTTtNQUFFQyxRQUFRO01BQUVDLFFBQVE7RUFBRUMsSUFBQUE7RUFBTyxHQUFDLEdBQUdILEtBQUs7O0VBRTVDO0VBQ0E7SUFDQSxNQUFNLENBQUNJLE1BQU0sRUFBRUMsU0FBUyxDQUFDLEdBQUdDLGdCQUFRLENBQUMsRUFBRSxDQUFDO0lBQ3hDLE1BQU0sQ0FBQ0MsZ0JBQWdCLEVBQUVDLG1CQUFtQixDQUFDLEdBQUdGLGdCQUFRLENBQUMsRUFBRSxDQUFDO0lBQzVELE1BQU0sQ0FBQ0csV0FBVyxFQUFFQyxjQUFjLENBQUMsR0FBR0osZ0JBQVEsQ0FBQyxLQUFLLENBQUM7O0VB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
