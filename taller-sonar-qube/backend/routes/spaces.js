const { createCrudRouter } = require('../config/crudFactory');

/**
 * Spaces Router - Usando Factory Pattern
 * Aplicando: DRY, Factory Pattern, SRP
 */

const VALID_STATUSES = new Set(['available', 'occupied', 'reserved']);

// Validación para crear espacio
function validateCreate(body) {
  const { zone_id, number, status } = body;

  if (!zone_id || Number.isNaN(Number.parseInt(zone_id, 10))) {
    return { valid: false, message: 'Valid zone_id is required' };
  }
  if (!number || typeof number !== 'string') {
    return { valid: false, message: 'Number is required' };
  }

  const safeStatus = VALID_STATUSES.has(status) ? status : 'available';

  return {
    valid: true,
    query: 'INSERT INTO spaces (zone_id, number, status) VALUES ($1, $2, $3)',
    params: [Number.parseInt(zone_id, 10), number.trim(), safeStatus]
  };
}

// Validación para actualizar espacio
function validateUpdate(body, id) {
  const { zone_id, number, status } = body;
  const safeStatus = VALID_STATUSES.has(status) ? status : 'available';

  return {
    valid: true,
    query: 'UPDATE spaces SET zone_id = $1, number = $2, status = $3 WHERE id = $4',
    params: [Number.parseInt(zone_id, 10), number?.trim(), safeStatus, id]
  };
}

module.exports = createCrudRouter({
  tableName: 'spaces',
  idField: 'id',
  searchField: 'number',
  validateCreate,
  validateUpdate
});