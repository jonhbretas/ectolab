import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { relative, resolve } from 'path';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { spawnSync } from 'child_process';
import { BOOK, FAQ_LIVRO, FAQ_TEMA } from './assets/ectoplasma-data.js';
import { PESQUISAS } from './assets/pesquisas-data.js';
import { flattenEvent, nestEvent } from './public/admin/agenda-core.js';

/**
 * Assets "crus" referenciados por caminho absoluto /assets/... nas páginas
 * estáticas geradas em public/ (que o Vite serve verbatim, sem processar).
 *
 * Fonte única = pasta assets/. Não há mais cópias em public/assets.
 *  - DEV:   serve estes arquivos direto de assets/ com o Content-Type correto
 *           (o Vite, por padrão, entregaria o .css como módulo JS, o que quebra
 *           o <link rel="stylesheet"> das páginas geradas).
 *  - BUILD: copia os arquivos para dist/assets (os bundles hasheados não cobrem
 *           os caminhos absolutos /assets/...).
 */
const RAW_ASSETS = {
  'chrome.js': 'text/javascript',
  'styles.css': 'text/css',
  'inner.css': 'text/css',
};
function rawAssets() {
  return {
    name: 'ectolab-raw-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = (req.url || '').match(/^\/assets\/([^/?#]+)$/);
        const file = match && match[1];
        if (!file || !(file in RAW_ASSETS)) return next();
        res.setHeader('Content-Type', RAW_ASSETS[file]);
        res.setHeader('Cache-Control', 'no-cache');
        res.end(readFileSync(resolve(__dirname, 'assets', file)));
      });
    },
    closeBundle() {
      const outDir = resolve(__dirname, 'dist', 'assets');
      mkdirSync(outDir, { recursive: true });
      for (const file of Object.keys(RAW_ASSETS)) {
        copyFileSync(resolve(__dirname, 'assets', file), resolve(outDir, file));
      }
    },
  };
}

const SITE_URL = 'https://ectolab.org';
const SITE_NAME = 'Ectolab';
const HOME_TITLE = 'Ectolab: pesquisa em ectoplasmia';
const HOME_DESCRIPTION = 'Pesquisa técnica em ectoplasmia, fenômenos ectoplásmicos, paracirurgia e interassistência, com sede em Foz do Iguaçu.';
const DEFAULT_DESCRIPTION = 'Conheça a Ectolab: pesquisa, cursos e atividades sobre ectoplasmia, paracirurgia e parafenômenos da consciência.';

function pagePath(filename) {
  const relativePath = relative(__dirname, filename)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');

  return relativePath === 'index.html' ? '/' : `/${relativePath}`;
}

function titleForPath(pathname, html) {
  if (pathname === '/') return HOME_TITLE;

  const match = html.match(/<title>(.*?)<\/title>/i);
  if (!match) return `${SITE_NAME}: pesquisa em ectoplasmia`;

  return match[1]
    .replace(/\s+[—·]\s+Ectolab\s*$/i, '')
    .replace(/\s+·\s+Ectolab\s*$/i, '')
    .trim()
    .concat(` · ${SITE_NAME}`);
}

function descriptionForPath(pathname, html) {
  if (pathname === '/') return HOME_DESCRIPTION;

  const match = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/i);
  const description = match?.[1]?.trim();

  if (!description) return DEFAULT_DESCRIPTION;
  if (description.length <= 160) return description;

  return `${description.slice(0, 155).replace(/\s+\S*$/, '')}...`;
}

