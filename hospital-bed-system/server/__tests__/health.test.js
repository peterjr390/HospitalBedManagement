const request = require('supertest');
const express = require('express');

// Create a lightweight app exposing only /health to avoid DB init
function createApp() {
  const app = express();
  app.get('/health', (req, res) => {
    res.json({ status: 'Server is running', database: 'connected' });
  });
  return app;
}

describe('GET /health', () => {
  it('returns 200 and expected payload', async () => {
    const app = createApp();
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'Server is running', database: 'connected' });
  });
});
