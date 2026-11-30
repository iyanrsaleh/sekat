// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/theme.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function theme(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Theme — IDE Demo | IDE",
    description: "Demo Theme — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Theme</h2><h4>Light Theme</h4><div><div class="card"><p>Light card</p></div><button class="suggested-action">Primary</button><button class="button">Default</button></div><h4>Dark Theme</h4><div class="nx-workbench nx-components-theme-dark"><div><div class="card"><p>Dark card</p></div><button class="suggested-action">Primary</button><button class="button">Default</button></div></div></div>
    `;
  });
}
