const { createCrudRouter } = require('../config/crudFactory');

/**
 * Zones Router - Usando Factory Pattern
 * Aplicando: DRY, Factory Pattern, SRP
 */

// Validación para crear zona
function validateCreate(body) {
  const { name, description } = body;
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { valid: false, message: 'Name is required' };
  }
  return {
    valid: true,
    query: 'INSERT INTO zones (name, description) VALUES ($1, $2)',
    params: [name.trim(), description?.trim() || '']
  };
}

// Validación para actualizar zona
function validateUpdate(body, id) {
  const { name, description } = body;
  if (!name || typeof name !== 'string') {
    return { valid: false, message: 'Name is required' };
  }
  return {
    valid: true,
    query: 'UPDATE zones SET name = $1, description = $2 WHERE id = $3',
    params: [name.trim(), description?.trim() || '', id]
  };
}

module.exports = createCrudRouter({
  tableName: 'zones',
  idField: 'id',
  searchField: 'name',
  validateCreate,
  validateUpdate
});