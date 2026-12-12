# Tenno Utils

**Companion web em tempo real para Warframe** — projetado como segunda tela rápida, responsiva e personalizável para desktop e celular, já que o app oficial não pode ser usado enquanto o jogo está aberto no PC.

Publicado em: **[https://xxluishenriquexx.github.io/tenno_utils/](https://xxluishenriquexx.github.io/tenno_utils/)**

---

## Funcionalidades

### Estado do Mundo em Tempo Real
- **Ciclos de Mundo Aberto**: Cetus (Plains of Eidolon), Orb Vallis, Cambion Drift, Duviri, Zariman e Terra com badges de estado e timers ao vivo.
- **Fissuras do Void Unificadas**: Abas **Normal**, **Steel Path** e **Tempestade (Void Storm)** + filtros por relíquia (`Lith`, `Meso`, `Neo`, `Axi`, `Requiem`, `Omnia`).
- **Baro Ki'Teer**: Status de presença ou contagem regressiva de chegada, Relay, busca no inventário (Ducats/Créditos) e monitoramento de favoritos.
- **Invasões**: Filtros por facção e recompensa, ícones das recompensas via CDN, progresso e destaque para itens monitorados.
- **Incursão (Sortie) & Caça aos Arcontes**: Chefe, facção, missões ordenadas e modificadores com descrição detalhada.
- **Arbitragem, Alertas, Nightwave, Percurso de Aço (Teshin), Arquimedias (Deep & Temporal) e Eventos/Construções de Frota** (Balor Fomorian e Razorback Armada).
- **Checklist Semanal**: Controle local de atividades semanais com reset automático toda segunda-feira às 00:00 UTC.

### Camada de Dados & Performance
- **TanStack Query + Zod**: Cache inteligente, retry com backoff exponencial, validação tolerante e normalização das respostas da API.
- **Polling Inteligente**: Intervalo configurável (30s a 5m ou manual), pausa automática quando a aba está oculta (`visibilitychange`), atualização ao retornar o foco e ao reconectar à internet.
- **Relógio Único Compartilhado**: Todos os countdowns e o indicador "Atualizado há Xs" compartilham um único timer de 1s no cliente.
- **Code Splitting & PWA**: Seções secundárias carregadas sob demanda (`React.lazy`) e `manifest.webmanifest` para instalação no celular/desktop.

### Personalização
- **Idioma (PT-BR / EN)** para a interface e para os dados da API WarframeStat.
- **Tema Escuro (Orokin) e Claro**, além de modo **Confortável / Compacto** para uso em segunda tela.
- **Organização de Seções**: Mostrar/ocultar, recolher/expandir e reordenar por drag-and-drop ou botões acessíveis subir/descer.
- **Favoritos / Watchlist**: Monitoramento de itens com destaque visual, toasts e suporte opt-in à **Notification API** do navegador.
- **Backup em JSON**: Exportação/importação validada com migração segura de schema versionado no `localStorage`.

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js 22+
- Yarn

### Instalação e Execução
```bash
git clone https://github.com/xXLuisHenriqueXx/tenno_utils.git
cd tenno_utils
yarn install
yarn dev
```

Acesse em `http://localhost:3000/tenno_utils/`.

### Scripts Disponíveis
| Comando | Descrição |
|---|---|
| `yarn dev` | Inicia o servidor de desenvolvimento |
| `yarn build` | Gera o build de produção em `dist/` |
| `yarn preview` | Visualiza o build de produção localmente |
| `yarn typecheck` | Executa checagem estrita do TypeScript (`tsc --noEmit`) |
| `yarn lint` | Executa o ESLint |
| `yarn test` | Executa os testes unitários e smoke tests (Vitest) |
| `yarn test:watch` | Executa o Vitest em modo interativo |
| `yarn check` | Verifica formatação com Prettier |
| `yarn format` | Formata o código e aplica fixes do ESLint |

---

## Estrutura de Pastas

```text
tenno_utils/
├── .github/workflows/       # Deploy automatizado no GitHub Pages
├── public/                  # Favicon, manifest PWA, robots.txt, sitemap e 404 SPA
├── src/
│   ├── assets/              # Ícones locais otimizados (SVGs e WebP)
│   ├── components/
│   │   ├── domain/          # SectionCard, Countdown, GameIcon, Badges, ItemRow, Empty/Error
│   │   └── ui/              # Primitivos shadcn/ui sobre @base-ui/react
│   ├── hooks/               # useNow, usePreferences, useWeeklyActivities, useWatchlistNotifications
│   ├── lib/
│   │   ├── api/             # Client HTTP, schemas Zod, QueryClient e hook useWorldState
│   │   ├── i18n.ts          # Traduções PT-BR e EN da interface
│   │   ├── icons.ts         # Registro centralizado de ícones e CDN fallback
│   │   └── utils.ts         # Helper cn (clsx + tailwind-merge)
│   ├── routes/
│   │   ├── __root.tsx       # Providers globais (QueryClient, Tooltip, Toaster, Tema)
│   │   ├── index.tsx        # Dashboard responsivo principal
│   │   └── -components/     # Seções do dashboard, SettingsSheet, MobileNav e Footer
│   ├── static/data/         # Mapeamento de assets e lista de atividades semanais
│   ├── stores/              # Stores Zustand persistidos (preferências versionadas e checklist)
│   ├── types/               # Tipos compartilhados
│   └── utils/               # Countdown, ordenação de fissuras e utilitários de domínio
├── index.html
├── vite.config.ts
└── vitest.config.ts
```

---

## Créditos e Aviso Legal

- Dados em tempo real e CDN de imagens fornecidos pela comunidade **[WarframeStat.us](https://docs.warframestat.us/)**.
- **Tenno Utils** é um projeto independente feito pela comunidade, sem afiliação, patrocínio ou endosso da **Digital Extremes Ltd.**
- Warframe e todos os nomes, marcas e ativos relacionados pertencem à Digital Extremes Ltd.
