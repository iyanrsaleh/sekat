// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/dock.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function dock(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Dock — Gnumix Component Demo | Gnumix",
    description: "Demo Dock — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Dock</h2>
          <h4>Dock Items (Static Demo)</h4>
          <div>
            <div class="nx-dock-item active">📁</div>
            <div class="nx-dock-item">🔍</div>
            <div class="nx-dock-item">🔧</div>
            <div class="nx-dock-item">⚙</div>
          </div>
        </div>
    `;
  });
}
