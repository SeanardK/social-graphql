import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApp, type TestApp } from './test/harness.js';

describe('api scaffold', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('reports health over http with a request id', async () => {
    const response = await request(app.express).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Service is healthy.', data: { status: 'ok' } });
    expect(response.headers['x-request-id']).toBeTruthy();
  });

  it('reports health over graphql', async () => {
    const response = await app.graphql('{ health { status } }');
    expect(response.body.data).toEqual({ health: { status: 'ok' } });
  });

  it('hides parser internals behind a bad request code', async () => {
    const response = await app.graphql('{ nope }');
    expect(response.status).toBe(400);
    expect(response.body.errors[0].extensions).toEqual({ code: 'ERR_BAD_REQUEST' });
  });

  it('rejects an oversized body', async () => {
    const response = await app.graphql('{ health { status } }', { filler: 'x'.repeat(30000) });
    expect(response.status).toBe(413);
    expect(response.body.code).toBe('ERR_BAD_REQUEST');
  });
});