function seoPlugin() {
  return {
    name: 'ectolab-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const pathname = pagePath(ctx.filename);
        const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
        const title = titleForPath(pathname, html);
        const description = descriptionForPath(pathname, html);
        const image = `${SITE_URL}/logo.webp`;
        const schema = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': ['Organization', 'LocalBusiness'],
              '@id': `${SITE_URL}/#organization`,
              name: SITE_NAME,
              legalName: 'Associação Internacional de Pesquisa Laboratorial em Paracirurgia e Ectoplasmia',
              url: SITE_URL,
              logo: image,
              foundingDate: '2013',
              email: 'contato@ectolab.org',
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'Rua da Cosmoética, 1635 – sala 12',
                addressLocality: 'Foz do Iguaçu',
                addressRegion: 'PR',
                postalCode: '85853-755',
                addressCountry: 'BR'
              },
              areaServed: ['BR', 'PT', 'ES'],
              knowsAbout: ['ectoplasmia', 'ectoplasma', 'paracirurgia', 'conscienciologia', 'parafenomenos']
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              url: SITE_URL,
              name: SITE_NAME,
              inLanguage: 'pt-BR',
              publisher: { '@id': `${SITE_URL}/#organization` }
            },
            {
              '@type': 'WebPage',
              '@id': `${canonical}#webpage`,
              url: canonical,
              name: title,
              description,
              inLanguage: 'pt-BR',
              isPartOf: { '@id': `${SITE_URL}/#website` },
              about: { '@id': `${SITE_URL}/#organization` }
            }
          ]
        };

        // Schema específico do livro Ectoplasma (Book + FAQPage) para
        // ranqueamento nas buscas por "livro sobre ectoplasma/ectoplasmia".
        if (pathname === '/pages/ectoplasma-livro.html') {
          schema['@graph'].push(
            {
              '@type': 'Book',
              '@id': `${canonical}#book`,
              name: `${BOOK.title}: ${BOOK.subtitle}`,
              alternateName: 'Ectoplasm',
              inLanguage: ['pt-BR', 'en'],
              isbn: BOOK.isbn13,
              numberOfPages: BOOK.pages,
              bookFormat: 'https://schema.org/Paperback',
              bookEdition: BOOK.edition,
              datePublished: BOOK.year,
              description: BOOK.synopsis,
              image: `${SITE_URL}${BOOK.coverPt}`,
              url: canonical,
              about: ['ectoplasma', 'ectoplasmia', 'efeitos físicos', 'metapsíquica', 'fenômenos ectoplásmicos', 'paracirurgia', 'parapsiquismo'],
              author: BOOK.authors.map((name) => ({ '@type': 'Person', name })),
              publisher: { '@id': `${SITE_URL}/#organization` },
              mainEntityOfPage: { '@id': `${canonical}#webpage` },
              offers: [
                {
                  '@type': 'Offer',
                  url: BOOK.shopcons,
                  price: BOOK.priceBRLValue,
                  priceCurrency: 'BRL',
                  availability: 'https://schema.org/InStock',
                  itemCondition: 'https://schema.org/NewCondition',
                  seller: { '@type': 'Organization', name: BOOK.vendorPt }
                },
                {
                  '@type': 'Offer',
                  url: BOOK.amazon,
                  priceCurrency: 'USD',
                  availability: BOOK.amazonAvailable ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
                  seller: { '@type': 'Organization', name: 'Amazon' },
                  name: 'E-book (English edition)'
                }
              ]
            },
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: [...FAQ_LIVRO, ...FAQ_TEMA].map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a }
              }))
            }
          );
        }

        // Schema da página de Pesquisas (ItemList dos estudos) para indexação
        // dos projetos de pesquisa da Ectolab.
        if (pathname === '/pages/pesquisas.html' && Array.isArray(PESQUISAS) && PESQUISAS.length) {
          const statusAvailability = {
            preparacao: 'https://schema.org/PreOrder',
            aberto: 'https://schema.org/InStock',
            concluida: 'https://schema.org/SoldOut',
          };
          schema['@graph'].push({
            '@type': 'ItemList',
            '@id': `${canonical}#pesquisas`,
            name: 'Pesquisas em andamento da Ectolab',
            description,
            numberOfItems: PESQUISAS.length,
            itemListOrder: 'https://schema.org/ItemListOrderAscending',
            isPartOf: { '@id': `${canonical}#webpage` },
            itemListElement: PESQUISAS.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: {
                '@type': 'CreativeWork',
                name: p.title,
                ...(p.summary ? { description: p.summary } : {}),
                ...(p.line ? { about: p.line } : {}),
                ...(p.researcher ? { creator: { '@type': 'Person', name: p.researcher } } : {}),
                ...(p.coverImage ? { image: `${SITE_URL}${p.coverImage}` } : {}),
                ...(p.tags && p.tags.length ? { keywords: p.tags.join(', ') } : {}),
                creativeWorkStatus: statusAvailability[p.status] ? p.status : 'preparacao',
                publisher: { '@id': `${SITE_URL}/#organization` },
              },
            })),
          });
        }

        const extraHead = `
  <link rel="canonical" href="${canonical}" />
  <link rel="alternate" hreflang="pt-BR" href="${canonical}" />
  <link rel="alternate" hreflang="x-default" href="${canonical}" />
  <link rel="icon" href="/favicon.png" type="image/png" />
  <link rel="manifest" href="/site.webmanifest" />
  <meta name="theme-color" content="#0f5d73" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${image}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;

        let nextHtml = html
          .replace(/<title>.*?<\/title>/i, `<title>${title}</title>`)
          .replace(/\s*<link\s+rel="canonical"[^>]*>\s*/gi, '\n')
          .replace(/\s*<link\s+rel="alternate"[^>]*>\s*/gi, '\n')
          .replace(/\s*<link\s+rel="icon"[^>]*>\s*/gi, '\n')
          .replace(/\s*<link\s+rel="manifest"[^>]*>\s*/gi, '\n')
          .replace(/\s*<meta\s+name="theme-color"[^>]*>\s*/gi, '\n')
          .replace(/\s*<meta\s+property="og:[^>]*>\s*/gi, '\n')
          .replace(/\s*<meta\s+name="twitter:[^>]*>\s*/gi, '\n')
          .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '\n');

        if (/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i.test(nextHtml)) {
          nextHtml = nextHtml.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${description}" />`);
        } else {
          nextHtml = nextHtml.replace(/<meta\s+name="viewport"[^>]*>/i, `$&\n  <meta name="description" content="${description}" />`);
        }

        return nextHtml.replace('</head>', `${extraHead}\n</head>`);
      }
    }
  };
}

