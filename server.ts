import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("pos.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('admin', 'cashier')),
    full_name TEXT
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    name_ar TEXT
  );

  CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    name_ar TEXT,
    unit TEXT,
    stock_quantity REAL DEFAULT 0,
    low_stock_threshold REAL DEFAULT 10
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    name_ar TEXT,
    category_id INTEGER,
    cost_price REAL,
    selling_price REAL,
    image_url TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS product_ingredients (
    product_id INTEGER,
    ingredient_id INTEGER,
    quantity REAL,
    PRIMARY KEY (product_id, ingredient_id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total_amount REAL,
    discount REAL DEFAULT 0,
    payment_method TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price_at_sale REAL,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS inventory_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ingredient_id INTEGER,
    quantity_change REAL,
    type TEXT, -- 'sale', 'manual_add', 'manual_remove', 'adjustment'
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
  );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT count(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)").run("admin", "admin123", "admin", "System Admin");
  db.prepare("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)").run("cashier", "cashier123", "cashier", "Main Cashier");
  
  const cats = [
    ['Hot Drinks', 'مشروبات ساخنة'],
    ['Cold Drinks', 'مشروبات باردة'],
    ['Desserts', 'حلويات'],
    ['Snacks', 'سناكس']
  ];
  const insertCat = db.prepare("INSERT INTO categories (name, name_ar) VALUES (?, ?)");
  cats.forEach(c => insertCat.run(c[0], c[1]));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth API
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Menu API
  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  app.get("/api/products", (req, res) => {
    const products = db.prepare(`
      SELECT p.*, c.name as category_name, c.name_ar as category_name_ar 
      FROM products p 
      JOIN categories c ON p.category_id = c.id
    `).all() as any[];

    // Fetch ingredients for each product
    for (const product of products) {
      product.ingredients = db.prepare(`
        SELECT pi.*, i.name, i.name_ar, i.unit
        FROM product_ingredients pi
        JOIN ingredients i ON pi.ingredient_id = i.id
        WHERE pi.product_id = ?
      `).all(product.id);
    }
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { name, name_ar, category_id, cost_price, selling_price, ingredients } = req.body;
    try {
      db.transaction(() => {
        const info = db.prepare("INSERT INTO products (name, name_ar, category_id, cost_price, selling_price) VALUES (?, ?, ?, ?, ?)").run(name, name_ar, category_id, cost_price, selling_price);
        const productId = info.lastInsertRowid;
        
        if (ingredients && Array.isArray(ingredients)) {
          const insertIng = db.prepare("INSERT INTO product_ingredients (product_id, ingredient_id, quantity) VALUES (?, ?, ?)");
          ingredients.forEach((ing: any) => insertIng.run(productId, ing.ingredient_id, ing.quantity));
        }
      })();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/products/:id", (req, res) => {
    const { id } = req.params;
    const { name, name_ar, category_id, cost_price, selling_price, ingredients } = req.body;
    try {
      db.transaction(() => {
        db.prepare("UPDATE products SET name = ?, name_ar = ?, category_id = ?, cost_price = ?, selling_price = ? WHERE id = ?")
          .run(name, name_ar, category_id, cost_price, selling_price, id);
        
        // Refresh ingredients
        db.prepare("DELETE FROM product_ingredients WHERE product_id = ?").run(id);
        if (ingredients && Array.isArray(ingredients)) {
          const insertIng = db.prepare("INSERT INTO product_ingredients (product_id, ingredient_id, quantity) VALUES (?, ?, ?)");
          ingredients.forEach((ing: any) => insertIng.run(id, ing.ingredient_id, ing.quantity));
        }
      })();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/products/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.transaction(() => {
        db.prepare("DELETE FROM product_ingredients WHERE product_id = ?").run(id);
        db.prepare("DELETE FROM products WHERE id = ?").run(id);
      })();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Inventory API
  app.get("/api/ingredients", (req, res) => {
    const ingredients = db.prepare("SELECT * FROM ingredients").all();
    res.json(ingredients);
  });

  app.post("/api/ingredients", (req, res) => {
    const { name, name_ar, unit, stock_quantity, low_stock_threshold } = req.body;
    const info = db.prepare("INSERT INTO ingredients (name, name_ar, unit, stock_quantity, low_stock_threshold) VALUES (?, ?, ?, ?, ?)").run(name, name_ar, unit, stock_quantity, low_stock_threshold);
    res.json({ id: info.lastInsertRowid });
  });

  app.patch("/api/ingredients/:id/stock", (req, res) => {
    const { id } = req.params;
    const { quantity_change, type } = req.body;
    db.transaction(() => {
      db.prepare("UPDATE ingredients SET stock_quantity = stock_quantity + ? WHERE id = ?").run(quantity_change, id);
      db.prepare("INSERT INTO inventory_movements (ingredient_id, quantity_change, type) VALUES (?, ?, ?)").run(id, quantity_change, type);
    })();
    res.json({ success: true });
  });

  // Sales API
  app.post("/api/sales", (req, res) => {
    const { user_id, items, total_amount, discount, payment_method } = req.body;
    
    try {
      db.transaction(() => {
        const saleInfo = db.prepare("INSERT INTO sales (user_id, total_amount, discount, payment_method) VALUES (?, ?, ?, ?)").run(user_id, total_amount, discount, payment_method);
        const saleId = saleInfo.lastInsertRowid;

        const insertItem = db.prepare("INSERT INTO sale_items (sale_id, product_id, quantity, price_at_sale) VALUES (?, ?, ?, ?)");
        
        for (const item of items) {
          insertItem.run(saleId, item.product_id, item.quantity, item.price);
          
          // Deduct ingredients
          const productIngredients = db.prepare("SELECT * FROM product_ingredients WHERE product_id = ?").all(item.product_id) as any[];
          for (const pi of productIngredients) {
            const totalDeduction = pi.quantity * item.quantity;
            db.prepare("UPDATE ingredients SET stock_quantity = stock_quantity - ? WHERE id = ?").run(totalDeduction, pi.ingredient_id);
            db.prepare("INSERT INTO inventory_movements (ingredient_id, quantity_change, type) VALUES (?, ?, ?)").run(pi.ingredient_id, -totalDeduction, 'sale');
          }
        }
      })();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Reports API
  app.get("/api/reports/daily", (req, res) => {
    const { date } = req.query; // YYYY-MM-DD
    const sales = db.prepare(`
      SELECT s.*, u.full_name as cashier_name 
      FROM sales s 
      JOIN users u ON s.user_id = u.id 
      WHERE date(s.timestamp) = date(?)
    `).all(date);
    res.json(sales);
  });

  app.get("/api/reports/monthly", (req, res) => {
    const { month, year } = req.query;
    const summary = db.prepare(`
      SELECT 
        SUM(total_amount) as total_sales,
        COUNT(*) as total_transactions,
        SUM(discount) as total_discounts
      FROM sales 
      WHERE strftime('%m', timestamp) = ? AND strftime('%Y', timestamp) = ?
    `).get(month, year);

    const bestSellers = db.prepare(`
      SELECT p.name, SUM(si.quantity) as total_qty
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      JOIN sales s ON si.sale_id = s.id
      WHERE strftime('%m', s.timestamp) = ? AND strftime('%Y', s.timestamp) = ?
      GROUP BY p.id
      ORDER BY total_qty DESC
      LIMIT 5
    `).all(month, year);

    res.json({ summary, bestSellers });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
