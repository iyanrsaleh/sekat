# IDE — VS Code Dark Design System Component CSS

> Framework: **VS Code** dark theme style classes
> Accent: `#0f5eba` (Blue)
> Background: `#1c1c1c` | Border: `#404040`

## 📁 File Structure

```
components/
├── _README.md          ← Dokumen ini
├── index.css           ← Master import (semua komponen)
├── colors.css          ← CSS Variables (dark bg #1c1c1c, accent #0f5eba)
├── typography.css      ← .title-1/2/3/4, .heading, .body, .caption, .monospace
├── button.css          ← button, .suggested-action, .destructive-action, .flat, .raised, .pill, .circular, .icon-button, .linked
├── input.css           ← input[type=*], textarea, .entry (+ sizes, states)
├── select.css          ← select (+ sizes, states, multiple)
├── checkbox.css        ← .checkbox, .switch, .radio
├── tabs.css            ← .tabs, .tab, .tabs-vertical, .accordion, .breadcrumb
├── card.css            ← .card, .boxed-list
├── table.css           ← table, .list
├── sidebar.css         ← .navigation-sidebar
├── dialog.css          ← .dialog, .toast, .progress, .spinner, [data-tooltip]
├── alert.css           ← .alert (info, success, warning, error)
├── tooltip.css         ← [data-tooltip] + tooltip.js
├── progress.css        ← .progress-bar, .spinner, .progress-circular
├── toolbar.css         ← .toolbar, .spacer
├── layout.css          ← .search(-input), .statusbar
├── linked.css          ← .linked (fallback — utama di button.css)
├── menu.css            ← .menu, .menu-item, .menu-separator, .has-submenu
├── context-menu.css    ← .context-menu, .ctx-item, .ctx-separator
├── top-bar.css         ← #top-bar (dark editor bar)
├── dock.css            ← #dock-container, .nx-dock-item
├── avatar.css          ← .avatar (+ sizes, initials, .avatar-label)
├── badge.css           ← .badge (+ colors, sizes, outline, .badge-dot, .badge-counter)
├── file-manager.css    ← .nx-fm-app (VS Code explorer)
├── scrollbar.css       ← ::-webkit-scrollbar (thin, blue accent, dark variant)
├── slider.css          ← input[type=range], .slider-row
├── theme.css           ← Theme toggle (light/dark)
├── chat.css            ← Chat bubble components
└── chatgpt.css         ← AI chat interface
```

## 🎯 Style Classes — Index Cepat

| Komponen | Class |
|----------|-------|
| Button default | `button` / `.button` |
| Button accent primary | `.suggested-action` |
| Button danger | `.destructive-action` |
| Button flat | `.flat` |
| Button raised | `.raised` |
| Button pill | `.pill` |
| Button circular | `.circular` |
| Icon-only button | `.icon-button` |
| Group (input+button) | `.linked` |
| Toolbar | `.toolbar` |
| Card | `.card` |
| Boxed list | `.boxed-list` |
| Sidebar | `.navigation-sidebar` |
| Tab | `.tabs > .tab.selected` |
| Tab vertical | `.tabs-vertical > .tab.selected` |
| Accordion | `.accordion > .accordion-section > .accordion-header/body` |
| Breadcrumb | `.breadcrumb > .breadcrumb-item` |
| Checkbox | `.checkbox > input[type=checkbox]` |
| Switch | `.switch > input[type=checkbox]` |
| Radio | `.radio > input[type=radio]` |
| Entry / Input | `input.entry` / `.entry` / `textarea.entry` |
| Select | `select` |
| Search | `.search > .search-input` |
| Alert | `.alert` (`.info`, `.success`, `.warning`, `.error`) |
| Toast | `.toast` |
| Progress bar | `.progress > .progress-bar` |
| Spinner | `.spinner` |
| Tooltip | `[data-tooltip]` + `tooltip.js` |
| Popup menu | `.menu > .menu-item` |
| Context menu | `.context-menu > .ctx-item` |
| Avatar | `.avatar` (+ `.initials`, `.avatar-label`) |
| Badge | `.badge` (+ `.badge-dot`, `.badge-counter`) |
| Scrollbar | `::-webkit-scrollbar` (otomatis global) |
| Slider | `input[type=range]` / `.slider-row` |
| Top bar | `#top-bar` (dark header) |
| Dock | `#dock-container > #dock > .nx-dock-item` |
| Theme toggle | `.theme-toggle` (light/dark switch) |

## Font

- `--nx-font-sans` → Segoe UI, system-ui, sans-serif
- `--nx-font-mono` → Cascadia Mono, Consolas, monospace

## CSS Variables — VS Code Dark (warna)

```css
/* Accent */
--accent-bg-color: #0f5eba
--accent-fg-color: #ffffff
--accent-color: #0f5eba

/* Semantic */
--success-bg-color: #0f7b0f
--warning-bg-color: #9a6700
--error-bg-color: #d1242f

/* Window (Dark) */
--window-bg-color: #202020
--window-fg-color: #ffffff
--view-bg-color: #1c1c1c
--view-fg-color: #ffffff
--border-color: #404040
--border-radius: 4px

/* Panel/Dark */
--panel-bg: #252526
--panel-fg: #cccccc
```

## 🔧 Cara Pakai

Semua class harus discope dengan `.nx-workbench`:

```html
<div class="nx-workbench">
    <button class="suggested-action">Run</button>
    <label class="checkbox"><input type="checkbox" checked> Auto save</label>
    <div class="tabs">
        <div class="tab selected">index.ts</div>
        <div class="tab">app.ts</div>
    </div>
    <input type="text" class="entry" placeholder="Search...">
    <div class="alert info">Extension installed</div>
    <div class="alert error">Build failed</div>
</div>
```

## Folder Structure

```
IDE/
├── html/        ← Demo HTML files (alert.html, button.html, etc.)
├── react/       ← React components (coming soon)
├── js/          ← JavaScript modules (tooltip.js, etc.)
└── components/  ← CSS + JS source
```
