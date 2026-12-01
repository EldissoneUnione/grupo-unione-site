
const prisma = require('../config/prisma');

const contactController = {
  async getAll(req, res) {
    try {
      const contacts = await prisma.contact.findMany({ orderBy: { createdAt: 'desc' } });
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async getById(req, res) {
    try {
      const { id } = req.params;
      const contact = await prisma.contact.findUnique({ where: { id: parseInt(id) } });
      if (!contact) return res.status(404).json({ message: 'Contato não encontrado' });
      res.json(contact);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async create(req, res) {
    try {
      const body = req.body || {};

      // Campo-armadilha preenchido apenas por bots: responder como sucesso
      // sem gravar, para não lhes dar sinal de que foram detectados.
      if (typeof body.website === 'string' && body.website.trim() !== '') {
        return res.status(201).json({ message: 'Mensagem recebida' });
      }

      const str = (v) => (typeof v === 'string' ? v.trim() : '');
      const nome = str(body.nome);
      const email = str(body.email);
      const telefone = str(body.telefone);
      const assunto = str(body.assunto) || 'Contacto via site';
      const mensagem = str(body.mensagem);

      const errors = [];
      if (nome.length < 2 || nome.length > 120) errors.push('nome');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) errors.push('email');
      if (telefone.length > 30) errors.push('telefone');
      if (assunto.length > 200) errors.push('assunto');
      if (mensagem.length < 10 || mensagem.length > 5000) errors.push('mensagem');
      if (errors.length) {
        return res.status(400).json({ message: 'Dados inválidos', campos: errors });
      }

      // Lista branca: só estes campos chegam à base de dados (o "lido",
      // por exemplo, nunca pode ser definido por quem envia o formulário).
      await prisma.contact.create({
        data: { nome, email, telefone: telefone || null, assunto, mensagem },
      });
      res.status(201).json({ message: 'Mensagem recebida' });
    } catch (error) {
      console.error('Erro ao gravar contacto:', error);
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async update(req, res) {
    try {
      const { id } = req.params;
      const contact = await prisma.contact.update({
        where: { id: parseInt(id) },
        data: { lido: req.body.lido },
      });
      res.json(contact);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async delete(req, res) {
    try {
      const { id } = req.params;
      await prisma.contact.delete({ where: { id: parseInt(id) } });
      res.json({ message: 'Contato deletado com sucesso' });
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
};

module.exports = contactController;
