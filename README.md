# Vue 3 Template

A reusable GitHub template for **Vue 3 + TypeScript + Vite + Tailwind CSS** projects. Clone it, replace the placeholder tokens, and start building.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | [Vue 3](https://vuejs.org/) (Composition API, `<script setup>`) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Build Tool | [Vite](https://vitejs.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| State Management | [Pinia](https://pinia.vuejs.org/) |
| Form Validation | [VeeValidate](https://vee-validate.logaretm.com/) + [Zod](https://zod.dev/) |
| UI Components | [shadcn-vue](https://www.shadcn-vue.com/) |
| Component Dev | [Storybook 9](https://storybook.js.org/) |
| Unit / Component Tests | [Vitest](https://vitest.dev/) |
| E2E Tests | [Playwright](https://playwright.dev/) |
| API Mocking | [MSW](https://mswjs.io/) |
| CI/CD | [CircleCI](https://circleci.com/) |

## Quick Start

1. Click **Use this template** on GitHub (or clone directly).
2. Clone your new repo locally.
3. Install the correct Node.js version:
   ```bash
   nvm install
   ```
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run build:dev` | Build with dev environment |
| `npm run build:staging` | Build with staging environment |
| `npm run build:production` | Build with production environment |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Lint and auto-fix with ESLint |
| `npm run type-check` | Run TypeScript type checking |
| `npm run test:unit` | Run unit tests with Vitest |
| `npm run test:storybook` | Run Storybook interaction tests |
| `npm run test:coverage` | Run all tests with coverage |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run storybook` | Start Storybook dev server |
| `npm run build:storybook` | Build static Storybook site |

## Project Structure

```
.
├── .circleci/              # CircleCI pipeline configuration
├── .github/                # GitHub config (Dependabot, CODEOWNERS, PR template)
├── .storybook/             # Storybook configuration
├── e2e/                    # Playwright E2E tests
├── public/                 # Static assets
├── src/
│   ├── assets/             # Processed assets (images, fonts)
│   ├── components/
│   │   └── ui/             # shadcn-vue UI primitives
│   │       └── button/
│   │           ├── __stories__/   # Storybook stories
│   │           ├── Button.vue
│   │           └── index.ts
│   ├── composables/        # Vue composables
│   ├── lib/                # Shared utilities
│   ├── router/             # Vue Router config
│   ├── stores/             # Pinia stores
│   │   └── __tests__/      # Store unit tests
│   ├── styles/             # Global CSS / Tailwind
│   ├── tests/              # Test setup files
│   ├── views/              # Route-level components
│   ├── App.vue
│   └── main.ts
├── .nvmrc                  # Node.js version
├── components.json         # shadcn-vue config
├── tailwind.config.ts      # Tailwind configuration
├── tsconfig.json           # TypeScript config
├── vite.config.ts          # Vite config
└── vitest.config.ts        # Vitest config
```

## Adding Components

This template uses [shadcn-vue](https://www.shadcn-vue.com/) for UI primitives. Add new components with:

```bash
npx shadcn-vue@latest add <component-name>
```

For example:

```bash
npx shadcn-vue@latest add dialog
npx shadcn-vue@latest add dropdown-menu
npx shadcn-vue@latest add input
```

Components are added to `src/components/ui/` and can be customized freely.

## Environment Variables

Create `.env` files for each environment. Vite exposes variables prefixed with `VITE_`:

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:3000/api

# .env.staging
VITE_API_BASE_URL=https://staging-api.example.com

# .env.production
VITE_API_BASE_URL=https://api.example.com
```

## CI/CD

The CircleCI pipeline (`.circleci/config.yml`) implements trunk-based deployment:

**Branch builds** (non-main): lint, test, and build in parallel.

**Main branch**: sequential deployment through dev, staging, and production with smoke tests between stages, followed by Storybook deployment.

### Placeholder Tokens

Before using the pipeline, replace these placeholder tokens in `.circleci/config.yml`:

| Token | Description |
|---|---|
| `__SLACK_CHANNEL__` | Slack channel ID for build notifications |
| `__AWS_ROLE_ARN__` | AWS IAM role ARN for OIDC-based S3/CloudFront access |
| `__S3_BUCKET_DEV__` | S3 bucket name for dev deployment |
| `__S3_BUCKET_STAGING__` | S3 bucket name for staging deployment |
| `__S3_BUCKET_PROD__` | S3 bucket name for production deployment |
| `__S3_BUCKET_STORYBOOK__` | S3 bucket name for Storybook deployment |
| `__CLOUDFRONT_DEV__` | CloudFront distribution ID for dev |
| `__CLOUDFRONT_STAGING__` | CloudFront distribution ID for staging |
| `__CLOUDFRONT_PROD__` | CloudFront distribution ID for production |
| `__CLOUDFRONT_STORYBOOK__` | CloudFront distribution ID for Storybook |
| `__DEV_APP_URL__` | Dev environment URL for smoke tests |

## Claude Code

This project is set up to work with [Claude Code](https://claude.com/claude-code). A `CLAUDE.md` file at the repo root provides project-specific context, conventions, and instructions for Claude Code agents and skills.

## License

MIT
