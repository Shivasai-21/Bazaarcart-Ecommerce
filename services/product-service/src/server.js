const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors({ origin: false }));
app.use(express.json({ limit: "32kb" }));
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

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
  const seed = [
    ["P101","Everyday Cotton Kurta","Fashion","Breathable cotton kurta for everyday comfort",129900,"https://images.unsplash.com/photo-1597983073493-88cd35cf93c0?w=800"],
    ["P102","Wireless Headphones","Electronics","Over-ear wireless headphones for music and calls",249900,"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"],
    ["P103","Stainless Steel Bottle","Home","Reusable insulated bottle for hot and cold drinks",69900,"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800"],
    ["P104","Classic Running Shoes","Footwear","Lightweight everyday running shoes",219900,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"],
    ["P105","Canvas Backpack","Accessories","Durable everyday backpack with laptop sleeve",159900,"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800"],
    ["P106","Ceramic Coffee Mug Set","Home","Set of two glazed ceramic coffee mugs",59900,"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800"],
    ["P107","Smart Fitness Watch","Electronics","Fitness tracking watch with activity and sleep metrics",329900,"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"],
    ["P108","Cotton Bedsheet Set","Home","Soft double-bed cotton bedsheet with pillow covers",189900,"https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800"],
    ["P109","Classic Sunglasses","Accessories","UV-protective everyday sunglasses",99900,"https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800"],
    ["P110","Men's Casual Shirt","Fashion","Regular-fit casual shirt for daily wear",119900,"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800"],
    ["P111","Women's Everyday Handbag","Accessories","Structured handbag with practical compartments",199900,"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800"],
    ["P112","Portable Bluetooth Speaker","Electronics","Compact wireless speaker for indoor and outdoor use",179900,"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800"],
    ["P113","Non-stick Cookware Set","Home","Multi-piece cookware set for everyday cooking",279900,"https://images.unsplash.com/photo-1584990347449-a8f2d8b7a9d7?w=800"],
    ["P114","Yoga Mat","Fitness","Non-slip exercise mat for yoga and stretching",89900,"https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800"],
    ["P115","Desk Organizer","Stationery","Compact organizer for a tidy workspace",49900,"https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=800"],
    ["P116","Vitamin C Face Serum","Beauty","Lightweight daily face serum for a fresh skincare routine",79900,"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800"],
    ["P117","Daily Sunscreen SPF 50","Beauty","Broad-spectrum daily sunscreen with a lightweight finish",54900,"https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=800"],
    ["P118","Roasted Almonds","Grocery","Crunchy roasted almonds for an easy everyday snack",39900,"https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800"],
    ["P119","Organic Green Tea","Grocery","Aromatic green tea bags for a calming cup",29900,"https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800"],
    ["P120","Adjustable Dumbbell","Fitness","Space-saving strength training dumbbell for home workouts",149900,"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800"],
    ["P121","Insulated Lunch Box","Home","Leak-resistant lunch box for work, school and travel",89900,"https://images.unsplash.com/photo-1547592180-85f173990554?w=800"],
    ["P122","Minimal Ceramic Planter","Home","Neutral ceramic planter for desks, shelves and windowsills",64900,"https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800"],
    ["P123","Kids Building Blocks","Kids","Colorful creative building blocks for imaginative play",99900,"https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800"],
    ["P124","Women's Everyday Sneakers","Footwear","Versatile cushioned sneakers for daily movement",189900,"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800"],
    ["P125","Leather Card Holder","Accessories","Slim card holder with multiple everyday slots",69900,"https://images.unsplash.com/photo-1627123424574-724758594e93?w=800"],
    ["P126","Linen Blend Co-ord Set","Fashion","Relaxed two-piece outfit for effortless everyday styling",229900,"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800"],
    ["P127","Mechanical Keyboard","Electronics","Compact mechanical keyboard for focused desk setups",279900,"https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800"],
    ["P128","Table Lamp","Home","Warm ambient table lamp for bedside and workspaces",129900,"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"],
    ["P129","Stainless Steel Cookware Kadai","Home","Everyday stainless steel kadai for Indian home cooking",109900,"https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800"],
    ["P130","Travel Toiletry Pouch","Accessories","Compact organizer pouch for travel essentials",59900,"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800"],
  ];
  for (const p of seed) {
    await pool.query(
      `INSERT INTO products(id,name,category,description,price_paise,image_url)
       VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO NOTHING`, p
    );
  }
}

app.get("/health", async (_req,res) => {
  try { await pool.query("SELECT 1"); res.json({status:"UP",service:"product-service"}); }
  catch { res.status(503).json({status:"DOWN"}); }
});

app.get("/api/v1/products", async (req,res,next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0,100) : null;
    const category = typeof req.query.category === "string" ? req.query.category.trim().slice(0,50) : null;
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

app.use((err,_req,res,_next) => { console.error("product request failed",err.message); res.status(500).json({error:"Internal server error"}); });
initialize().then(()=>app.listen(process.env.PORT || 8082,"0.0.0.0",()=>console.log("product-service listening"))).catch(e=>{console.error("product service startup failed",e);process.exit(1);});
