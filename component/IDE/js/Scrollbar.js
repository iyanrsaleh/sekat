// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/scrollbar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function scrollbar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Scrollbar — IDE Demo | IDE",
    description: "Demo Scrollbar — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Scrollbar</h2><div><div>Item 1</div><div>Item 2</div><div>Item 3</div><div>Item 4</div><div>Item 5</div><div>Item 6</div><div>Item 7</div><div>Item 8</div><div>Item 9</div><div>Item 10</div></div></div>
    `;
  });
}
