// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/sidebar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function sidebar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Sidebar — Fluen Component Demo | Macbook",
    description: "Demo Sidebar — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Sidebar</h2>

          <h4>Navigation Sidebar</h4>
          <div class="navigation-sidebar">
            <div class="row selected">📁 Documents</div>
            <div class="row">📁 Pictures</div>
            <div class="row">📁 Music</div>
            <div class="row">📁 Videos</div>
            <div class="row">📁 Downloads</div>
            <div class="row">⚙ Settings</div>
          </div>
        </div>
    `;
  });
}
