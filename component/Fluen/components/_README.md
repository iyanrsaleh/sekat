# Fluen — Nexa Default Design System Component CSS

> Framework: **Nexa** default style classes
> Accent: `#0f5eba` (Nexa Blue)
> Window: `#f5f5f5` | Border: `#e0e0e0`

## 📁 File Structure

```
components/
├── _README.md          ← Dokumen ini
├── index.css           ← Master import (semua komponen)
├── colors.css          ← CSS Variables (accent #0f5eba, window, border, dark mode)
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
├── top-bar.css         ← #top-bar (panel)
├── dock.css            ← #dock-container, .nx-dock-item
├── avatar.css          ← .avatar (+ sizes, initials, .avatar-label)
├── badge.css           ← .badge (+ colors, sizes, outline, .badge-dot, .badge-counter)
├── file-manager.css    ← .nx-fm-app (file manager)
├── scrollbar.css       ← ::-webkit-scrollbar (thin, Nexa blue, dark variant)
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
| Top bar | `#top-bar` |
| Dock | `#dock-container > #dock > .nx-dock-item` |

## Font

- `--nx-font-sans` → Segoe UI Variable / Segoe UI
- `--nx-font-mono` → Cascadia Mono / Consolas

## CSS Variables — Nexa Default (warna)

```css
/* Accent */
--accent-bg-color: #0f5eba
--accent-fg-color: #ffffff
--accent-color: #0f5eba

/* Semantic */
--success-bg-color: #0f7b0f
--warning-bg-color: #9a6700
--error-bg-color: #d1242f

/* Window */
--window-bg-color: #f5f5f5
--window-fg-color: #242424
--view-bg-color: #ffffff
--view-fg-color: #242424
--border-color: #e0e0e0
--border-radius: 6px

/* Panel/Dark */
--panel-bg: #1a1a1a
--panel-fg: #ffffff
```

## 🔧 Cara Pakai

Semua class harus discope dengan `.nx-workbench`:

```html
<div class="nx-workbench">
    <button class="suggested-action">Simpan</button>
    <label class="checkbox"><input type="checkbox" checked> Ingat saya</label>
    <div class="tabs">
        <div class="tab selected">Tab 1</div>
        <div class="tab">Tab 2</div>
    </div>
    <input type="text" class="entry" placeholder="Nama...">
    <div class="alert info">Info message</div>
    <div class="alert success">Berhasil!</div>
</div>
```

## Folder Structure

```
Fluen/
├── html/        ← Demo HTML files (alert.html, button.html, etc.)
├── react/       ← React components (coming soon)
├── js/          ← JavaScript modules (tooltip.js, etc.)
└── components/  ← CSS + JS source
```
