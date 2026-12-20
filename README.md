# iPhone Duo — Interactive Developer Portfolio

An interactive 3D Apple iPhone Duo (2026) foldable hardware simulation presenting a senior software engineer's portfolio across dual **5.4-inch** and **7.6-inch** adaptive displays.

Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **lucide-react**. Features a fully simulated foldable iOS-like operating system with working apps, hardware controls, 360° rotation, fold kinematics, and a complete developer portfolio.

## Live Demo

Visit the deployed site: **[https://iphone-duo-portfolio.vercel.app](https://iphone-duo-portfolio.vercel.app)**

## Features

### 3D Foldable Hardware
- **iPhone Duo hardware simulation** — Grade 5 titanium frame, precision machined hinge, dual adaptive displays (5.4" outer + 7.6" inner)
- **Continuous fold kinematics** — Drag the titanium hinge to fold/unfold anywhere from 0° (fully folded phone) to 180° (fully unfolded tablet)
- **360° rotation** — Orbit the device around all axes; inspect front, back camera, edges, and titanium finish from any angle
- **Responsive viewport scaling** — Automatically scales to fit your screen with preserved 3D depth

### Simulated iOS-like Operating System
- **Lock screen** — Time, date, notifications, flashlight toggle, audio controls, unlock to apps
- **Home screen** — Reorderable app grid, live clock, wallpaper, notification centre, control centre
- **App switcher** — View and dismiss recent apps
- **Control centre** — Wi-Fi, Bluetooth, Airplane Mode, flashlight, volume, brightness, dark mode, silent mode
- **Notification centre** — Dismissible notifications, clear all, tap to open apps
- **Power menu** — Power off, lock now, cancel
- **Screen off overlay** — Boot sequence, sleep/wake states
- **Volume HUD** — On-screen volume feedback with silent mode indicator

### Built-in Apps
| App | Description |
|-----|-------------|
| **About** | Developer profile, bio, contact, education, availability |
| **Projects** | Shipped portfolio projects with stack, live URLs, GitHub links |
| **Experience** | Professional work history with roles, context, period, focus |
| **Skills** | Technical skill groups: languages, backend, databases, cloud, testing |
| **GitHub** | GitHub profile exploration |
| **LinkedIn** | LinkedIn profile link |
| **Photos** | Camera-captured photo gallery |
| **Camera** | Photo capture with flashlight toggle |
| **Safari** | Simulated browser with online/offline status |
| **Notes** | Persistent notes with localStorage |
| **Contact** | Email, phone, location, social links |
| **Settings** | Dark mode, wallpaper, live clock, reflection intensity, sound effects, reset all |

### Hardware Controls
- **Space** — Fold/unfold the device
- **Arrow Left/Right** — Adjust fold angle incrementally
- **P** — Power button (lock/wake/sleep)
- **↑/↓** — Volume up/down
- **Esc** — Return to home / close menus
- **Click & drag background** — Rotate the device 360° in 3D
- **Front / 3/4 Edge / Back Camera** — Quick view presets

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | Lucide React |
| State | React hooks + localStorage persistence |
| Typography | Fraunces, Plus Jakarta Sans, JetBrains Mono (Google Fonts) |

## Project Structure

```
iphone-duo/
├── index.html              # Entry HTML with SEO metadata
├── vite.config.ts          # Vite config with Tailwind, React
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies and scripts
├── .env.example            # Example environment variables
├── metadata.json           # App metadata
├── .gitignore              # Git ignore rules
├── README.md               # This file
└── src/
    ├── main.tsx            # React entry point
    ├── index.css           # Tailwind imports, custom styles, 3D utilities
    ├── App.tsx             # Root app — system state, fold kinematics, app routing
    ├── data/
    │   └── portfolioData.ts    # Portfolio content (apps, notes, notifications, photos)
    ├── types/
    │   └── portfolio.ts        # TypeScript types (AppId, DeviceSystemState, DuoSettings, etc.)
    ├── utils/
    │   ├── gestures.ts         # Gesture / fold drag utilities
    │   └── sound.ts            # Subtle UI sound effects (clicks, toggles)
    ├── components/
    │   ├── hardware/
    │   │   └── IPhoneDuoHardware.tsx   # 3D foldable device + hinge + screens
    │   ├── os/
    │   │   ├── AppShell.tsx            # App window shell
    │   │   ├── AppSwitcher.tsx         # Recent apps switcher
    │   │   ├── ControlCentre.tsx       # Quick settings panel
    │   │   ├── HardwareOverlays.tsx    # Power menu, screen off, volume HUD
    │   │   ├── InnerWorkspace.tsx      # Unfolded (tablet) workspace
    │   │   ├── InnerWorkspace.tsx      # Split-screen app support
    │   │   ├── NotificationCentre.tsx  # Notifications panel
    │   │   ├── OuterHomeScreen.tsx     # Folded (phone) home screen
    │   │   ├── OuterLockScreen.tsx     # Lock screen
    │   │   └── (other OS components)
    │   └── apps/
    │       ├── AboutApp.tsx
    │       ├── ProjectsApp.tsx
    │       ├── ExperienceApp.tsx
    │       ├── SkillsApp.tsx
    │       ├── GitHubApp.tsx
    │       ├── LinkedInApp.tsx
    │       ├── PhotosApp.tsx
    │       ├── CameraApp.tsx
    │       ├── SafariApp.tsx
    │       ├── NotesApp.tsx
    │       ├── ContactApp.tsx
    │       └── SettingsApp.tsx
    └── assets/
        └── images/           # Image assets
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun** 1.0+)

### Install Dependencies

```bash
# Using npm
npm install

# Or using bun
bun install
```

### Run Locally

```bash
# Using npm
npm run dev

# Or using bun
bun run dev
```

The app will be available at `http://localhost:3000`.

### Build for Production

```bash
# Using npm
npm run build

# Or using bun
bun run build
```

The production build is output to the `dist/` directory.

### Preview Production Build

```bash
# Using npm
npm run preview

# Or using bun
bun run preview
```

### Type Check / Lint

```bash
# Using npm
npm run lint

# Or using bun
bun run lint
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
APP_URL=https://your-deployed-domain.vercel.app
```

`APP_URL` is used for self-referential links and metadata. On Vercel, this is automatically resolved from `VERCEL_URL`.

## Deployment

### Vercel (Recommended)

1. Push this repository to GitHub
2. Connect your GitHub repo to [Vercel](https://vercel.com)
3. Import the project — Vercel auto-detects Vite
4. Deploy

```bash
# Or deploy via CLI
npx vercel
```

### Manual Deploy

```bash
npm run build
# Serve the dist/ folder with any static host
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `dev` | Start development server on port 3000 |
| `build` | Build for production (outputs to `dist/`) |
| `preview` | Preview the production build locally |
| `lint` | TypeScript type check (`tsc --noEmit`) |

## Portfolio Data

All portfolio content (about, projects, experience, skills, notes) is centralized in `src/data/portfolioData.ts`. Edit this file to customize the portfolio for your own use.

## License

This project is a personal portfolio. Feel free to use it as a reference or template for your own developer portfolio.

## Contact

**Olabode Olaniyi David** — Software Engineer  
📧 [olaniyiolabode99@gmail.com](mailto:olaniyiolabode99@gmail.com)  
📱 +234 815 943 2789  
📍 Lagos, Nigeria  
🐙 [github.com/Nierowheezy](https://github.com/Nierowheezy)  
💼 [linkedin.com/in/olaniyi-olabode](https://linkedin.com/in/olaniyi-olabode)  
🌐 [nieroexe.vercel.app](https://nieroexe.vercel.app)
