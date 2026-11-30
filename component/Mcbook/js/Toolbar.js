// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/toolbar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function toolbar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Toolbar — Fluen Component Demo | Macbook",
    description: "Demo Toolbar — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Toolbar</h2>

          <h4>Basic Toolbar</h4>
          <div class="nx-toolbar">
            <button class="nx-toolbar-btn">📁</button>
            <button class="nx-toolbar-btn">💾</button>
            <button class="nx-toolbar-btn">📎</button>
            <span class="nx-toolbar-separator"></span>
            <button class="nx-toolbar-btn">✂</button>
            <button class="nx-toolbar-btn">📋</button>
            <button class="nx-toolbar-btn">🔍</button>
            <span class="nx-toolbar-spacer"></span>
            <span class="nx-toolbar-label">Document.txt</span>
          </div>

          <h4>Toolbar with Text Buttons</h4>
          <div class="nx-toolbar">
            <button class="nx-toolbar-btn text">New</button>
            <button class="nx-toolbar-btn text">Open</button>
            <button class="nx-toolbar-btn text">Save</button>
            <span class="nx-toolbar-separator"></span>
            <button class="nx-toolbar-btn text">Undo</button>
            <button class="nx-toolbar-btn text">Redo</button>
          </div>

          <h4>Toolbar with Search</h4>
          <div class="nx-toolbar">
            <button class="nx-toolbar-btn">☰</button>
            <span class="nx-toolbar-separator"></span>
            <div class="nx-toolbar-search">
              <span>🔍</span>
              <input type="text" placeholder="Search...">
            </div>
            <span class="nx-toolbar-spacer"></span>
            <button class="nx-toolbar-btn">🔔</button>
            <span class="avatar small initials">U</span>
          </div>
        </div>
    `;
  });
}
