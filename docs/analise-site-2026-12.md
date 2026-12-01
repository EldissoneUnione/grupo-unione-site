# Análise do site Grupo Unione — Layout, Processamento, UX e Conteúdos

**Data:** 01/12/2026 · **Âmbito:** `frontend/` (páginas públicas), `backend/` (API e segurança) · **Referências:** mitrelli.com, omatapalo.com, grupoboavida.co.ao

> Premissa: **não alterar a identidade** — manter a paleta (`#C33622` vermelho, `#912B1C` vermelho escuro, `#F7A600` dourado, `#2D2D2D`), a tipografia Roboto, o loader com o logótipo, o hero em slider, os marquees de logótipos e o vídeo do POLIS. Todas as propostas abaixo trabalham *dentro* desse sistema visual.

---

## 1. Resumo executivo — as 12 prioridades

| # | Problema | Impacto | Esforço |
|---|---|---|---|
| 1 | **Formulário de contacto não envia nada** (sem handler JS, sem `name` nos campos; a API `POST /api/v1/contacts` existe mas não é chamada) — está em todas as páginas | Perda de leads | Baixo |
| 2 | **Imagens gigantes**: pasta de imagens = 432 MB; hero da home de 17,5 MB (PNG) e 21,6 MB (`okukula.jpg`, com `loading="eager"`) | Site lento / inutilizável em 3G-4G angolano | Médio |
| 3 | **Vídeo POLIS de 38 MB em autoplay** na home | Consumo de dados e LCP | Baixo |
| 4 | **Página Empreendimentos vazia** (`.projects-grid` sem conteúdo) | Página "morta" no menu principal | Médio (conteúdo) |
| 5 | **18 links `href="#"`** por página (rodapé + menu "Áreas de negócios" no desktop) | Navegação quebrada, perda de confiança | Baixo |
| 6 | **Senha do admin em texto claro** no `seed.js` versionado + segredo JWT com valor por defeito | Risco de acesso indevido ao painel | Baixo |
| 7 | Botões "Saiba mais" do hero sem destino | CTA principal não funciona | Baixo |
| 8 | Erros de conteúdo copiado (Mater com slogan da Metalangol, Kalanaua com foto de marcenaria, `alt` "Quavi" em Infraone/Mater/Grupo) | Credibilidade | Baixo |
| 9 | IDs duplicados no header (`language-toggle`, `search`, `search-input`, `search-icon`) | Pesquisa e troca de idioma no mobile falham | Baixo |
| 10 | Notícias/Projetos dependem da API sem estado de erro (fica "A carregar..." para sempre) | Página em branco se a API falhar | Baixo |
| 11 | Faltam páginas que todos os grupos de referência têm: **Carreiras, Sustentabilidade/RS, Liderança, POLIS, listagem de Notícias e Projetos, Termos/Cookies, 404** | Percepção de maturidade institucional | Alto (conteúdo) |
| 12 | Tradução EN cobre só ~114 chaves — ao mudar para EN a página fica meio PT/meio EN | Experiência incoerente para investidores | Médio |

---

## 2. Processamento e performance

### 2.1 Imagens e media (maior ganho)
Ficheiros mais pesados encontrados (`frontend/assets`):

| Ficheiro | Tamanho | Onde é usado |
|---|---|---|
| `videos/Polis 1.mp4` | 38,4 MB | Home (autoplay) |
| `Imagens/okukula.jpg` | 21,6 MB | Hero da home (eager) |
| `Imagens/1_Hero_GRUPO-UNIONE_Op.2.png` | 17,5 MB | Hero da home + fundo de Empreendimentos |
| `Imagens/Hero-Granja_Quavi.jpg` | 15,4 MB | Hero da home |
| `Imagens/call.jpg` | 10,7 MB | Hero de Contactos |
| `Imagens/workaholics-...jpg` | 9,3 MB | Hero de Investidores |
| `Imagens/C&M - 6.jpg` | 7,1 MB | Hero da home (eager) |
| Fotos `Noticias/EPAS/*.JPG` | 5–6 MB cada | Notícias |