// ─── Admin Plugin (dev only) ─────────────────────────────────────────────────
// Expõe duas rotas durante o "npm run dev":
//   GET  /api/admin/events  → lê content/agenda/events/*.json (um arquivo por evento)
//   POST /api/admin/events  → salva cada evento no seu arquivo e regenera agenda-data.js
function adminPlugin() {
  const eventsDir          = resolve(__dirname, 'content', 'agenda', 'events');
  const generateScriptPath = resolve(__dirname, 'scripts', 'generate-agenda.mjs');

  return {
    name: 'ectolab-admin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0];

        // GET /api/admin/events
        if (url === '/api/admin/events' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          const events = readdirSync(eventsDir)
            .filter((file) => file.endsWith('.json'))
            .sort()
            .map((file) => ({ ...flattenEvent(JSON.parse(readFileSync(resolve(eventsDir, file), 'utf8'))), _file: file }));
          res.end(JSON.stringify({ events }));
          return;
        }

        // POST /api/admin/events  — salva cada evento + regenera agenda-data.js
        if (url === '/api/admin/events' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            try {
              const parsed = JSON.parse(body);
              for (const { _file, ...event } of parsed.events || []) {
                // Só grava em arquivos existentes da pasta de eventos.
                if (!/^[\w.-]+\.json$/.test(_file || '') || !existsSync(resolve(eventsDir, _file))) continue;
                writeFileSync(resolve(eventsDir, _file), JSON.stringify(nestEvent(event), null, 2) + '\n');
              }
              const result = spawnSync(process.execPath, [generateScriptPath], {
                cwd: __dirname,
                encoding: 'utf8',
              });
              const ok = result.status === 0;
              res.statusCode = ok ? 200 : 500;
              res.end(JSON.stringify({
                ok,
                log: (result.stdout || '').trim(),
                error: ok ? null : (result.stderr || 'Erro ao regenerar agenda-data.js').trim(),
              }));
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: e.message }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

/**
 * @fileoverview Configuração Global do Vite.
 * Compila o React previamente, removendo a necessidade do Babel Standalone
 * no navegador. Isso reduz o tamanho da página e aumenta a velocidade.
 */
export default defineConfig({
  plugins: [react(), seoPlugin(), rawAssets(), adminPlugin()],
  build: {
    rollupOptions: {
      // CENTRAL DE PÁGINAS (Build):
      // Para criar uma NOVA PÁGINA que use React, declare-a aqui.
      input: {
        main: resolve(__dirname, 'index.html'),
        quemSomos: resolve(__dirname, 'pages/quem-somos.html'),
        paracirurgia: resolve(__dirname, 'pages/paracirurgia.html'),
        cursos: resolve(__dirname, 'pages/cursos.html'),
        cursoEppi: resolve(__dirname, 'pages/curso-eppi.html'),
        cursoCampo: resolve(__dirname, 'pages/curso-campo.html'),
        cursoImersao: resolve(__dirname, 'pages/curso-imersao.html'),
        cursoProep: resolve(__dirname, 'pages/curso-proep.html'),
        orientacao: resolve(__dirname, 'pages/orientacao-gratuita.html'),
        dinamica: resolve(__dirname, 'pages/dinamica.html'),
        dipPortoAlegre: resolve(__dirname, 'pages/dip-porto-alegre.html'),
        dinamicas: resolve(__dirname, 'pages/dinamicas.html'),
        cursoEctoplasmiaInterassistencial: resolve(__dirname, 'pages/curso-ectoplasmia-interassistencial.html'),
        cursoEctoplasmiaProtetiva: resolve(__dirname, 'pages/curso-ectoplasmia-protetiva.html'),
        cursoQuadroSinoptico: resolve(__dirname, 'pages/curso-quadro-sinoptico.html'),
        cursoQualificacaoPensenes: resolve(__dirname, 'pages/curso-qualificacao-pensenes.html'),
        cursoMaterializacoes: resolve(__dirname, 'pages/curso-materializacoes.html'),
        cursoEscola: resolve(__dirname, 'pages/curso-escola.html'),
        curso: resolve(__dirname, 'pages/curso.html'),
        rede: resolve(__dirname, 'pages/rede.html'),
        redeCadastro: resolve(__dirname, 'pages/rede-cadastro.html'),
        redeRelatorio: resolve(__dirname, 'pages/rede-relatorio.html'),
        relatorioPedido: resolve(__dirname, 'pages/relatorio-pedido.html'),
        laboratorioParacirurgia: resolve(__dirname, 'pages/laboratorio-paracirurgia.html'),
        bioenergologia: resolve(__dirname, 'pages/bioenergologia.html'),
        laboratorioEctoplasmologia: resolve(__dirname, 'pages/laboratorio-ectoplasmologia.html'),
        painelPedidosParacirurgia: resolve(__dirname, 'pages/painel-pedidos-paracirurgia.html'),
        materiais: resolve(__dirname, 'pages/materiais.html'),
        ectoplasmaLivro: resolve(__dirname, 'pages/ectoplasma-livro.html'),
        trilha: resolve(__dirname, 'pages/trilha.html'),
        historia: resolve(__dirname, 'pages/historia.html'),
        fatosParafatos: resolve(__dirname, 'pages/fatos-parafatos.html'),
        contato: resolve(__dirname, 'pages/contato.html'),
        tenepes: resolve(__dirname, 'pages/tenepes.html'),
        conscienciologia: resolve(__dirname, 'pages/conscienciologia.html'),
        oficinaEctoplasmologia: resolve(__dirname, 'pages/oficina-ectoplasmologia.html'),
        blog: resolve(__dirname, 'pages/blog.html'),
        blogPost: resolve(__dirname, 'pages/blog-post.html'),
        parcerias: resolve(__dirname, 'pages/parcerias.html'),
        apoie: resolve(__dirname, 'pages/apoie.html'),
        politicaPrivacidade: resolve(__dirname, 'pages/politica-de-privacidade.html'),
        agenda: resolve(__dirname, 'pages/agenda.html'),
        atividades: resolve(__dirname, 'pages/atividades.html'),
        pesquisas: resolve(__dirname, 'pages/pesquisas.html')
      }
    }
  }
});
