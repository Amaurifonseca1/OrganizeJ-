const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const Database = require("better-sqlite3");

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const frontendUrl = process.env.FRONTEND_URL;

const db = new Database(process.env.DATABASE_FILE || "./organizej.db");
db.pragma("journal_mode = WAL");

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === frontendUrl) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}));

app.use(express.json({ limit: "10kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Muitas requisições. Tente novamente mais tarde.",
  },
});

const cadastroLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Muitas tentativas de cadastro. Tente novamente mais tarde.",
  },
});

app.use("/api", apiLimiter);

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

function validateCadastro(payload) {
  const nome = String(payload.nome || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const senha = String(payload.senha || "").trim();

  if (nome.length < 3) {
    return {
      valid: false,
      message: "O nome precisa ter pelo menos 3 caracteres.",
    };
  }

  if (!isValidEmail(email)) {
    return {
      valid: false,
      message: "Informe um e-mail válido.",
    };
  }

  if (senha.length < 6) {
    return {
      valid: false,
      message: "A senha precisa ter pelo menos 6 caracteres.",
    };
  }

  return {
    valid: true,
    data: {
      nome,
      email,
      senha,
    },
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "OrganizeJ API",
  });
});

app.get("/api/db-check", (req, res) => {
  try {
    const result = db.prepare("SELECT datetime('now') AS agora").get();

    res.json({
      status: "ok",
      database: "SQLite",
      databaseTime: result.agora,
    });
  } catch (error) {
    res.status(500).json({
      message: "Não foi possível consultar o banco de dados.",
    });
  }
});

app.get("/api/usuarios", (req, res) => {
  try {
    const usuarios = db.prepare(`
      SELECT id, nome, email, criado_em
      FROM usuarios
      ORDER BY criado_em DESC
    `).all();

    res.json({
      total: usuarios.length,
      usuarios,
    });
  } catch (error) {
    res.status(500).json({
      message: "Não foi possível listar usuários.",
    });
  }
});

app.post("/api/cadastros", cadastroLimiter, async (req, res) => {
  try {
    const validation = validateCadastro(req.body || {});

    if (!validation.valid) {
      return res.status(400).json({
        message: validation.message,
      });
    }

    const { nome, email, senha } = validation.data;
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
      message: "Não foi possível cadastrar usuário.",
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    message: "Rota não encontrada.",
  });
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      message: "JSON inválido na requisição.",
    });
  }

  res.status(500).json({
    message: "Erro interno da API.",
  });
});

setupDatabase();

app.listen(port, () => {
  console.log(`API OrganizeJ rodando em http://localhost:${port}`);
});
