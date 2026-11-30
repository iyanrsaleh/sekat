// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/menu.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function menu(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Menu — Gnumix Component Demo | Gnumix",
    description: "Demo Menu — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Menu</h2>
          <h4>Popup Menu</h4>
          <div class="menu">
            <div class="menu-item"><span class="icon">📄</span>New File</div>
            <div class="menu-item"><span class="icon">📂</span>Open File</div>
            <div class="menu-item"><span class="icon">💾</span>Save</div>
            <div class="menu-separator"></div>
            <div class="menu-item"><span class="icon">⚙</span>Settings</div>
            <div class="menu-item"><span class="icon">❓</span>Help</div>
          </div>
          <h4>Context Menu</h4>
          <div class="context-menu">
            <div class="ctx-item"><span class="ctx-icon">✂</span><span class="ctx-label">Cut</span><span class="ctx-accelerator">Ctrl+X</span></div>
            <div class="ctx-item"><span class="ctx-icon">📋</span><span class="ctx-label">Copy</span><span class="ctx-accelerator">Ctrl+C</span></div>
            <div class="ctx-item"><span class="ctx-icon">📌</span><span class="ctx-label">Paste</span><span class="ctx-accelerator">Ctrl+V</span></div>
            <div class="ctx-separator"></div>
            <div class="ctx-item"><span class="ctx-icon">🔄</span><span class="ctx-label">Refresh</span></div>
          </div>
        </div>
    `;
  });
}
