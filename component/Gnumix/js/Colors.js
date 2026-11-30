// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/colors.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function colors(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Colors — Gnumix Component Demo | Gnumix",
    description: "Demo Colors / Design Tokens — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Colors / Design Tokens</h2>
          <h4>Brand / Accent</h4>
          <div>
            <div title="Accent"></div>
            <div title="Ubuntu Orange"></div>
          </div>
          <h4>Semantic</h4>
          <div>
            <div title="Success"></div>
            <div title="Warning"></div>
            <div title="Error"></div>
          </div>
          <h4>Window</h4>
          <div>
            <div title="Window BG"></div>
            <div title="View BG"></div>
            <div title="Panel BG"></div>
          </div>
        </div>
    `;
  });
}
