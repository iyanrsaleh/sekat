// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/top-bar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function topBar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Top Bar — Fluen Component Demo | Macbook",
    description: "Demo Top Bar — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Top Bar</h2>

          <div>
            <h4>Basic Top Bar</h4>
            <div class="nx-top-bar">
              <div class="nx-window-controls">
                <span class="nx-window-control close"></span>
                <span class="nx-window-control minimize"></span>
                <span class="nx-window-control maximize"></span>
              </div>
              <div class="nx-top-bar-menu">
                <button class="nx-top-bar-menu-item">File</button>
                <button class="nx-top-bar-menu-item active">Edit</button>
                <button class="nx-top-bar-menu-item">View</button>
                <button class="nx-top-bar-menu-item">Help</button>
              </div>
              <span class="nx-toolbar-spacer"></span>
              <button class="nx-top-bar-btn">🔍</button>
              <button class="nx-top-bar-btn">⚙</button>
            </div>

            <h4>Top Bar with Tabs</h4>
            <div class="nx-top-bar">
              <div class="nx-window-controls">
                <span class="nx-window-control close"></span>
                <span class="nx-window-control minimize"></span>
                <span class="nx-window-control maximize"></span>
              </div>
              <div class="nx-top-bar-tabs">
                <button class="nx-top-bar-tab active">📄 index.html</button>
                <button class="nx-top-bar-tab">📄 style.css</button>
                <button class="nx-top-bar-tab">📄 app.js</button>
              </div>
              <button class="nx-top-bar-btn">＋</button>
            </div>

            <h4>Top Bar Centered</h4>
            <div class="nx-top-bar">
              <button class="nx-top-bar-btn">←</button>
              <button class="nx-top-bar-btn">→</button>
              <div class="nx-top-bar-center">
                <span>https://example.com</span>
              </div>
              <button class="nx-top-bar-btn">🔄</button>
              <button class="nx-top-bar-btn">☰</button>
            </div>
          </div>
        </div>
    `;
  });
}
