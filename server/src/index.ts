import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import { pool } from './db';
import { requireAuth, AuthRequest } from "./middleware/auth";
import authRouter from "./routes/auth";
import applicationsRouter from "./routes/applications";
//dotenv.config({ override: true });

const app = express();

app.use(cors());
app.use(express.json());

app.get("/debug-tables", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT table_schema, table_name
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name
      LIMIT 50
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to query tables" });
  }
});

app.get("/me", requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

app.get('/', (req, res) => {
  res.send("API is Running");
});

app.use("/api/auth", authRouter);
app.use("/api/applications", applicationsRouter);

app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Database connection failed" });
    }    
});

const PORT = Number(process.env.PORT) || 5001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});