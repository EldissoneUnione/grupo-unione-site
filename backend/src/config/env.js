
require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const WEAK_SECRETS = ['your-secret-key-change-in-production', 'alterar-em-producao'];

let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || WEAK_SECRETS.includes(JWT_SECRET) || JWT_SECRET.length < 32) {
  if (NODE_ENV === 'production') {
    // Sem um segredo forte qualquer pessoa poderia forjar tokens de admin.
    throw new Error('JWT_SECRET em falta ou fraco (mínimo 32 caracteres). Defina-o no .env antes de arrancar em produção.');
  }
  console.warn('[aviso] JWT_SECRET em falta ou fraco: a usar um segredo temporário de desenvolvimento. As sessões do admin expiram ao reiniciar.');
  JWT_SECRET = JWT_SECRET && !WEAK_SECRETS.includes(JWT_SECRET) && JWT_SECRET.length >= 32
    ? JWT_SECRET
    : require('crypto').randomBytes(48).toString('base64');
}

module.exports = {
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  NODE_ENV,
};
