/**
 * Integration tests for Spaces Router
 */

const request = require('supertest');
const express = require('express');

const mockQuery = jest.fn();
jest.mock('../config/db', () => ({
    query: mockQuery
}));

describe('Spaces Router Integration', () => {
    let app;

    beforeEach(() => {
        mockQuery.mockClear();
        jest.resetModules();

        jest.doMock('../config/db', () => ({
            query: mockQuery
        }));

        const spacesRouter = require('../routes/spaces');

        app = express();
        app.use(express.json());
        app.use('/spaces', spacesRouter);
    });

    describe('Validation Functions', () => {
        test('should validate zone_id is required', async () => {
            const res = await request(app)
                .post('/spaces')
                .send({ number: 'A-1', status: 'available' });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Valid zone_id is required');
        });

        test('should validate zone_id is a number', async () => {
            const res = await request(app)
                .post('/spaces')
                .send({ zone_id: 'abc', number: 'A-1' });

            expect(res.status).toBe(400);
        });

        test('should validate number is required', async () => {
            const res = await request(app)
                .post('/spaces')
                .send({ zone_id: 1 });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Number is required');
        });

        test('should accept valid space data', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/spaces')
                .send({ zone_id: 1, number: 'A-1', status: 'available' });

            expect(res.status).toBe(201);
        });

        test('should default invalid status to available', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/spaces')
                .send({ zone_id: 1, number: 'A-1', status: 'invalid_status' });

            expect(res.status).toBe(201);
        });

        test('should accept valid status: occupied', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/spaces')
                .send({ zone_id: 1, number: 'A-1', status: 'occupied' });

            expect(res.status).toBe(201);
        });

        test('should accept valid status: reserved', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/spaces')
                .send({ zone_id: 1, number: 'A-1', status: 'reserved' });

            expect(res.status).toBe(201);
        });
    });

    describe('CRUD Operations', () => {
        test('GET / should return spaces', async () => {
            mockQuery.mockResolvedValue({ rows: [{ id: 1, number: 'A-1' }] });

            const res = await request(app).get('/spaces');
            expect(res.status).toBe(200);
        });

        test('GET /:id should return space', async () => {
            mockQuery.mockResolvedValue({ rows: [{ id: 1, number: 'A-1' }] });

            const res = await request(app).get('/spaces/1');
            expect(res.status).toBe(200);
        });

        test('PUT should update space', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .put('/spaces/1')
                .send({ zone_id: 1, number: 'B-1', status: 'occupied' });

            expect(res.status).toBe(200);
        });

        test('DELETE should delete space', async () => {
            mockQuery.mockResolvedValue({ rowCount: 1 });

            const res = await request(app).delete('/spaces/1');
            expect(res.status).toBe(200);
        });
    });
});
