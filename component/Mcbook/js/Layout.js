// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/layout.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function layout(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Layout — Fluen Component Demo | Macbook",
    description: "Demo Layout / Search / StatusBar — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Layout / Search / StatusBar</h2>

          <h4>Search Input</h4>
          <div>
            <div class="search">
              <span>🔍</span>
              <input type="search" class="search-input" placeholder="Search files...">
            </div>
          </div>

          <h4>Status Bar</h4>
          <div class="statusbar">
            <div>
              <span>📄 main.js</span>
              <span>Ln 42, Col 12</span>
            </div>
            <div>
              <span>UTF-8</span>
              <span>JavaScript</span>
              <span><span class="badge-dot success"></span> Connected</span>
            </div>
          </div>
        </div>
    `;
  });
}