**Acções (sem mudar o visual):**
1. Converter tudo para **WebP/AVIF** e redimensionar: hero 1920 px ≈ 200–350 KB; cards 800 px ≈ 60–120 KB; logótipos PNG → SVG ou WebP.
2. Usar `<picture>` + `srcset`/`sizes` (versões 640/1280/1920) — o mobile descarrega a versão pequena.
3. Só o **1.º slide do hero** deve ter `loading="eager"` + `fetchpriority="high"`; os restantes `lazy`. Hoje o 4.º e 5.º slides estão `eager` e o 1.º está `lazy` (o inverso do correcto) — [index.html:138-169](frontend/index.html:138).
4. Vídeo POLIS: recodificar em H.264/WebM 720p (≈ 3–6 MB), adicionar `poster`, `preload="none"` e iniciar só quando a secção entra no ecrã (IntersectionObserver). Em ligações lentas (`navigator.connection.saveData`) mostrar só o poster.
5. Script de build simples (ex.: `sharp` em Node) para gerar as variantes automaticamente e manter os originais fora do repositório (hoje o repo tem 719 MB).
6. Imagens carregadas pelo painel admin: redimensionar no backend no upload (hoje as notícias aceitam imagens até 50 MB em base64 dentro do JSON).

### 2.2 JavaScript e CSS
- A home carrega **15 scripts locais sem `defer`** + GSAP, ScrollTrigger, AOS e Lenis de **3 CDNs diferentes** (cdnjs, unpkg, jsdelivr). Proposta: `defer` em todos, um só CDN (cdnjs) ou cópia local, e **juntar num bundle** (ex.: esbuild) — menos pedidos, menos bloqueio.
- **Três sistemas de animação em paralelo** (GSAP/ScrollTrigger, AOS e Lenis). Manter GSAP+ScrollTrigger (já é o principal) e substituir AOS por ScrollTrigger. O efeito visual mantém-se.
- Font Awesome completo (`all.min.css`, ~100 KB + fontes) para ~10 ícones → usar SVG inline ou subset.
- **Bug**: em [empreendimentos.html](frontend/pages/empreendimentos.html) e [investidores.html](frontend/pages/investidores.html) o `<script>gsap.registerPlugin(ScrollTrigger)</script>` corre antes do GSAP (carregado com `defer`) → `ReferenceError` e animações dessas páginas não funcionam.
- Marquee de logótipos da home tem 36 `<img>` no DOM (grupo repetido 3×) + 24 no rodapé. Basta 1 grupo + clone via JS ou CSS.
- 5 `<section class="card-section reveal-next"></section>` vazias ([index.html:496-500](frontend/index.html:496)) geram scroll "em branco" — confirmar se o efeito justifica; em mobile reduzir.
- Loader de introdução ([js/load.js](frontend/js/load.js)): mostrar **só na primeira visita da sessão** (`sessionStorage`), não a cada página — atrasa o conteúdo sem acrescentar valor na segunda vez.
- CSS: 8 ficheiros, `style.css` com 3 043 linhas, 48 `!important`, muitas cores fora das variáveis (`#8B0000` aparece 14×, fora da paleta). Consolidar em tokens do `:root` (já existem) e remover duplicados. Existem também duas cópias do JS do admin (`js/admin/` e `admin/js/`).
- Código morto: `togglePolisText()` referencia `.text-more/.text-less` que não existem; secção de projectos comentada na home; `script-empresas.js` faz fetch a `data/empresas.json` inexistente.

### 2.3 Servidor
- O README cita `<meta http-equiv="Cache-Control">` — isso **não tem efeito**. Configurar no Express: `express.static(root, { maxAge: '30d', immutable: true })` para assets com nome versionado, e `compression()` no [frontend/server.js](frontend/server.js) (hoje só o backend comprime).
- Existem dois servidores a servir o frontend (`frontend/server.js` e `backend/src/app.js`, este com caminho `../../admin` errado). Definir um só em produção (idealmente Nginx para estáticos + Node só para `/api`).
- Página 404 actual é texto puro → criar página 404 com a identidade e links úteis.

