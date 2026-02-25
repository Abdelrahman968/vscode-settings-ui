# ⚙ VSConfig — Visual Editor for VS Code `settings.json`

<div align="center">

![VSConfig Banner](https://img.shields.io/badge/VSConfig-v2.0-4FC1FF?style=for-the-badge&logo=visualstudiocode&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.0-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-4EC9B0?style=for-the-badge)

**A beautiful, interactive UI for editing and managing your VS Code `settings.json` — without ever touching raw JSON.**

[🚀 Live Demo](#) · [📖 Docs](#features) · [🐛 Report Bug](https://github.com/Abdelrahman968/vscode-settings-ui/issues) · [✨ Request Feature](https://github.com/Abdelrahman968/vscode-settings-ui/issues)

</div>

---

## 📸 Preview

```
┌─────────────────────────────────────────────────────────────────┐
│  ⚙ VSConfig          [Settings] [JSON] [Diff] [Presets]         │
│  settings.json  ⌕ Search settings...          12 modified ⎘    │
├──────────────┬──────────────────────────────────────────────────┤
│  ⌨ Editor   │  Editor                                           │
│  ⬛ Workbench│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━           │
│  📁 Files   │  Font Size              ●━━━━━━━━━━━━━━━  [14]   │
│  >_ Terminal │  Font Family           [ 'Fira Code'  ▼ ]       │
│  ⎇ Git      │  Format On Save         ● ON                     │
│  TS TypeScript│  Tab Size              ●━━━━━━━━━━━━━━━  [ 2]   │
│  ✦ Prettier  │  Word Wrap             [ on           ▼ ]       │
│  ◉ Debug    │                                                   │
│  🌊 Tailwind │  [All] [formatting] [display] [intellisense]     │
│  ⬡ Extensions│                                                  │
└──────────────┴──────────────────────────────────────────────────┘
```

---

## ✨ Features

### 🎛 Visual Controls

- **Toggle switches** for boolean settings with smooth animations
- **Range sliders** with live number inputs for numeric settings
- **Smart dropdowns** for enum/select settings
- **Inline descriptions** on hover for every setting

### 📑 4 Powerful Tabs

| Tab          | Description                                                   |
| ------------ | ------------------------------------------------------------- |
| **Settings** | Browse and edit all settings visually by category             |
| **JSON**     | View the generated `settings.json` output in real-time        |
| **Diff**     | See every change vs VS Code defaults, with per-setting Revert |
| **Presets**  | One-click apply curated configs for common workflows          |

### 🏷 Tag Filtering

Filter settings within any category by tags like `intellisense`, `formatting`, `display`, `performance`, `animation`, and more.

### 📸 Snapshots

Save your current configuration with a custom name, then restore it anytime — perfect for switching between projects.

### 🚀 Built-in Presets

| Preset                  | Description                                    |
| ----------------------- | ---------------------------------------------- |
| ⚡ **MERN Stack**       | Optimized for React, Node.js, Express, MongoDB |
| 🧘 **Minimal & Clean**  | Distraction-free, quiet coding environment     |
| 🚀 **Max Performance**  | Tuned for large codebases and speed            |
| 🔷 **VS Code Defaults** | Reset everything to factory settings           |

### 🔍 Global Search

Search across **all settings**, across **all categories** simultaneously — matches key names, labels, descriptions, and tags.

### 📊 Live Diff View

See a clean before/after comparison of every modified setting, with individual Revert buttons to undo changes one at a time.

---

## 🗂 Categories

| #   | Category        | Settings | Color     |
| --- | --------------- | -------- | --------- |
| 1   | ⌨ Editor        | 30       | `#4FC1FF` |
| 2   | ⬛ Workbench    | 9        | `#C586C0` |
| 3   | 📁 Files        | 7        | `#DCDCAA` |
| 4   | >\_ Terminal    | 9        | `#4EC9B0` |
| 5   | ⎇ Git           | 8        | `#F14C4C` |
| 6   | TS TypeScript   | 8        | `#3178C6` |
| 7   | ✦ Prettier      | 9        | `#F7BA3E` |
| 8   | ◉ Debug         | 5        | `#CE9178` |
| 9   | ⌕ Search        | 6        | `#9CDCFE` |
| 10  | ⬡ Extensions    | 3        | `#B5CEA8` |
| 11  | 🌊 Tailwind CSS | 8        | `#38BDF8` |
| 12  | ⚠ Error Lens    | 5        | `#FF6B6B` |

**Total: 80+ settings across 12 categories**

---

## 🛠 Tech Stack

- **Framework**: React 18 + TypeScript 5
- **Styling**: Tailwind CSS + HeroUI components
- **Font**: Fira Code (monospace)
- **Icons**: Unicode symbols (zero dependencies)
- **State**: React hooks only (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`)

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm / yarn / pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/Abdelrahman968/vscode-settings-ui.git

# Navigate to the project
cd vscode-settings-ui

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 📖 How to Use

1. **Browse** — Click any category in the sidebar to explore its settings
2. **Edit** — Use toggles, sliders, and dropdowns to change values
3. **Filter** — Use the search bar or tag pills to find specific settings
4. **Review** — Switch to the **Diff** tab to review all changes
5. **Export** — Switch to the **JSON** tab and click **⎘ Copy JSON**
6. **Paste** — Open VS Code → `Ctrl+Shift+P` → `Open User Settings (JSON)` → paste

---

## 📁 Project Structure

```
vscode-settings-ui/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main settings editor
│   └── author/
│       └── page.tsx        # Author page
├── components/
│   ├── VSConfig.tsx        # Main app component
│   ├── SettingRow.tsx      # Individual setting row
│   ├── Toggle.tsx          # Boolean toggle control
│   ├── Slider.tsx          # Number slider control
│   └── Select.tsx          # Dropdown select control
├── lib/
│   ├── schema.ts           # All settings definitions
│   ├── presets.ts          # Built-in presets
│   └── utils.ts            # JSON generation, diff helpers
├── types/
│   └── settings.ts         # TypeScript type definitions
└── public/
```

---

## 🤝 Contributing

Contributions are welcome! Here's how:

```bash
# Fork the repo and clone your fork
git clone https://github.com/YOUR_USERNAME/vscode-settings-ui.git

# Create a feature branch
git checkout -b feature/add-new-category

# Make your changes and commit
git commit -m "feat: add ESLint settings category"

# Push and open a Pull Request
git push origin feature/add-new-category
```

### Ideas for Contributions

- Add more setting categories (ESLint, Vim, Emmet...)
- Add import/load existing `settings.json` from file
- Add workspace vs user settings toggle
- Add dark/light theme switcher
- Add keyboard shortcuts support

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 👨‍💻 Author

<div align="center">

**Abdelrahman Ayman**

[![GitHub](https://img.shields.io/badge/GitHub-Abdelrahman968-181717?style=for-the-badge&logo=github)](https://github.com/Abdelrahman968)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-abdelrahman968-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/abdelrahman968/)
[![Email](https://img.shields.io/badge/Email-se.abdelrahman968@gmail.com-EA4335?style=for-the-badge&logo=gmail)](mailto:se.abdelrahman968@gmail.com)

_MERN Stack Developer — passionate about developer tooling & clean code_

</div>

---

<div align="center">

⭐ **If this project helped you, please give it a star!** ⭐

Made with ❤️ by [Abdelrahman Ayman](https://github.com/Abdelrahman968)

</div>
