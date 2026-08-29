const { Pool } = require("pg");
const env = require("./env");

if (!env.databaseUrl) {
  console.warn(
    "⚠️  DATABASE_URL is not set. Copy .env.example to .env and fill in your Postgres connection string before starting the server."
  );
}

// A single shared pool — every service imports { query } from here rather
// than opening its own connections. Use query() for simple statements and
// getClient() when you need an explicit transaction (see walletService.js
// for the pattern: BEGIN, several statements, COMMIT/ROLLBACK).
const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.nodeEnv === "production" ? { rejectUnauthorized: false } : false,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client", err);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function getClient() {
  return pool.connect();
}

module.exports = { pool, query, getClient };
