// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/context-menu.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function contextMenu(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Context Menu — IDE Demo | IDE",
    description: "Demo Context Menu — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Context Menu</h2><div class="nx-context-menu"><div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">✂</span><span class="nx-context-menu-item-text">Cut</span><span class="nx-context-menu-item-shortcut">Ctrl+X</span></div><div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📋</span><span class="nx-context-menu-item-text">Copy</span><span class="nx-context-menu-item-shortcut">Ctrl+C</span></div><div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📌</span><span class="nx-context-menu-item-text">Paste</span><span class="nx-context-menu-item-shortcut">Ctrl+V</span></div><div class="nx-context-menu-divider"></div><div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">🔄</span><span class="nx-context-menu-item-text">Refresh</span></div><div class="nx-context-menu-item disabled"><span class="nx-context-menu-item-icon">📦</span><span class="nx-context-menu-item-text">Archive</span></div></div></div>
    `;
  });
}
