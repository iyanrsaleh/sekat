// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/context-menu.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function contextMenu(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Context Menu — Gnumix Component Demo | Gnumix",
    description: "Demo Context Menu — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Context Menu</h2>
          <div class="context-menu">
            <div class="ctx-item"><span class="ctx-icon">📄</span><span class="ctx-label">New File</span><span class="ctx-accelerator">Ctrl+N</span></div>
            <div class="ctx-item"><span class="ctx-icon">📂</span><span class="ctx-label">New Folder</span></div>
            <div class="ctx-separator"></div>
            <div class="ctx-item"><span class="ctx-icon">✂</span><span class="ctx-label">Cut</span><span class="ctx-accelerator">Ctrl+X</span></div>
            <div class="ctx-item"><span class="ctx-icon">📋</span><span class="ctx-label">Copy</span><span class="ctx-accelerator">Ctrl+C</span></div>
            <div class="ctx-item"><span class="ctx-icon">📌</span><span class="ctx-label">Paste</span><span class="ctx-accelerator">Ctrl+V</span></div>
            <div class="ctx-separator"></div>
            <div class="ctx-item"><span class="ctx-icon">🗑</span><span class="ctx-label">Delete</span><span class="ctx-accelerator">Del</span></div>
            <div class="ctx-item disabled"><span class="ctx-icon">📦</span><span class="ctx-label">Archive</span></div>
          </div>
        </div>
    `;
  });
}
