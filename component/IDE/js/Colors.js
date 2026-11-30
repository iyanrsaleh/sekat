// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/colors.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function colors(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Colors — IDE Demo | IDE",
    description: "Demo Colors / Design Tokens — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Colors / Design Tokens</h2><h4>Brand</h4><div><div></div><div></div></div><h4>Neutral</h4><div><div></div><div></div><div></div><div></div></div><h4>Semantic</h4><div><div></div><div></div><div></div><div></div></div><h4>Border Radius</h4><div><div>sm</div><div>md</div><div>lg</div><div>xl</div></div></div>
    `;
  });
}