**Meta realista:** home < 2,5 MB no primeiro carregamento (hoje > 100 MB se o utilizador percorrer a página), LCP < 2,5 s em 4G, Lighthouse Performance > 85.

---

## 3. Layout e UI (mantendo a identidade)

### Home
- **Hero**: botões "Saiba mais" sem `href` — ligar cada slide à página respectiva (Grupo, Quavi, MBT, Corpo e Mente, Okukulanaua). Adicionar um segundo CTA fixo inspirado na Omatapalo ("Conhecer o Grupo" / "Fale connosco").
- **Destaques**: cards sem link, sem data, sem categoria. Ligar à notícia/projecto e mostrar *data + empresa*. Ligar ao modelo `Highlight` já existente na API (hoje estão fixos no HTML).
- **Nossos Números**: só um donut "12 áreas". As três referências usam 4–6 contadores animados. Proposta com o mesmo estilo visual: *Anos de actividade (desde 2005) · Empresas do grupo · Áreas de negócio · Colaboradores · Hectares/área do POLIS · Alunos formados (Okukulanaua)*.
- **Hierarquia de títulos**: a home tem vários `<h1>` (Destaques, Sobre Nós, Nossos Números, Empresas...) e **as 11 páginas de empresa não têm nenhum `<h1>`**. Regra: 1 `<h1>` por página, secções em `<h2>` — o estilo visual pode ficar idêntico via classe.
- **Empresas do Grupo (marquee)**: logótipos não clicáveis. Tornar cada logo um link para a página da empresa e pausar o marquee no hover/foco.
- **Áreas de Negócios (scroll horizontal)**: itens não clicáveis; ligar a `/areas-negocios#<área>`. Adicionar indicação "Deslize para explorar" (padrão Omatapalo) e setas para desktop sem trackpad.
- **POLIS**: o botão "Descubra o POLIS" força o download de um PDF de 2,4 MB. Melhor: página `/polis` (ver §5) e o PDF como download secundário. "Ver mais" leva a `/grupo` — deveria levar ao POLIS.
- **Contactos + mapa repetidos em todas as páginas**: na home e nas páginas de empresa está bem; nas restantes páginas, substituir por uma faixa CTA curta ("Tem um projecto? Fale connosco →") para reduzir altura e peso (o iframe do Google Maps carrega ~1 MB).

### Páginas de empresa (template)
Uniformizar as 11 páginas num **template único** (hoje cada uma tem estrutura diferente e 1–40 estilos inline):
1. Hero (imagem + logo + slogan próprio)
2. Sobre (ano de fundação, missão curta)
3. Serviços/Produtos (cards com ícone)
4. Números da empresa (2–4 contadores)
5. Projectos/galeria da empresa (filtrados da API `projects` por empresa)
6. Notícias da empresa
7. Contacto específico (email da empresa — já existe) + link para site/redes próprios
8. Navegação "Empresa anterior / seguinte" e "Outras empresas do grupo"

### Correcções de conteúdo visíveis
| Página | Problema |
|---|---|
| [mater.html](frontend/pages/empresas/mater.html) | Slogan "Metalangol – Força que Molda o Progresso" copiado; "Mercenaria" → "Marcenaria"; "Mater One" vs "Mater" |
| [kalanaua.html](frontend/pages/empresas/kalanaua.html) | Hero usa a foto de *Marcenaria*; email genérico do grupo |
| [infraone.html](frontend/pages/empresas/infraone.html), mater, grupo | `alt="Imagem representando Quavi"` |
| [metalangol.html](frontend/pages/empresas/metalangol.html) | `alt="Logo fibra"`; texto de "Construções Metálicas" descreve comércio de equipamentos de queima |
| [mbt.html](frontend/pages/empresas/mbt.html) | Página mais curta: sem ano de fundação e sem projectos (as fotos da central diesel de Cacula e da fotovoltaica já existem em `assets`) |
| Home | "Marcernaria"; `alt="Hotelaria"` na Consultoria Jurídica; logo MBT com `alt="Okukulanaua_Logo"`, Unione com `alt="quavi"` |
| [grupo.html](frontend/pages/grupo.html) | "Nossa Historia" sem acento; timeline pára em 2018 (faltam 2019–2026); `<h1>` × 6 |
| Áreas de negócio | Nomes diferentes na home (12), na página (8) e no rodapé (11: "Agropecuária", "Metalmecânica", "Jurídico"...). Definir **uma lista oficial** |
| Redes sociais | Instagram aponta para `unione_consultoria` (empresa) e não para o grupo; LinkedIn com `?viewAsMember=true` |
| Formulário | `type="empresa"` inválido; campos sem `name`/`label` |

