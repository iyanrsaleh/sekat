// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/menu.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function menu(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Menu — Fluen Component Demo | Macbook",
    description: "Demo Menu — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Menu</h2>

          <h4>Basic Menu</h4>
          <div class="nx-menu">
            <div class="nx-menu-label">Actions</div>
            <div class="nx-menu-item"><span class="nx-menu-item-icon">📄</span><span class="nx-menu-item-text">New File</span><span class="nx-menu-item-shortcut">Ctrl+N</span></div>
            <div class="nx-menu-item"><span class="nx-menu-item-icon">📂</span><span class="nx-menu-item-text">Open File</span><span class="nx-menu-item-shortcut">Ctrl+O</span></div>
            <div class="nx-menu-item"><span class="nx-menu-item-icon">💾</span><span class="nx-menu-item-text">Save</span><span class="nx-menu-item-shortcut">Ctrl+S</span></div>
            <div class="nx-menu-divider"></div>
            <div class="nx-menu-item selected"><span class="nx-menu-item-icon">⚙</span><span class="nx-menu-item-text">Settings</span></div>
            <div class="nx-menu-item"><span class="nx-menu-item-icon">❓</span><span class="nx-menu-item-text">Help</span></div>
            <div class="nx-menu-divider"></div>
            <div class="nx-menu-item disabled"><span class="nx-menu-item-icon">🗑</span><span class="nx-menu-item-text">Delete</span></div>
          </div>

          <h4>Context Menu (Static Demo)</h4>
          <div class="nx-context-menu">
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">✂</span><span class="nx-context-menu-item-text">Cut</span><span class="nx-context-menu-item-shortcut">Ctrl+X</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📋</span><span class="nx-context-menu-item-text">Copy</span><span class="nx-context-menu-item-shortcut">Ctrl+C</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📌</span><span class="nx-context-menu-item-text">Paste</span><span class="nx-context-menu-item-shortcut">Ctrl+V</span></div>
            <div class="nx-context-menu-divider"></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">🔄</span><span class="nx-context-menu-item-text">Refresh</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">☰</span><span class="nx-context-menu-item-text">More options</span><span class="nx-context-menu-item-submenu"></span></div>
          </div>
        </div>
    `;
  });
}
