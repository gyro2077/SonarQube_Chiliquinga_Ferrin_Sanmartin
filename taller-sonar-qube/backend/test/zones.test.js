/**
 * Integration tests for Zones Router
 */

const request = require('supertest');
const express = require('express');

// Mock must be before require
const mockQuery = jest.fn();
jest.mock('../config/db', () => ({
    query: mockQuery
}));

describe('Zones Router Integration', () => {
    let app;

    beforeEach(() => {
        mockQuery.mockClear();

        // Clear the module cache for routes that use db
        jest.resetModules();

        // Re-mock after reset
        jest.doMock('../config/db', () => ({
            query: mockQuery
        }));

        const zonesRouter = require('../routes/zones');

        app = express();
        app.use(express.json());
        app.use('/zones', zonesRouter);
    });

    describe('Validation Functions', () => {
        test('should validate name is required for POST', async () => {
            const res = await request(app)
                .post('/zones')
                .send({ name: '', description: 'test' });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Name is required');
        });

        test('should accept valid zone data for POST', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/zones')
                .send({ name: 'Zone A', description: 'Description' });

            expect(res.status).toBe(201);
        });

        test('should validate name type for PUT', async () => {
            const res = await request(app)
                .put('/zones/1')
                .send({ name: null });

            expect(res.status).toBe(400);
        });

        test('should handle empty description', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/zones')
                .send({ name: 'Zone B' });

            expect(res.status).toBe(201);
        });
    });

    describe('CRUD Operations', () => {
        test('GET / should return zones', async () => {
            mockQuery.mockResolvedValue({ rows: [{ id: 1, name: 'Zone' }] });

            const res = await request(app).get('/zones');
            expect(res.status).toBe(200);
        });

        test('GET /:id should return zone', async () => {
            mockQuery.mockResolvedValue({ rows: [{ id: 1, name: 'Zone' }] });

            const res = await request(app).get('/zones/1');
            expect(res.status).toBe(200);
        });

        test('PUT should update zone', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .put('/zones/1')
                .send({ name: 'Updated Zone' });

            expect(res.status).toBe(200);
        });

        test('DELETE should delete zone', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app).delete('/zones/1');
            expect(res.status).toBe(200);
        });
    });
});
