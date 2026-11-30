// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/file-manager.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function fileManager(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "File Manager — Gnumix Component Demo | Gnumix",
    description: "Demo File Manager — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>File Manager</h2>
          <div>
            <div class="navigation-sidebar">
              <div class="row selected">📁 Home</div>
              <div class="row">📁 Documents</div>
              <div class="row">📁 Downloads</div>
              <div class="row">📁 Pictures</div>
            </div>
            <div>
              <div>
                <button class="button flat">←</button>
                <button class="button flat">→</button>
                <button class="button flat">↑</button>
                <input type="search" class="search-input" placeholder="Search...">
              </div>
              <div>📁 <span>Projects</span></div>
              <div>📁 <span>Documents</span></div>
              <div>📄 <span>readme.md</span></div>
              <div>🖼 <span>screenshot.png</span></div>
            </div>
          </div>
        </div>
    `;
  });
}
