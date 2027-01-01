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
    ["P131","Everyday Straight Fit Jeans","Fashion","Mid-rise straight fit denim designed for comfortable everyday wear",179900,"https://images.unsplash.com/photo-1542272604-787c3835535d?w=800"],
    ["P132","Printed Cotton Saree","Fashion","Lightweight printed saree for festive gatherings and everyday occasions",199900,"https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800"],
    ["P133","Men's Polo T-shirt","Fashion","Soft cotton polo with a classic collar and regular fit",89900,"https://images.unsplash.com/photo-1625910513413-5fc4b5f7b2a1?w=800"],
    ["P134","Everyday Crossbody Bag","Accessories","Hands-free crossbody bag with adjustable strap and zip closure",139900,"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800"],
    ["P135","Running Shoe Socks - 3 Pack","Footwear","Breathable cushioned socks for training and daily use",39900,"https://images.unsplash.com/photo-1586350977771-b3b0?auto=format&w=800"],
    ["P136","USB-C Fast Charger","Electronics","Compact USB-C wall charger for compatible phones and accessories",119900,"https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800"],
    ["P137","Wireless Mouse","Electronics","Ergonomic wireless mouse for work, study and everyday browsing",79900,"https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800"],
    ["P138","Laptop Sleeve 15-inch","Accessories","Padded sleeve to help protect a 15-inch laptop while commuting",99900,"https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"],
    ["P139","Cotton Bath Towel Set","Home","Absorbent cotton towel set for a comfortable daily routine",129900,"https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?w=800"],
    ["P140","Storage Basket Set","Home","Woven-look storage baskets for shelves, wardrobes and living spaces",89900,"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800"],
    ["P141","LED Desk Light","Home","Adjustable LED desk light for reading and focused work",149900,"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"],
    ["P142","Gentle Face Cleanser","Beauty","Everyday facial cleanser for a simple morning and evening routine",44900,"https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800"],
    ["P143","Hydrating Body Lotion","Beauty","Lightweight moisturizing body lotion for daily use",39900,"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800"],
    ["P144","Herbal Shampoo","Beauty","Daily-use shampoo with a fresh herbal-inspired fragrance",34900,"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800"],
    ["P145","Wholegrain Breakfast Oats","Grocery","Rolled oats for quick breakfasts, porridge and baking",24900,"https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=800"],
    ["P146","Filter Coffee Powder","Grocery","Roast-and-ground coffee blend for traditional filter coffee",32900,"https://images.unsplash.com/photo-155 coffee?auto=format&w=800"],
    ["P147","Basmati Rice 1 kg","Grocery","Aromatic long-grain rice for biryani and everyday meals",18900,"https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800"],
    ["P148","Resistance Bands Set","Fitness","Multi-level resistance bands for home workouts and mobility",69900,"https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800"],
    ["P149","Kids School Backpack","Kids","Lightweight school backpack with roomy everyday compartments",119900,"https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=800"],
    ["P150","Wooden Puzzle Set","Kids","Colorful wooden puzzle set for playful problem-solving",59900,"https://images.unsplash.com/photo-1599623560574-39d485900c95?w=800"],
    ["P151","Women's Cotton Tunic","Fashion","Easy-fit cotton tunic for relaxed everyday dressing",109900,"https://images.unsplash.com/photo-1585487000160-6ebe?auto=format&w=800"],
    ["P152","Men's Everyday Sneakers","Footwear","Casual lace-up sneakers for daily errands and commuting",169900,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"],
    ["P153","Compact Power Bank","Electronics","Portable charging companion for compatible mobile devices",139900,"https://images.unsplash.com/photo-1609592424834-8c7f3f8a?auto=format&w=800"],
    ["P154","Glass Food Storage Set","Home","Reusable food storage containers for kitchen organization",99900,"https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=800"],
    ["P155","Rose Water Face Mist","Beauty","Refreshing face mist for a simple skincare routine",29900,"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800"],
    ["P156","Peanut Butter","Grocery","Creamy peanut spread for toast, snacks and breakfast",25900,"https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=800"],
    ["P157","Foam Roller","Fitness","Recovery roller for stretching and post-workout routines",79900,"https://images.unsplash.com/photo-1599058917212-d750089bc07?auto=format&w=800"],
    ["P158","Kids Water Bottle","Kids","Reusable lightweight bottle for school and outings",39900,"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800"],
    ["P159","Travel Neck Pillow","Accessories","Soft travel pillow for added comfort on longer journeys",69900,"https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800"],
    ["P160","Ceramic Dinner Plate Set","Home","Simple ceramic dinnerware set for everyday dining",149900,"https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=800"],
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
