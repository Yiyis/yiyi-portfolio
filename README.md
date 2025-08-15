# Yiyi's Personal Portfolio

A modern, headless personal portfolio built with cutting-edge web technologies. This project showcases my work and skills through a dynamic, interactive experience.

## 🚀 Features

- **Headless Architecture** - Decoupled frontend and content management
- **Dynamic Project Showcase** - Interactive image transitions with liquid distortion effects
- **Responsive Design** - Optimized for all devices and screen sizes
- **Performance Optimized** - Built with modern web performance best practices
- **SEO Friendly** - Proper meta tags and structured data

## 🛠️ Tech Stack

### Frontend
- **Nuxt 3** - Vue.js framework with SSR/SSG capabilities
- **Vue 3** - Progressive JavaScript framework with Composition API
- **TypeScript** - Type-safe JavaScript development
- **Tailwind CSS** - Utility-first CSS framework
- **GSAP** - Professional-grade animations
- **Three.js** - 3D graphics and WebGL effects

### Content Management
- **Sanity CMS** - Headless content management system
- **GROQ** - Powerful query language for content
- **Real-time collaboration** - Live content updates

### Animation & Effects
- **HoverEffect** - Advanced image distortion and morphing
- **Custom CSS animations** - Smooth transitions and micro-interactions
- **Liquid distortion effects** - Unique visual transitions between projects

### Development & Build
- **Vite** - Fast build tool and dev server
- **ESLint** - Code quality and consistency
- **Prettier** - Code formatting
- **Husky** - Git hooks for code quality

## 🏗️ Architecture

This portfolio follows a modern headless architecture:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Sanity CMS    │    │   Nuxt 3 App    │    │   User Browser  │
│                 │◄──►│                 │◄──►│                 │
│ • Content      │    │ • Frontend      │    │ • Interactive   │
│ • Media        │    │ • Animations    │    │ • Experience    │
│ • API          │    │ • Routing       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm, pnpm, yarn, or bun

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd yiyi-portfolio
```

2. **Install dependencies**
```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

3. **Environment Setup**
Create a `.env` file with your Sanity configuration:
```env
NUXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NUXT_PUBLIC_SANITY_DATASET=production
```

4. **Start development server**
```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

Visit `http://localhost:3000` to see your portfolio in action!

## 📱 Development

### Key Components
- **`components/LiquidImg.vue`** - Advanced image transitions with HoverEffect
- **`pages/[slug].vue`** - Dynamic project detail pages
- **`pages/index.vue`** - Portfolio homepage with project showcase

### Content Structure
Projects are managed in Sanity with:
- Project title and description
- Project type/category
- Featured images
- Project details and links

## 🚀 Production

Build for production:
```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Preview production build:
```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

## 🌟 What Makes This Special

- **Liquid Distortion Effects** - Unique image transitions using advanced WebGL techniques
- **Headless Architecture** - Content and presentation are completely decoupled
- **Real-time Updates** - Content changes in Sanity appear instantly
- **Performance First** - Built with modern web performance in mind
- **Type Safety** - Full TypeScript support for robust development

## 📚 Learn More

- [Nuxt 3 Documentation](https://nuxt.com/docs)
- [Vue 3 Guide](https://vuejs.org/guide/)
- [Sanity Documentation](https://www.sanity.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [GSAP Documentation](https://greensock.com/docs/)

---

Built with ❤️ by Yiyi using modern web technologies.