---

## 4. UX e dinâmica de navegação

### 4.1 Menu
- Desktop: "áreas de negócios" aponta para `#` ([index.html:62](frontend/index.html:62)); no mobile aponta para `/areas-negocios`. Corrigir.
- Converter o dropdown "Empresas" num **mega-menu por área** (padrão Mitrelli "Solutions"): colunas *Agroindústria · Energia · Saúde · Educação · Construção & Indústria · Serviços*, cada empresa com o logo pequeno. Ajuda o visitante que procura um *serviço*, não um nome de empresa.
- Estrutura de menu proposta (máx. 7 itens):
  - **O Grupo** → Quem somos · História · Mensagem do CEO · Liderança · Missão, Visão e Valores
  - **Empresas** (mega-menu por área)
  - **Áreas de Negócio**
  - **POLIS** (destaque — é o activo diferenciador)
  - **Projectos** (Empreendimentos)
  - **Media** → Notícias · Press kit
  - **Investidores**
  - Botão CTA à direita: **Contactos** (estilo botão vermelho)
- Barra utilitária fina no topo (padrão Boavida): Carreiras · telefone · email · PT/EN.
- Header fixo que encolhe ao fazer scroll; indicar página activa (já existe `setActiveMenu`, mas falha em `/empresas/*` porque compara com `/pages/empresas/`).
- **Breadcrumbs** nas páginas internas (Início › Empresas › MBT Energia).

### 4.2 Formulário de contacto (inspirado na Mitrelli)
- Chips de assunto: *Comercial · Investimento/POLIS · Recrutamento · Imprensa · Geral* → encaminhar para o email certo.
- Campo opcional "Empresa do grupo" (pré-preenchido quando o formulário está numa página de empresa).
- Validação inline, mensagem de sucesso/erro, botão em estado "a enviar", honeypot anti-spam, consentimento RGPD com link à Política de Privacidade.
- Botão WhatsApp visível (o chatbot já tem um `#chatbot-whatsapp` oculto).

### 4.3 Estados e feedback
- Notícias, Projectos e Banners vêm da API: adicionar **skeletons** durante o carregamento, mensagem de erro amigável e *fallback* para conteúdo estático.
- Pesquisa: os IDs duplicados fazem o `getElementById` apanhar o campo errado. Garantir resultados com título + tipo (Empresa / Notícia / Área) e tecla Esc para fechar.
- Chatbot: avatar `assets/icons/user.png` não existe (404); o widget compete com o banner de cookies no canto. Avaliar se o chatbot baseado em regras acrescenta valor — o botão WhatsApp sozinho costuma converter melhor.

### 4.4 Acessibilidade
- Botões-seta e burger com `<label>`+checkbox: garantir foco visível e `aria-expanded` actualizado.
- Marquees e autoplay: respeitar `prefers-reduced-motion` (parar marquee, vídeo e Lenis).
- Contraste do texto sobre imagens do hero: usar overlay gradiente consistente.
- `alt` vazios nos logótipos decorativos do rodapé (já têm `aria-hidden`), `alt` descritivos nos restantes.

### 4.5 Idioma
Opção A (recomendada a curto prazo): completar a tradução apenas das páginas-chave (Home, Grupo, Investidores, POLIS, Contactos) e **esconder o seletor** nas outras. Opção B: páginas EN servidas em `/en/...` com `hreflang` — melhor para SEO e investidores estrangeiros.

