import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connectionString = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Database connection string not found. Please set DATABASE_URL in environment variables.");
}

// Create postgres client with schema configuration
const client = postgres(connectionString, {
  prepare: false,
  onnotice: () => {}, // Silence notices
  transform: {
    ...postgres.camel,
    undefined: null
  }
});

// Set schema search path to 'ItsMyLife' on initialization
(async () => {
  try {
    await client`SET search_path TO "ItsMyLife", public`;
  } catch (error) {
    console.warn("Could not set schema path, continuing with default:", error);
  }
})();

export const db = drizzle(client);
