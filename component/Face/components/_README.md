# Face — Facebook / Meta Design System Component CSS

> Framework: **Facebook / Meta** style classes
> Accent: `#1877F2` (Facebook Blue)
> Background: `#f0f2f5` | Border: `#dadde1`

## 📁 File Structure

```
components/
├── _README.md          ← Dokumen ini
├── index.css           ← Master import (semua komponen)
├── colors.css          ← CSS Variables (accent #1877F2, bg #f0f2f5, dark mode)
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
├── top-bar.css         ← #top-bar (white, shadow)
├── dock.css            ← #dock-container, .nx-dock-item
├── avatar.css          ← .avatar (+ sizes, initials, .avatar-label)
├── badge.css           ← .badge (+ colors, sizes, outline, .badge-dot, .badge-counter)
├── file-manager.css    ← .nx-fm-app (file manager)
├── scrollbar.css       ← ::-webkit-scrollbar (thin, Facebook blue, dark variant)
├── slider.css          ← input[type=range], .slider-row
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
| Top bar | `#top-bar` (white, round buttons) |
| Dock | `#dock-container > #dock > .nx-dock-item` |

## Font

- `--nx-font-sans` → Helvetica, Arial, sans-serif
- `--nx-font-mono` → Menlo, Monaco, monospace

## CSS Variables — Facebook / Meta (warna)

```css
/* Accent */
--accent-bg-color: #1877F2
--accent-fg-color: #ffffff
--accent-color: #1877F2

/* Semantic */
--success-bg-color: #42b72a
--warning-bg-color: #f7b928
--error-bg-color: #fa3e3e

/* Window */
--window-bg-color: #f0f2f5
--window-fg-color: #050505
--view-bg-color: #ffffff
--view-fg-color: #050505
--border-color: #dadde1
--border-radius: 8px

/* Panel/Dark */
--panel-bg: #242526
--panel-fg: #e4e6eb
```

## 🔧 Cara Pakai

Semua class harus discope dengan `.nx-workbench`:

```html
<div class="nx-workbench">
    <button class="suggested-action">Post</button>
    <label class="checkbox"><input type="checkbox" checked> Remember me</label>
    <div class="tabs">
        <div class="tab selected">Posts</div>
        <div class="tab">About</div>
    </div>
    <input type="text" class="entry" placeholder="What's on your mind?">
    <div class="alert info">New notification</div>
    <div class="alert success">Posted successfully!</div>
</div>
```

## Folder Structure

```
Face/
├── html/        ← Demo HTML files (alert.html, button.html, etc.)
├── react/       ← React components (coming soon)
├── js/          ← JavaScript modules (tooltip.js, etc.)
└── components/  ← CSS + JS source
```
