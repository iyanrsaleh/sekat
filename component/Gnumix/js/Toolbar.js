// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/toolbar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function toolbar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Toolbar — Gnumix Component Demo | Gnumix",
    description: "Demo Toolbar — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Toolbar</h2>
          <h4>Basic Toolbar</h4>
          <div class="toolbar">
            <button class="button flat">📁</button>
            <button class="button flat">💾</button>
            <button class="button flat">📎</button>
            <span class="spacer"></span>
            <button class="button flat">🔍</button>
          </div>
          <h4>Toolbar with Text Buttons</h4>
          <div class="toolbar">
            <button class="button flat">New</button>
            <button class="button flat">Open</button>
            <button class="button flat">Save</button>
            <span class="spacer"></span>
            <button class="button flat">Undo</button>
            <button class="button flat">Redo</button>
          </div>
        </div>
    `;
  });
}
