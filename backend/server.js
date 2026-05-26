const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const Database = require("better-sqlite3");

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

const db = new Database(process.env.DATABASE_FILE || "./organizej.db");

db.pragma("journal_mode = WAL");

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5500",
}));

app.use(express.json());

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setupDatabase() {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha_hash TEXT NOT NULL,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `).run();
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "Organize Já API",
  });
});

app.get("/api/db-check", (req, res) => {
  const result = db.prepare("SELECT datetime('now') AS agora").get();

  res.json({
    status: "ok",
    database: "SQLite",
    databaseTime: result.agora,
  });
});

app.get("/api/usuarios", (req, res) => {
  const usuarios = db.prepare(`
    SELECT id, nome, email, criado_em
    FROM usuarios
    ORDER BY criado_em DESC
  `).all();

  res.json({
    total: usuarios.length,
    usuarios,
  });
});

app.post("/api/cadastros", async (req, res) => {
  try {
    const nome = String(req.body.nome || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const senha = String(req.body.senha || "").trim();

    if (!nome || !email || !senha) {
      return res.status(400).json({
        message: "Preencha nome, e-mail e senha.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Informe um e-mail válido.",
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        message: "A senha precisa ter pelo menos 6 caracteres.",
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const result = db.prepare(`
      INSERT INTO usuarios (nome, email, senha_hash)
      VALUES (?, ?, ?)
    `).run(nome, email, senhaHash);

    const usuario = db.prepare(`
      SELECT id, nome, email, criado_em
      FROM usuarios
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return res.status(201).json({
      message: "Cadastro realizado com sucesso.",
      usuario,
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "Este e-mail já está cadastrado.",
      });
    }

    return res.status(500).json({
      message: "Erro interno ao cadastrar usuário.",
    });
  }
});

setupDatabase();

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
