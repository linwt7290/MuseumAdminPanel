import React, { useState, useEffect } from 'react'

const PRIMARY = '#C0392B'

const cardBase = {
  background: '#fff',
  borderRadius: '10px',
  padding: '32px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  border: '1px solid #eee',
  display: 'block',
  textDecoration: 'none',
  color: 'inherit',
  transition: 'box-shadow 0.2s, transform 0.2s',
}

const Card = ({ href, children }) => {
  const [hovered, setHovered] = useState(false)
  const style = {
    ...cardBase,
    cursor: href ? 'pointer' : 'default',
    boxShadow: hovered && href ? `0 6px 20px rgba(192,57,43,0.18)` : cardBase.boxShadow,
    transform: hovered && href ? 'translateY(-2px)' : 'none',
  }
  if (href) {
    return (
      <a href={href} style={style}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}>
        {children}
      </a>
    )
  }
  return <div style={style}>{children}</div>
}

const Label = ({ children }) => (
  <p style={{ fontSize: '13px', color: '#999', margin: '6px 0 0', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
    {children}
  </p>
)

const Title = ({ children }) => (
  <h2 style={{ fontSize: '17px', fontWeight: '600', color: PRIMARY, margin: '0 0 12px' }}>
    {children}
  </h2>
)

const Dashboard = () => {
  const [count, setCount] = useState(null)

  useEffect(() => {
    fetch('/admin/api/resources/Exhibit/actions/list?perPage=1')
      .then(res => res.json())
      .then(data => setCount(data?.meta?.total ?? '—'))
      .catch(() => setCount('—'))
  }, [])

  return (
    <div style={{ padding: '40px', maxWidth: '820px' }}>
      <h1 style={{ fontSize: '22px', fontWeight: '600', color: '#333', marginBottom: '32px' }}>
        Dashboard
      </h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Total Exhibits */}
        <Card>
          <Title>Total Exhibits</Title>
          <div style={{ fontSize: '52px', fontWeight: '700', color: '#333', lineHeight: 1 }}>
            {count === null ? '...' : count}
          </div>
          <Label>exhibits in the system</Label>
        </Card>

        {/* Create New */}
        <Card href="/admin/resources/Exhibit/actions/new">
          <Title>Create New</Title>
          <div style={{ fontSize: '52px', fontWeight: '700', color: '#ddd', lineHeight: 1 }}>+</div>
          <Label>add a new exhibit</Label>
        </Card>

        {/* Manage Exhibits */}
        <Card href="/admin/resources/Exhibit/actions/list">
          <Title>Manage Exhibits</Title>
          <div style={{ fontSize: '52px', fontWeight: '700', color: '#ddd', lineHeight: 1 }}>=</div>
          <Label>view and edit all exhibits</Label>
        </Card>

        {/* Logout */}
        <Card href="/admin/logout">
          <Title>Logout</Title>
          <div style={{ fontSize: '52px', fontWeight: '700', color: '#ddd', lineHeight: 1 }}>&larr;</div>
          <Label>sign out of the system</Label>
        </Card>

      </div>
    </div>
  )
}

export default Dashboard
