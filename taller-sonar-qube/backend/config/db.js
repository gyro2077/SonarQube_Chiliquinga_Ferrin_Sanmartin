const { Pool } = require('pg');

/**
 * Database Configuration Module
 * Aplicando: DIP (Dependency Inversion Principle)
 * Las credenciales se obtienen de variables de entorno
 */
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'parking_db',
  password: process.env.DB_PASSWORD, // NUNCA hardcodear contraseñas
  port: Number.parseInt(process.env.DB_PORT, 10) || 5432,
});

/**
 * Repository Pattern - Abstracción de acceso a datos
 */
module.exports = {
  // Query parametrizada (segura contra SQL Injection)
  query: (text, params) => pool.query(text, params),

  // DEPRECATED: No usar rawQuery - vulnerable a SQL Injection
  // rawQuery: (text) => pool.query(text), 
};