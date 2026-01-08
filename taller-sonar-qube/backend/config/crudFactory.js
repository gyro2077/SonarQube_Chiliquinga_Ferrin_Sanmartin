const express = require('express');

/**
 * Base CRUD Controller Factory - Patrón Factory + DRY
 * Aplicando: SRP, DIP, Factory Pattern
 * Reduce duplicación de código entre routes
 */
function createCrudRouter(config) {
    const { tableName, idField = 'id', validateCreate, validateUpdate, searchField } = config;
    const router = express.Router();
    const db = require('./db');

    // GET all - Query parametrizada
    router.get('/', async (req, res) => {
        try {
            const search = req.query.search || '';
            const result = await db.query(
                `SELECT * FROM ${tableName} WHERE ${searchField} ILIKE $1`,
                [`%${search}%`]
            );
            res.json(result.rows);
        } catch (err) {
            console.error(`Error fetching ${tableName}:`, err.message);
            res.status(500).json({ success: false, message: `Error fetching ${tableName}` });
        }
    });

    // GET one by ID - Query parametrizada
    router.get('/:id', async (req, res) => {
        try {
            const id = Number.parseInt(req.params.id, 10);
            if (Number.isNaN(id)) {
                return res.status(400).json({ success: false, message: 'Invalid ID' });
            }
            const result = await db.query(`SELECT * FROM ${tableName} WHERE ${idField} = $1`, [id]);
            if (result.rows.length === 0) {
                return res.status(404).json({ success: false, message: `${tableName} not found` });
            }
            res.json(result.rows[0]);
        } catch (err) {
            console.error(`Error fetching ${tableName}:`, err.message);
            res.status(500).json({ success: false, message: `Error fetching ${tableName}` });
        }
    });

    // POST create - Con validación
    router.post('/', async (req, res) => {
        const validation = validateCreate(req.body);
        if (!validation.valid) {
            return res.status(400).json({ success: false, message: validation.message });
        }

        try {
            await db.query(validation.query, validation.params);
            res.status(201).json({ success: true, message: `${tableName} created` });
        } catch (err) {
            console.error(`Error creating ${tableName}:`, err.message);
            res.status(500).json({ success: false, message: `Error creating ${tableName}` });
        }
    });

    // PUT update - Con validación
    router.put('/:id', async (req, res) => {
        const id = Number.parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid ID' });
        }

        const validation = validateUpdate(req.body, id);
        if (!validation.valid) {
            return res.status(400).json({ success: false, message: validation.message });
        }

        try {
            const result = await db.query(validation.query, validation.params);
            if (result.rowCount === 0) {
                return res.status(404).json({ success: false, message: `${tableName} not found` });
            }
            res.json({ success: true, message: `${tableName} updated` });
        } catch (err) {
            console.error(`Error updating ${tableName}:`, err.message);
            res.status(500).json({ success: false, message: `Error updating ${tableName}` });
        }
    });

    // DELETE - Query parametrizada
    router.delete('/:id', async (req, res) => {
        const id = Number.parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid ID' });
        }

        try {
            const result = await db.query(`DELETE FROM ${tableName} WHERE ${idField} = $1`, [id]);
            if (result.rowCount === 0) {
                return res.status(404).json({ success: false, message: `${tableName} not found` });
            }
            res.json({ success: true, message: `${tableName} deleted` });
        } catch (err) {
            console.error(`Error deleting ${tableName}:`, err.message);
            res.status(500).json({ success: false, message: `Error deleting ${tableName}` });
        }
    });

    return router;
}

module.exports = { createCrudRouter };
