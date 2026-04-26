import express from 'express'
import request from 'supertest'
import { vi, describe, it, expect, beforeEach } from 'vitest'

// Mock modules before importing anything that depends on them
vi.mock('../server/models/exhibitsModels.mjs', () => ({
  default: { findOne: vi.fn() },
}))

vi.mock('../server/config/vuforia.mjs', () => ({
  getVuforiaAPI: vi.fn(),
}))

import Exhibit from '../server/models/exhibitsModels.mjs'
import { getVuforiaAPI } from '../server/config/vuforia.mjs'
import exhibitsRoutes from '../server/routes/routes.mjs'

function createApp() {
  const app = express()
  app.use(express.json())
  app.use('/', exhibitsRoutes)
  return app
}

// ─── GET /get ────────────────────────────────────────────────────────────────

describe('GET /get', () => {
  let app

  beforeEach(() => {
    app = createApp()
    vi.clearAllMocks()
  })

  it('returns exhibit data when targetId exists', async () => {
    const mockExhibit = {
      targetId: 'target_001',
      title: 'Ancient Pottery',
      introduction: 'A collection of ancient pottery.',
      images: ['https://res.cloudinary.com/example/image1.jpg'],
    }
    Exhibit.findOne.mockResolvedValue(mockExhibit)

    const res = await request(app).get('/get?targetId=target_001')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(mockExhibit)
  })

  it('returns empty object when targetId does not exist', async () => {
    Exhibit.findOne.mockResolvedValue(null)

    const res = await request(app).get('/get?targetId=nonexistent')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({})
  })
})

// ─── GET /check ──────────────────────────────────────────────────────────────

describe('GET /check', () => {
  let app

  beforeEach(() => {
    app = createApp()
    vi.clearAllMocks()
  })

  it('returns updatedAt timestamp when targetId exists', async () => {
    Exhibit.findOne.mockResolvedValue({ updatedAt: '2024-06-01T10:00:00.000Z' })

    const res = await request(app).get('/check?targetId=target_001')

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('updatedAt', '2024-06-01T10:00:00.000Z')
  })

  it('returns 404 with empty updatedAt when targetId does not exist', async () => {
    Exhibit.findOne.mockResolvedValue(null)

    const res = await request(app).get('/check?targetId=nonexistent')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ updatedAt: '' })
  })
})

// ─── GET /marker-rating ──────────────────────────────────────────────────────

describe('GET /marker-rating', () => {
  let app

  beforeEach(() => {
    app = createApp()
    vi.clearAllMocks()
  })

  it('returns 400 when targetId is missing', async () => {
    const res = await request(app).get('/marker-rating')

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'targetId is required' })
  })

  it('returns tracking data when Vuforia finds the target', async () => {
    getVuforiaAPI.mockReturnValue({
      getTarget: vi.fn().mockResolvedValue({
        status: 'success',
        target_record: { tracking_rating: 5, name: 'pottery-marker' },
      }),
    })

    const res = await request(app).get('/marker-rating?targetId=target_001')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      status: 'success',
      trackingRating: 5,
      name: 'pottery-marker',
    })
  })

  it('returns null trackingRating when target_record is missing', async () => {
    getVuforiaAPI.mockReturnValue({
      getTarget: vi.fn().mockResolvedValue({
        status: 'processing',
        target_record: null,
      }),
    })

    const res = await request(app).get('/marker-rating?targetId=target_001')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      status: 'processing',
      trackingRating: null,
      name: null,
    })
  })

  it('returns 404 when Vuforia cannot find the target', async () => {
    getVuforiaAPI.mockReturnValue({
      getTarget: vi.fn().mockRejectedValue({ statusCode: 404 }),
    })

    const res = await request(app).get('/marker-rating?targetId=unknown')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Target not found' })
  })

  it('returns 500 on unexpected Vuforia error', async () => {
    getVuforiaAPI.mockReturnValue({
      getTarget: vi.fn().mockRejectedValue({ message: 'Connection timeout' }),
    })

    const res = await request(app).get('/marker-rating?targetId=target_001')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      error: 'Failed to get marker rating',
      message: 'Connection timeout',
    })
  })
})
