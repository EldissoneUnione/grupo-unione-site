
const prisma = require('../config/prisma');
const { imageUrl, isGeneratedUrl, serveImage } = require('../utils/dataUriImage');

const bannerController = {
  getImage: serveImage(prisma.banner),
  async getAll(req, res) {
    try {
      const banners = await prisma.banner.findMany({ orderBy: { ordem: 'asc' } });
      // Imagens em base64 saem como URL curto (ver utils/dataUriImage.js).
      res.json(banners.map((b) => ({ ...b, imagem: imageUrl('/api/v1/banners', b) })));
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async getById(req, res) {
    try {
      const { id } = req.params;
      const banner = await prisma.banner.findUnique({ where: { id: parseInt(id) } });
      if (!banner) return res.status(404).json({ message: 'Banner não encontrado' });
      res.json(banner);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async create(req, res) {
    try {
      const banner = await prisma.banner.create({ data: req.body });
      res.status(201).json(banner);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async update(req, res) {
    try {
      const { id } = req.params;
      const data = { ...req.body };
      if (isGeneratedUrl(data.imagem)) delete data.imagem;
      const banner = await prisma.banner.update({
        where: { id: parseInt(id) },
        data,
      });
      res.json(banner);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  },
  async delete(req, res) {
    try {
      const { id } = req.params;
      await prisma.banner.delete({ where: { id: parseInt(id) } });
      res.json({ message: 'Banner deletado com sucesso' });
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  }
};

module.exports = bannerController;
