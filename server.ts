import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";
import { sql } from "@vercel/postgres";

dotenv.config();

async function initDB() {
  if (!process.env.POSTGRES_URL) {
    console.warn("POSTGRES_URL not found. Database features will be disabled.");
    return;
  }
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS filaments (
        id SERIAL PRIMARY KEY,
        sku TEXT,
        material TEXT NOT NULL,
        vendor TEXT NOT NULL,
        color TEXT NOT NULL,
        hex_code TEXT,
        weight_g INTEGER NOT NULL,
        tare_weight_g INTEGER NOT NULL,
        price_per_kg DECIMAL(10,2),
        diameter DECIMAL(5,2),
        shelf TEXT,
        min_stock INTEGER DEFAULT 100,
        nozzle_temp INTEGER,
        bed_temp INTEGER,
        purchase_url TEXT,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS logs (
        id SERIAL PRIMARY KEY,
        filament_id INTEGER REFERENCES filaments(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        amount INTEGER NOT NULL,
        notes TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log("Database initialized");
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize DB
  await initDB();

  // Middleware to check for DB connection
  app.use((req, res, next) => {
    if (req.path.startsWith("/api") && !process.env.POSTGRES_URL) {
      return res.status(503).json({ error: "Database not configured. Please set POSTGRES_URL in environment variables." });
    }
    next();
  });

  // --- API Routes ---

  app.get("/api/filaments", async (req, res) => {
    try {
      const { rows } = await sql`SELECT * FROM filaments ORDER BY created_at DESC`;
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch filaments" });
    }
  });

  app.post("/api/filaments", async (req, res) => {
    try {
      const { sku, material, vendor, color, hex_code, weight_g, tare_weight_g, price_per_kg, diameter, shelf, min_stock, nozzle_temp, bed_temp, purchase_url, status } = req.body;
      
      const { rows } = await sql`
        INSERT INTO filaments (sku, material, vendor, color, hex_code, weight_g, tare_weight_g, price_per_kg, diameter, shelf, min_stock, nozzle_temp, bed_temp, purchase_url, status)
        VALUES (${sku}, ${material}, ${vendor}, ${color}, ${hex_code}, ${weight_g}, ${tare_weight_g}, ${price_per_kg}, ${diameter}, ${shelf}, ${min_stock}, ${nozzle_temp}, ${bed_temp}, ${purchase_url}, ${status})
        RETURNING *
      `;
      
      const newFilament = rows[0];
      
      // Log initial stock
      await sql`
        INSERT INTO logs (filament_id, type, amount, notes)
        VALUES (${newFilament.id}, 'set', ${weight_g}, 'Initial stock')
      `;

      res.json(newFilament);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to create filament" });
    }
  });

  app.put("/api/filaments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { sku, material, vendor, color, hex_code, weight_g, tare_weight_g, price_per_kg, diameter, shelf, min_stock, nozzle_temp, bed_temp, purchase_url, status } = req.body;
      
      await sql`
        UPDATE filaments 
        SET sku = ${sku}, material = ${material}, vendor = ${vendor}, color = ${color}, hex_code = ${hex_code}, weight_g = ${weight_g}, tare_weight_g = ${tare_weight_g}, price_per_kg = ${price_per_kg}, diameter = ${diameter}, shelf = ${shelf}, min_stock = ${min_stock}, nozzle_temp = ${nozzle_temp}, bed_temp = ${bed_temp}, purchase_url = ${purchase_url}, status = ${status}
        WHERE id = ${id}
      `;
      
      await sql`
        INSERT INTO logs (filament_id, type, amount, notes)
        VALUES (${id}, 'set', ${weight_g}, 'Information updated')
      `;
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update filament" });
    }
  });

  app.patch("/api/filaments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { weight_g, type, amount, notes } = req.body;
      
      await sql`
        UPDATE filaments 
        SET weight_g = ${weight_g}
        WHERE id = ${id}
      `;
      
      await sql`
        INSERT INTO logs (filament_id, type, amount, notes)
        VALUES (${id}, ${type}, ${amount}, ${notes})
      `;
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to patch filament" });
    }
  });

  app.delete("/api/filaments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await sql`DELETE FROM filaments WHERE id = ${id}`;
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete filament" });
    }
  });

  app.get("/api/logs", async (req, res) => {
    try {
      const { rows } = await sql`
        SELECT l.*, f.material, f.vendor, f.color, f.hex_code 
        FROM logs l
        JOIN filaments f ON l.filament_id = f.id
        ORDER BY l.timestamp DESC
      `;
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
