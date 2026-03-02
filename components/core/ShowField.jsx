// ShowField.jsx
// 通用展示字段组件
import React from 'react';

// 颜色主题
const COLORS = {
  green: '#4caf50',
  orange: '#ff9800',
  purple: '#9c27b0',
  blue: '#2196f3',
};

// 内容样式变体
const VARIANTS = {
  inline: {
    fontSize: '14px',
    color: '#555',
    padding: '8px 12px',
    backgroundColor: '#f5f5f5',
    borderRadius: '4px',
    display: 'inline-block',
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
    overflowWrap: 'break-word',
  },
};

// 日期格式化
export const formatDate = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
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
  emptyText = 'N/A',
}) => {
  const value = record?.params?.[fieldName];
  const themeColor = COLORS[color] || color;
  const contentStyle = VARIANTS[variant] || VARIANTS.inline;
  const displayValue = formatter ? formatter(value) : value;

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '12px',
        color: '#333',
        borderLeft: `4px solid ${themeColor}`,
        paddingLeft: '12px',
      }}>
        {title}
      </h3>
      <div style={contentStyle}>
        {displayValue || <span style={{ color: '#999' }}>{emptyText}</span>}
      </div>
    </div>
  );
};

// 预设组件
export const ShowTitle = (props) => (
  <ShowField {...props} fieldName="title" title="Title" color="green" variant="inline" />
);

export const ShowIntroduction = (props) => (
  <ShowField {...props} fieldName="introduction" title="Introduction" color="orange" variant="block" emptyText="No introduction available" />
);

export const ShowUpdatedAt = (props) => (
  <ShowField {...props} fieldName="updatedAt" title="Last Updated" color="blue" variant="inline" formatter={formatDate} />
);

export default ShowField;
