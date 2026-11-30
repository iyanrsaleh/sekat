// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/menu.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function menu(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Menu — IDE Demo | IDE",
    description: "Demo Menu — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Menu</h2><h4>Popup Menu</h4><div class="nx-menu"><div class="nx-menu-label">Actions</div><div class="nx-menu-item"><span class="nx-menu-item-icon">📄</span><span class="nx-menu-item-text">New File</span><span class="nx-menu-item-shortcut">Ctrl+N</span></div><div class="nx-menu-item"><span class="nx-menu-item-icon">📂</span><span class="nx-menu-item-text">Open</span><span class="nx-menu-item-shortcut">Ctrl+O</span></div><div class="nx-menu-item"><span class="nx-menu-item-icon">💾</span><span class="nx-menu-item-text">Save</span><span class="nx-menu-item-shortcut">Ctrl+S</span></div><div class="nx-menu-divider"></div><div class="nx-menu-item selected"><span class="nx-menu-item-icon">⚙</span><span class="nx-menu-item-text">Settings</span></div><div class="nx-menu-item disabled"><span class="nx-menu-item-icon">🗑</span><span class="nx-menu-item-text">Delete</span></div></div></div>
    `;
  });
}