### 4.6 SEO técnico
- Nenhuma página tem `og:image` → partilhas no WhatsApp/LinkedIn/Facebook sem imagem. Adicionar `og:image` 1200×630 por página.
- `sitemap.xml` inclui `/noticia` e `/projeto` (páginas de detalhe sem id) e não inclui notícias reais. Gerar o sitemap dinamicamente a partir da API.
- Notícias renderizadas só no cliente → o Google indexa mal. Considerar pré-render no servidor para `/noticias/:slug` com URLs amigáveis (hoje `?id=`).
- Dados estruturados `Organization` (JSON-LD) na home com logo, redes sociais, morada.

---

## 5. Páginas em falta e conteúdos necessários

### 5.1 Estado actual das páginas

| Página | Estado | O que falta |
|---|---|---|
| Home | Completa (com bugs) | Números reais, links nos CTAs/destaques |
| Grupo | Boa base | Timeline 2019–2026, Liderança/Conselho, organograma actualizado |
| Empresas (listagem) | Completa | Filtro por área, descrição curta em cada card |
| Áreas de Negócios | Boa | Ligar cada área às empresas e projectos correspondentes |
| **Empreendimentos** | **Vazia** | Todo o conteúdo (ver 5.3) |
| **Investidores** | Genérica | Dados concretos (ver 5.3) |
| Contactos | Formulário não funciona | Contactos por empresa, horário, mapa, WhatsApp |
| Notícia (detalhe) | Depende da API | Listagem `/noticias`, partilha social, data, empresa |
| Projeto (detalhe) | Depende da API | Listagem `/projectos` |
| Privacidade | Existe | Política de Cookies separada |
| Empresas × 11 | Desiguais | Template único (§3) |

### 5.2 Páginas novas recomendadas

| Página | Prioridade | Inspiração | Conteúdo a recolher |
|---|---|---|---|
| **POLIS** (`/polis`) | Alta | Omatapalo "No Mundo", Boavida "Cidade Boa Vida" | Mapa/masterplan, lotes disponíveis, infra-estruturas, localização (Porto do Namibe, CFM), empresas instaladas, vídeo, PDF, formulário "Quero investir" |
| **Notícias** (listagem) | Alta | Mitrelli newsroom | Grelha com data, categoria, empresa; filtros; paginação |
| **Projectos** (listagem) | Alta | Omatapalo portefólio (filtro por categoria + contagem) | Ficha por projecto: empresa, área, local, ano, estado (concluído/em curso), galeria, números-chave |
| **Carreiras / Trabalhe connosco** | Alta | Mitrelli, Boavida | Vagas por empresa, candidatura espontânea (formulário com CV), Programa de Estágios (ligação natural à Okukulanaua e ao Ensino Dual) |
| **Sustentabilidade & Responsabilidade Social** | Média | Omatapalo (ESG + ODS), Boavida (números sociais) | ODS alinhados (2 Fome Zero – Quavi; 3 Saúde – Corpo e Mente; 4 Educação – Okukulanaua; 7 Energia – MBT; 9 Indústria – POLIS), acções na comunidade, números (refeições Kalanaua, alunos formados) |
| **Liderança / Governação** | Média | Omatapalo "Conselho de Administração" | CEO, administradores, directores das empresas (foto, cargo, bio curta) |
| **Media / Press kit** | Baixa | Omatapalo, Mitrelli | Logótipos (já existem em branco/cinza/preto), fotos oficiais, contacto de imprensa |
| **Termos e Condições** + **Cookies** | Alta (legal) | Todas | Texto jurídico (Consultoria Jurídica do grupo) |
| **404** | Média | — | Página com identidade e atalhos |
| Integracons, Dona Flor, Serrana | A confirmar | — | Logótipos existem em `assets/` mas não há página; Integracons aparece no marquee da home. Decidir: criar página ou retirar logo |

### 5.3 Conteúdo detalhado para as páginas críticas

