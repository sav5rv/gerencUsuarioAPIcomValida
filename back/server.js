// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Para aceitar dados JSON nas requisições

// Conexão com o MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log('Conectado ao MongoDB!');
}).catch((err) => {
    console.error('Erro ao conectar ao MongoDB:', err);
});

// Esquema e Modelo para a coleção 'usuarios'
const usuarioSchema = new mongoose.Schema({
    nome: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    celular: { type: String },
    nascimento: { type: String },
    senha: { type: String, required: true },
    perfil: { type: String, required: true }
});

const Usuario = mongoose.model('Usuario', usuarioSchema, 'usuarios');

// --- Rotas da API (CRUD) ---

// POST /usuarios: Criar um novo usuário
app.post('/usuarios', async (req, res) => {
    try {
        const novoUsuario = new Usuario(req.body);
        const usuarioSalvo = await novoUsuario.save();
        res.status(201).json(usuarioSalvo);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// GET /usuarios: Listar todos os usuários
app.get('/usuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.find();
        res.status(200).json(usuarios);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET /usuarios/email/:email - buscar usuário pelo email
app.get('/usuarios/email/:email', async (req, res) => {
  try {
    const email = req.params.email; // pega o email da URL
    const usuario = await Usuario.findOne({ email: email }); // busca exata

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // res.status(200).json(usuario); //está retornando um único objeto
    res.status(200).json([usuario]); //retorna um array com o objeto dentro
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET /usuarios/:id: Obter um usuário por ID
app.get('/usuarios/:id', async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id);
        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        res.status(200).json(usuario);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /usuarios/:id: Atualizar um usuário por ID
app.put('/usuarios/:id', async (req, res) => {
    try {
        const usuarioAtualizado = await Usuario.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!usuarioAtualizado) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        res.status(200).json(usuarioAtualizado);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE /usuarios/:id: Excluir um usuário por ID
app.delete('/usuarios/:id', async (req, res) => {
    try {
        const usuarioExcluido = await Usuario.findByIdAndDelete(req.params.id);
        if (!usuarioExcluido) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        res.status(200).json({ message: 'Usuário excluído com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /login: Rota de login para autenticação
const os = require('os'); // Para pegar o hostname do servidor, se necessário

app.post('/login', async (req, res) => {
    const { email, senha } = req.body;
    try {
        const usuario = await Usuario.findOne({ email });
        if (!usuario) {
            return res.status(401).json({ error: 'Email ou senha inválidos' });
        }

        if (usuario.senha !== senha) {
            return res.status(401).json({ error: 'Email ou senha inválidos' });
        }

        // Registrar o acesso
        const acesso = new Acesso({
            usuarioId: usuario._id,
            ip: req.ip, // pega IP do cliente
            host: req.hostname || os.hostname() // hostname do servidor se não tiver do cliente
        });
        await acesso.save();

        res.status(200).json({ message: 'Login bem-sucedido', usuario, acessoId: acesso._id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// - - - - - - - - - - - - - - - - - - - - - - - - 

// Esquema e Modelo para a coleção 'acessos'
const acessoSchema = new mongoose.Schema({
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    dataHora: { type: Date, default: Date.now },
    ip: { type: String },
    host: { type: String },
    primeiroLink: { type: String, default: null }
});

const Acesso = mongoose.model('Acesso', acessoSchema, 'acessos');

// POST /acessos/:id/primeiro-link
app.post('/acessos/:id/primeiro-link', async (req, res) => {
    const { link } = req.body;
    try {
        const acesso = await Acesso.findByIdAndUpdate(
            req.params.id,
            { primeiroLink: link },
            { new: true }
        );
        if (!acesso) return res.status(404).json({ error: 'Acesso não encontrado' });
        res.status(200).json({ message: 'Primeiro link registrado', acesso });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



// - - - - - - - - - - - - - - - - - - - - - - - - -

// Iniciar o servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
