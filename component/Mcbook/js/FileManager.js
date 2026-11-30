// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/file-manager.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function fileManager(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "File Manager — Fluen Component Demo | Macbook",
    description: "Demo File Manager — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>File Manager</h2>

          <div>
            <!-- Sidebar -->
            <div class="navigation-sidebar">
              <div class="row selected">📁 Home</div>
              <div class="row">📁 Documents</div>
              <div class="row">📁 Downloads</div>
              <div class="row">📁 Pictures</div>
              <div class="row">📁 Music</div>
              <div class="row">📁 Videos</div>
            </div>
            <!-- Main content -->
            <div>
              <!-- Toolbar -->
              <div class="nx-toolbar">
                <button class="nx-toolbar-btn">←</button>
                <button class="nx-toolbar-btn">→</button>
                <button class="nx-toolbar-btn">↑</button>
                <span class="nx-toolbar-separator"></span>
                <div class="nx-toolbar-search">
                  <span>🔍</span>
                  <input type="text" placeholder="Search...">
                </div>
              </div>
              <!-- File list -->
              <div>
                <div onmouseover="this.style.background='var(--neutral-background-3)'" onmouseout="this.style.background='transparent'">
                  <span>📁</span><span>Projects</span>
                  <span>Dec 15</span>
                </div>
                <div onmouseover="this.style.background='var(--neutral-background-3)'" onmouseout="this.style.background='transparent'">
                  <span>📁</span><span>Documents</span>
                  <span>Dec 14</span>
                </div>
                <div onmouseover="this.style.background='var(--neutral-background-3)'" onmouseout="this.style.background='transparent'">
                  <span>📄</span><span>readme.md</span>
                  <span>2 KB</span>
                </div>
                <div onmouseover="this.style.background='var(--neutral-background-3)'" onmouseout="this.style.background='transparent'">
                  <span>🖼</span><span>screenshot.png</span>
                  <span>480 KB</span>
                </div>
                <div onmouseover="this.style.background='var(--neutral-background-3)'" onmouseout="this.style.background='transparent'">
                  <span>📦</span><span>archive.zip</span>
                  <span>12 MB</span>
                </div>
              </div>
            </div>
          </div>
        </div>
    `;
  });
}