**Empreendimentos** (hoje vazia) — há material fotográfico já no repositório:
- Granja de Suínos Quavi (pasta `Projeto 2`: exterior, interior, maternidade, inseminação)
- Central Diesel 750 kVA Cacula — MBT (pasta `Projeto 1`)
- Central Fotovoltaica de Chiange (`Central_Fotovoltaica_Chiange.webp`)
- Central termoeléctrica (`central_termoeletrica_2.webp`)
- POLIS: área residencial, Hotel Kalanaua, Edifício Comercial MBT (citados na página da Infraone)
- Escola Okukulanaua
Por cada um: estado, ano, local, empresa responsável, 3–6 fotos, 2–3 números (MW, m², capacidade, nº alunos).

**Investidores** — substituir o texto genérico por:
- Tese de investimento em 3 pontos (ecossistema integrado, POLIS, região com ~40 % da população — já está no texto do POLIS)
- Números-chave do grupo
- Oportunidades activas (lotes POLIS, Hotel Kalanaua, expansão da granja)
- Governação (estrutura societária, organograma)
- Documentos para download (apresentação institucional, brochura POLIS)
- Contacto dedicado de relações com investidores (formulário com assunto "Investimento" pré-seleccionado)

**Pedido de conteúdos ao cliente (checklist):**
- [ ] Números oficiais (colaboradores, alunos, MW instalados, hectares, projectos)
- [ ] Timeline 2019–2026
- [ ] Fotos e bios da liderança
- [ ] Lista oficial de áreas de negócio (nomes únicos)
- [ ] Confirmação das empresas activas (Integracons, Dona Flor, Serrana, Polis)
- [ ] Emails/telefones por empresa
- [ ] Vagas e programa de estágios
- [ ] Textos legais (termos, cookies)
- [ ] Contas oficiais de redes sociais do grupo
- [ ] Certificações/licenças (se existirem — a Omatapalo usa ISO como selo de confiança)

---

## 6. Segurança (backend e painel)

| Severidade | Problema | Local | Correcção |
|---|---|---|---|
| **Alta** | Senha do admin em texto claro no seed versionado | [backend/prisma/seed.js:15](backend/prisma/seed.js:15) | Ler de variável de ambiente; **alterar a senha em produção já** e retirar do histórico se o repo for partilhado |
| **Alta** | `JWT_SECRET` com valor por defeito se a variável faltar | [backend/src/config/env.js:6](backend/src/config/env.js:6) | Falhar o arranque se não estiver definida em produção |
| **Alta** | Sem limite de tentativas no login nem no formulário de contacto | `authRoutes`, `contactRoutes` | `express-rate-limit` (ex.: 5 logins / 15 min; 5 contactos / hora por IP) |
| Média | `prisma.contact.create({ data: req.body })` aceita qualquer campo (ex.: `lido: true`) | [contactController.js](backend/src/controllers/contactController.js) | Lista branca de campos + `express-validator` (já instalado, não usado aqui) |
| Média | Limite de corpo JSON de **75 MB** | [app.js](backend/src/app.js) | 1 MB para JSON; imagens só via `/uploads` (multipart) |
| Média | `cors()` aberto a qualquer origem | app.js | Restringir ao domínio do site |
| Média | Respostas de erro devolvem `error.message` ao cliente | todos os controllers | Mensagem genérica; detalhe só no log |
| Média | Conteúdo da API inserido com `innerHTML` (notícias, chatbot) | `scriptProjNot.js`, `scriptNoticias.js`, `script.js` | `textContent` ou sanitização (DOMPurify) |
| Média | Token do admin em `localStorage` | [admin/js/api.js](frontend/admin/js/api.js) | Cookie `HttpOnly; Secure; SameSite=Strict` |
| Baixa | `backend/prisma/dev.db` (SQLite) versionado, embora o provider seja PostgreSQL | repo | Remover do repo e adicionar ao `.gitignore` |
| Baixa | Upload aceita PDF/MP4 até 50 MB, servido no mesmo domínio | multer.js | Validar assinatura real do ficheiro; `Content-Disposition: attachment` para PDF |
| Baixa | Links externos `target="_blank"` sem `rel="noopener noreferrer"` | todas as páginas | Adicionar |

