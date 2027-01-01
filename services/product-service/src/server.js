const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initialize() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
      image_url TEXT,
      active BOOLEAN NOT NULL DEFAULT TRUE
    )
  `);
  const count = await pool.query("SELECT COUNT(*)::int AS count FROM products");
  if (count.rows[0].count === 0) {
    await pool.query(
      `INSERT INTO products(id,name,category,description,price_paise,image_url)
       VALUES
       ('P101','Everyday Cotton Kurta','Fashion','Comfortable cotton kurta for daily wear',129900,'https://images.unsplash.com/photo-1597983073493-88cd35cf93c0?w=800'),
       ('P102','Wireless Headphones','Electronics','Over-ear wireless headphones',249900,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'),
       ('P103','Stainless Steel Bottle','Home','Reusable insulated water bottle',69900,'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800')
       ON CONFLICT DO NOTHING`
    );
  }
}
app.get("/health", async (_req,res) => {
  try { await pool.query("SELECT 1"); res.json({status:"UP",service:"product-service"}); }
  catch { res.status(503).json({status:"DOWN"}); }
});
app.get("/api/v1/products", async (req,res,next) => {
  try {
    const { q, category } = req.query;
    const result = await pool.query(
      `SELECT id,name,category,description,price_paise,image_url
       FROM products WHERE active=true
       AND ($1::text IS NULL OR name ILIKE '%' || $1 || '%' OR description ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR category=$2)
       ORDER BY name`,
      [q || null, category || null]
    );
    res.json({items:result.rows.map(p=>({...p,price:p.price_paise/100})),count:result.rowCount});
  } catch(e) { next(e); }
});
app.get("/api/v1/products/:id", async (req,res,next) => {
  try {
    const r=await pool.query("SELECT id,name,category,description,price_paise,image_url FROM products WHERE id=$1 AND active=true",[req.params.id]);
    if (!r.rowCount) return res.status(404).json({error:"Product not found"});
    const p=r.rows[0]; res.json({...p,price:p.price_paise/100});
  } catch(e) { next(e); }
});
app.use((err,_req,res,_next) => { console.error(err); res.status(500).json({error:"Internal server error"}); });
initialize().then(()=>app.listen(process.env.PORT || 8082,()=>console.log("product-service listening"))).catch(e=>{console.error(e);process.exit(1);});
