// Imagens antigas (notícias, banners) foram guardadas na base de dados como
// data URI em base64, com vários MB cada. Enviá-las dentro das listagens JSON
// tornava a resposta enorme (ex.: 24 MB para 3 banners) e a página ficava à
// espera. Estas funções trocam o data URI por um URL curto e servem a imagem
// binária nesse URL, com cache no browser.

const DATA_URI_RE = /^data:(image\/[\w.+-]+);base64,/;

// URL público para a imagem de um registo, ou o valor original se já for um
// caminho normal (ex.: /uploads/...).
function imageUrl(basePath, item, field = 'imagem') {
  const value = item[field];
  if (!value || !DATA_URI_RE.test(value)) return value;
  const version = item.updatedAt ? new Date(item.updatedAt).getTime() : 0;
  return `${basePath}/${item.id}/imagem?v=${version}`;
}

// Verdadeiro se o valor é um dos URLs gerados acima (não deve ser gravado por
// cima da imagem verdadeira quando o painel reenvia o registo).
function isGeneratedUrl(value) {
  return typeof value === 'string' && /\/api\/v1\/\w+\/\d+\/imagem/.test(value);
}

// Handler Express: GET /<recurso>/:id/imagem
function serveImage(model, field = 'imagem') {
  return async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id)) return res.status(400).end();
      const item = await model.findUnique({
        where: { id },
        select: { [field]: true, updatedAt: true },
      });
      const value = item && item[field];
      if (!value) return res.status(404).end();

      const match = value.match(DATA_URI_RE);
      if (!match) return res.redirect(302, value);

      const etag = `"${id}-${new Date(item.updatedAt).getTime()}"`;
      res.set('ETag', etag);
      // O URL leva ?v=<updatedAt>; quando a imagem muda, o URL muda.
      res.set('Cache-Control', 'public, max-age=604800');
      if (req.headers['if-none-match'] === etag) return res.status(304).end();

      res.type(match[1]).send(Buffer.from(value.slice(match[0].length), 'base64'));
    } catch (error) {
      console.error(error);
      res.status(500).end();
    }
  };
}

module.exports = { imageUrl, isGeneratedUrl, serveImage };
