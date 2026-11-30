// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/toolbar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function toolbar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Toolbar — IDE Demo | IDE",
    description: "Demo Toolbar — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Toolbar</h2><h4>Basic</h4><div class="nx-toolbar"><button class="nx-toolbar-btn">📁</button><button class="nx-toolbar-btn">💾</button><span class="nx-toolbar-separator"></span><button class="nx-toolbar-btn">🔍</button><span class="nx-toolbar-spacer"></span><span class="nx-toolbar-label">Document.txt</span></div><h4>With Text Buttons</h4><div class="nx-toolbar"><button class="nx-toolbar-btn text">New</button><button class="nx-toolbar-btn text">Open</button><button class="nx-toolbar-btn text">Save</button><span class="nx-toolbar-separator"></span><button class="nx-toolbar-btn text">Undo</button></div></div>
    `;
  });
}
