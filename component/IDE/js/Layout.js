// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/layout.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function layout(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Layout — IDE Demo | IDE",
    description: "Demo Layout / Search / StatusBar — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Layout / Search / StatusBar</h2><h4>Search</h4><div><div class="search"><input type="search" class="search-input" placeholder="Search files..."></div></div><h4>Status Bar</h4><div class="statusbar"><div><span>📄 main.js</span><span>Ln 42</span></div><div><span>UTF-8</span><span>JS</span></div></div></div>
    `;
  });
}