Também: HTTPS obrigatório com HSTS; backups da base de dados; o `helmet()` com CSP por defeito vai bloquear os CDNs se o frontend for servido pelo backend — definir CSP explícita.

---

## 7. Ideias das referências, ajustadas à realidade do Grupo Unione

| Referência | Ideia | Adaptação Unione | Viabilidade |
|---|---|---|---|
| Omatapalo | Contadores no hero + secção "Sobre" | Faixa de 4–6 números sob o hero, no estilo actual | Alta |
| Omatapalo | Portefólio com filtro por categoria e contagem | Página Projectos filtrável por área/empresa | Alta (API `projects` já existe) |
| Omatapalo | "Omatapalo no Mundo" (mapa) | **"Ecossistema POLIS"**: mapa ilustrado do polo com as empresas instaladas | Média |
| Omatapalo | Selos de certificação / ODS | Faixa de ODS ligada às empresas | Alta |
| Omatapalo | Timeline de história em slider | Já existe — só actualizar até 2026 | Alta |
| Mitrelli | "An ecosystem that works" — sectores como mosaicos | Reforçar a narrativa de **grupo integrado** (construção → energia → agro → ensino → saúde dentro do POLIS) | Alta |
| Mitrelli | Contacto com chips de assunto | Ver §4.2 | Alta |
| Mitrelli | Newsroom com separadores e pesquisa | Notícias com filtro por empresa | Alta |
| Mitrelli | Vagas por país/empresa | Vagas por empresa + estágios Okukulanaua | Média |
| Mitrelli | Newsletter | Captação de email simples (guardar via API) | Baixa prioridade |
| Boavida | Barra utilitária + CTA no header | "Investir no POLIS" como CTA de destaque | Alta |
| Boavida | Mensagem do PCA na home com assinatura | Excerto da mensagem do CEO na home → link para /grupo | Alta |
| Boavida | Cards de notícia com data + categoria | Aplicar aos cards de notícias e destaques | Alta |
| Boavida | Página de responsabilidade social com números | Ver §5.2 | Média |

**Erros a não copiar** (observados nas referências): links de políticas a apontar para `#`, notícias desactualizadas (Boavida: última de fev/2025), listas que ficam em "A carregar..." sem *fallback* (Omatapalo), placeholders "[name]" publicados (Mitrelli). Antes de publicar uma página nova, ela deve ter conteúdo real.

---

## 8. Plano de execução faseado

### Fase 1 — Correcções rápidas e segurança (1–2 semanas)
1. Ligar o formulário à API + validação + rate limit + lista branca de campos
2. Rodar senha do admin, exigir `JWT_SECRET`, limitar corpo JSON, restringir CORS
3. Optimizar as ~30 imagens mais pesadas e o vídeo POLIS; corrigir `eager/lazy` do hero
4. Eliminar os `href="#"` (apontar para páginas/âncoras existentes ou retirar temporariamente)
5. Corrigir IDs duplicados, bug do GSAP em Empreendimentos/Investidores, erros de texto e `alt`
6. CTAs do hero e dos destaques com destino

### Fase 2 — Estrutura e UX (3–4 semanas)
1. Template único de página de empresa
2. Menu novo (mega-menu Empresas, POLIS, Media, CTA Contactos) + breadcrumbs
3. Páginas de listagem: Notícias e Projectos (com filtros), página 404
4. Bundle JS/CSS, um só sistema de animação, cache e compressão no servidor
5. `og:image`, JSON-LD, sitemap dinâmico

### Fase 3 — Conteúdo institucional (contínuo, depende do cliente)
1. Empreendimentos e Investidores com conteúdo real
2. Páginas POLIS, Carreiras/Estágios, Sustentabilidade/RS, Liderança, Termos/Cookies
3. Tradução EN completa das páginas-chave
4. Rotina editorial: pelo menos 2 notícias/mês para o site não parecer parado

---

*Análise feita por leitura do código-fonte (HTML, CSS, JS, backend) e das três referências. Não foi feita medição Lighthouse em servidor de produção — recomenda-se correr Lighthouse/PageSpeed antes e depois da Fase 1 para registar o ganho.*
