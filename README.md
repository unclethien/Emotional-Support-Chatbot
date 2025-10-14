# 💬 Therapeutic Chatbot

A modern, AI-powered therapeutic chatbot built with React, Claude 4.5 (via OpenRouter), ShadCN UI, and Convex.

## ✨ Features

- 🤖 **Multiple AI Personalities**: Choose from friendly, calm, or motivational companions
- 💬 **Real-time Chat**: Seamless conversation with AI powered by Claude 4.5
- 📊 **Usage Tracking**: Monitor token usage and costs per session
- 💾 **Session Management**: Save and revisit past conversations
- 🎨 **Beautiful UI**: Modern interface with Tailwind CSS and ShadCN components
- 🌙 **Dark Mode**: Toggle between light and dark themes
- 📱 **Responsive Design**: Works perfectly on mobile and desktop

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- OpenRouter API key ([Get one here](https://openrouter.ai/keys))

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up Convex** (if not already done)

   ```bash
   npx convex dev
   ```

   This will create `.env.local` with your Convex URL

3. **Add OpenRouter API Key**
   - Visit your Convex dashboard: https://dashboard.convex.dev
   - Go to your project settings
   - Add environment variable: `OPENROUTER_API_KEY` with your API key

4. **Start development**

   ```bash
   # Option 1: Run everything at once (recommended)
   ./start-dev.sh

   # Option 2: Run separately in two terminals
   # Terminal 1:
   npm run convex

   # Terminal 2:
   npm run dev
   ```

5. **Open in browser**
   Visit http://localhost:5173

## 🏗️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: Tailwind CSS + ShadCN UI
- **Backend**: Convex (Serverless + Real-time DB)
- **AI**: Claude 4.5 via OpenRouter API

## 🎨 Personality Options

1. **🤖 Default Assistant**: Balanced and professional
2. **🤗 Friendly and Supportive**: Warm and empathetic
3. **🧘 Calm and Reflective**: Mindful and thoughtful
4. **⚡ Energetic and Motivational**: Uplifting and inspiring

## ⚠️ Disclaimer

This chatbot is not a replacement for professional mental health services.

---

Made with ❤️ using React + Convex + Claude

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
