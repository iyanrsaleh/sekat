// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/linked.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function linked(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Linked — IDE Demo | IDE",
    description: "Demo Linked (Segmented) — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Linked (Segmented)</h2><h4>Basic</h4><div class="linked"><button class="button">Left</button><button class="button">Center</button><button class="button">Right</button></div><h4>With Icons</h4><div class="linked"><button class="button">📋 List</button><button class="button">📊 Grid</button><button class="button">🗂 Cards</button></div><h4>Input + Button</h4><div class="linked"><input type="text" class="entry" placeholder="Enter value..."><button class="button">Go</button></div></div>
    `;
  });
}
