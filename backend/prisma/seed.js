
const { PrismaClient } = require('../src/generated/prisma-client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error('Defina ADMIN_PASSWORD no .env (mínimo 12 caracteres) antes de correr o seed.');
  }

  // Clear existing data
  await prisma.banner.deleteMany({});
  await prisma.company.deleteMany({});
  await prisma.user.deleteMany({});

  // A senha inicial do admin vem do .env (ADMIN_PASSWORD) e nunca do código,
  // para não ficar exposta no repositório.
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@grupounione.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  await prisma.company.createMany({
    data: [
      {
        nome: 'Unione Construções',
        descricao: 'Empresa especializada em engenharia civil',
        status: true
      },
      {
        nome: 'Unione Agro',
        descricao: 'Focada em agronegócio sustentável',
        status: true
      },
      {
        nome: 'Unione Tech',
        descricao: 'Desenvolvimento de soluções tecnológicas',
        status: true
      }
    ]
  });

  // Não são criados banners de exemplo: o campo imagem teria de referenciar
  // ficheiros reais em /uploads e qualquer caminho inventado resulta em 404
  // no site. Os banners são carregados pelo painel admin.

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

