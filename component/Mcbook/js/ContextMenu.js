// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/context-menu.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function contextMenu(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Context Menu — Fluen Component Demo | Macbook",
    description: "Demo Context Menu — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Context Menu</h2>

          <h4>Basic Context Menu</h4>
          <div class="nx-context-menu">
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📄</span><span class="nx-context-menu-item-text">New File</span><span class="nx-context-menu-item-shortcut">Ctrl+N</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📂</span><span class="nx-context-menu-item-text">New Folder</span></div>
            <div class="nx-context-menu-divider"></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">✂</span><span class="nx-context-menu-item-text">Cut</span><span class="nx-context-menu-item-shortcut">Ctrl+X</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📋</span><span class="nx-context-menu-item-text">Copy</span><span class="nx-context-menu-item-shortcut">Ctrl+C</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">📌</span><span class="nx-context-menu-item-text">Paste</span><span class="nx-context-menu-item-shortcut">Ctrl+V</span></div>
            <div class="nx-context-menu-divider"></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">🔄</span><span class="nx-context-menu-item-text">Rename</span><span class="nx-context-menu-item-shortcut">F2</span></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">🔗</span><span class="nx-context-menu-item-text">Copy Path</span></div>
            <div class="nx-context-menu-divider"></div>
            <div class="nx-context-menu-item"><span class="nx-context-menu-item-icon">🗑</span><span class="nx-context-menu-item-text">Delete</span><span class="nx-context-menu-item-shortcut">Del</span></div>
            <div class="nx-context-menu-item disabled"><span class="nx-context-menu-item-icon">📦</span><span class="nx-context-menu-item-text">Archive</span></div>
          </div>
        </div>
    `;
  });
}
