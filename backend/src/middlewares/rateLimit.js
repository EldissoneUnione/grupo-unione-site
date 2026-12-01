// Limitador de pedidos simples, em memória, por IP.
// Suficiente para uma única instância do servidor; se a API passar a correr
// em várias instâncias, trocar por um armazenamento partilhado (ex.: Redis).

function rateLimit({ windowMs, max, message }) {
  const hits = new Map();

  // Limpeza periódica para o mapa não crescer indefinidamente.
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.reset <= now) hits.delete(key);
    }
  }, windowMs);
  sweep.unref();

  return (req, res, next) => {
    const key = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ message });
    }

    next();
  };
}

module.exports = rateLimit;
