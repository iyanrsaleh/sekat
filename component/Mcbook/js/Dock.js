// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/dock.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function dock(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Dock — Fluen Component Demo | Macbook",
    description: "Demo Dock — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Dock</h2>

          <h4>Basic Dock</h4>
          <div class="nx-dock">
            <div class="nx-dock-group">
              <div class="nx-dock-group-label">Workspace</div>
              <div class="nx-dock-item active"><span class="nx-dock-item-icon">📁</span><span class="nx-dock-item-text">Explorer</span></div>
              <div class="nx-dock-item"><span class="nx-dock-item-icon">🔍</span><span class="nx-dock-item-text">Search</span></div>
              <div class="nx-dock-item"><span class="nx-dock-item-icon">🔀</span><span class="nx-dock-item-text">Source Control</span><span class="nx-dock-item-badge">3</span></div>
              <div class="nx-dock-item"><span class="nx-dock-item-icon">🐛</span><span class="nx-dock-item-text">Debug</span></div>
            </div>
            <div class="nx-dock-divider"></div>
            <div class="nx-dock-group">
              <div class="nx-dock-group-label">Panels</div>
              <div class="nx-dock-item"><span class="nx-dock-item-icon">📦</span><span class="nx-dock-item-text">Extensions</span></div>
              <div class="nx-dock-item"><span class="nx-dock-item-icon">⚙</span><span class="nx-dock-item-text">Settings</span></div>
            </div>
          </div>
        </div>
    `;
  });
}
