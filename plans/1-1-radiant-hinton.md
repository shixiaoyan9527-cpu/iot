# Plan: Multi-Project IoT Platform

## Context

The existing project is a fresh Figma Make scaffold with no application logic — just an empty `App.tsx` and a full shadcn/ui component library. The task is to build a multi-project IoT platform UI from scratch, transforming the single-project assumption into a multi-tenant architecture where users manage many IoT projects and switch between them.

## Aesthetic Direction

**Stance:** Kinetic / dark-mode-first industrial control — think Grafana meets Linear. Precise, data-dense, dark canvas.

**Typography:**
- Display/headings: `Geist` (neo-grotesque, sharp, modern)
- Body: `Inter`
- Mono labels/keys: `Geist Mono` (for project keys, server IDs, etc.)

**Tokens (theme.css):**
- Background: near-black `oklch(0.1 0.01 250)`
- Foreground: off-white `oklch(0.95 0.01 250)`
- Card: dark-but-elevated `oklch(0.14 0.015 250)`
- Primary: electric cyan-blue `oklch(0.65 0.18 220)`
- Accent: subtle teal for status indicators
- Border: hairline `oklch(0.25 0.015 250)`

## Routing Architecture

Use **internal React state routing** (no react-router) to avoid BrowserRouter complexities in Figma Make's sandboxed environment. A `currentView` state string controls which page renders.

## Views / Pages

```
login → projects → devices (with breadcrumb back)
                 → project-mgmt (3 tabs)
```

### 1. Login Page (`view: 'login'`)
- Centered card, platform logo/wordmark, email + password fields
- "Sign in" button → transitions to projects view
- Subtle background grid pattern

### 2. Project List Page (`view: 'projects'`)
- Top nav: platform name, user avatar/menu
- Page header: "My Projects" + "New Project" button
- Project cards grid (2-3 cols): project name, description, device count, last updated, "Enter" + "Manage" actions
- Empty state with CTA when no projects exist
- **Create Project modal** (Dialog): project name field, description textarea → on submit generates a mock project key (e.g. `PRJ-XXXXXXXX`)

### 3. Device Management Page (`view: 'devices'`)
- Breadcrumb: Projects > {Project Name}
- Inherits the "original device management" — mock device table with status badges, search/filter toolbar
- Stats bar: total devices, online, offline, alert counts

### 4. Project Management Page (`view: 'project-mgmt'`)
- Breadcrumb: Projects > {Project Name} > Settings
- Three tabs (shadcn Tabs component):

  **Tab 1 — 项目概览 (Overview)**
  - Editable fields: project name, project description (inline edit with pencil icon)
  - Read-only: project key (monospace + copy button), created time, last modified time

  **Tab 2 — 项目成员 (Members)**
  - Table columns: 昵称, 账号, 邮箱, 手机号, 关联设备数, 最后访问时间, 操作
  - Mock data (5-8 rows), "Invite Member" button

  **Tab 3 — 授权 (Authorization)**
  - Key info cards: device count, validity period, project key, server ID
  - "Update Authorization" button with a modal/drawer for license key input

## State Shape

```ts
type Project = {
  id: string;
  name: string;
  description: string;
  key: string;
  deviceCount: number;
  createdAt: string;
  updatedAt: string;
};

type AppState = {
  currentView: 'login' | 'projects' | 'devices' | 'project-mgmt';
  currentProject: Project | null;
  projects: Project[];
  user: { name: string; email: string; avatar: string } | null;
};
```

All state lives in `App.tsx` via `useState`. Setters passed as props to child components defined in the same file.

## Files to Modify

| File | Change |
|------|--------|
| `src/app/App.tsx` | Full replacement — all pages as inline components |
| `src/styles/theme.css` | Update color tokens to dark industrial palette |
| `src/styles/fonts.css` | Add Google Fonts: Geist, Inter, Geist Mono |

No new files. No auxiliary components outside App.tsx.

## Mock Data

Seed 3 realistic projects (e.g. "智慧工厂监控", "冷链物流追踪", "楼宇能源管理") with believable device counts, timestamps, and members.

## Verification

1. App loads to Login page with dark background and centered card
2. Clicking "Sign in" (any input) transitions to Projects list with 3 project cards
3. "New Project" opens modal; filling name + description and submitting adds card to grid with auto-generated key
4. Clicking "Enter" on a project card enters Device Management with breadcrumb
5. Breadcrumb "back" returns to Projects list
6. Clicking "Manage" on a project card enters Project Management page
7. Overview tab shows editable name/description and read-only key with copy
8. Members tab shows table with mock data
9. Authorization tab shows credential cards
10. Tab switching works correctly
