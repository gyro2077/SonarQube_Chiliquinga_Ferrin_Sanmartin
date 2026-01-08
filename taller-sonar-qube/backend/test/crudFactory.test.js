/**
 * Integration tests for CRUD Factory
 * Tests the actual router functions with mocked db
 */

const request = require('supertest');
const express = require('express');

// Mock db before requiring crudFactory
jest.mock('../config/db', () => ({
    query: jest.fn()
}));

const db = require('../config/db');
const { createCrudRouter } = require('../config/crudFactory');

describe('CRUD Factory Router', () => {
    let app;
    let router;

    beforeEach(() => {
        jest.clearAllMocks();

        // Create a test router
        router = createCrudRouter({
            tableName: 'test_table',
            idField: 'id',
            searchField: 'name',
            validateCreate: (body) => {
                if (!body.name) {
                    return { valid: false, message: 'Name required' };
                }
                return {
                    valid: true,
                    query: 'INSERT INTO test_table (name) VALUES ($1)',
                    params: [body.name]
                };
            },
            validateUpdate: (body, id) => {
                return {
                    valid: true,
                    query: 'UPDATE test_table SET name = $1 WHERE id = $2',
                    params: [body.name, id]
                };
            }
        });

        app = express();
        app.use(express.json());
        app.use('/test', router);
    });

    describe('GET /', () => {
        test('should return all items', async () => {
            db.query.mockResolvedValue({ rows: [{ id: 1, name: 'Item 1' }] });

            const res = await request(app).get('/test');

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
            expect(db.query).toHaveBeenCalled();
        });

        test('should handle search parameter', async () => {
            db.query.mockResolvedValue({ rows: [] });

            await request(app).get('/test?search=test');

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining('ILIKE'),
                ['%test%']
            );
        });

        test('should handle database error', async () => {
            db.query.mockRejectedValue(new Error('DB Error'));

            const res = await request(app).get('/test');

            expect(res.status).toBe(500);
            expect(res.body.success).toBe(false);
        });
    });

    describe('GET /:id', () => {
        test('should return item by id', async () => {
            db.query.mockResolvedValue({ rows: [{ id: 1, name: 'Item 1' }] });

            const res = await request(app).get('/test/1');

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(1);
        });

        test('should return 400 for invalid id', async () => {
            const res = await request(app).get('/test/abc');

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Invalid ID');
        });

        test('should return 404 for not found', async () => {
            db.query.mockResolvedValue({ rows: [] });

            const res = await request(app).get('/test/999');

            expect(res.status).toBe(404);
        });

        test('should handle database error', async () => {
            db.query.mockRejectedValue(new Error('DB Error'));

            const res = await request(app).get('/test/1');

            expect(res.status).toBe(500);
        });
    });

    describe('POST /', () => {
        test('should create item', async () => {
            db.query.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .post('/test')
                .send({ name: 'New Item' });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
        });

        test('should return 400 for invalid data', async () => {
            const res = await request(app)
                .post('/test')
                .send({});

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Name required');
        });

        test('should handle database error', async () => {
            db.query.mockRejectedValue(new Error('DB Error'));

            const res = await request(app)
                .post('/test')
                .send({ name: 'Test' });

            expect(res.status).toBe(500);
        });
    });

    describe('PUT /:id', () => {
        test('should update item', async () => {
            db.query.mockResolvedValue({ rowCount: 1 });

            const res = await request(app)
                .put('/test/1')
                .send({ name: 'Updated' });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        test('should return 400 for invalid id', async () => {
            const res = await request(app)
                .put('/test/abc')
                .send({ name: 'Test' });

            expect(res.status).toBe(400);
        });

        test('should return 404 for not found', async () => {
            db.query.mockResolvedValue({ rowCount: 0 });

            const res = await request(app)
                .put('/test/999')
                .send({ name: 'Test' });

            expect(res.status).toBe(404);
        });

        test('should handle database error', async () => {
            db.query.mockRejectedValue(new Error('DB Error'));

            const res = await request(app)
                .put('/test/1')
                .send({ name: 'Test' });

            expect(res.status).toBe(500);
        });
    });

    describe('DELETE /:id', () => {
        test('should delete item', async () => {
            db.query.mockResolvedValue({ rowCount: 1 });

            const res = await request(app).delete('/test/1');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        test('should return 400 for invalid id', async () => {
            const res = await request(app).delete('/test/abc');

            expect(res.status).toBe(400);
        });

        test('should return 404 for not found', async () => {
            db.query.mockResolvedValue({ rowCount: 0 });

            const res = await request(app).delete('/test/999');

            expect(res.status).toBe(404);
        });

        test('should handle database error', async () => {
            db.query.mockRejectedValue(new Error('DB Error'));

            const res = await request(app).delete('/test/1');

            expect(res.status).toBe(500);
        });
    });
});
