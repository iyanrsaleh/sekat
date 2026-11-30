// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/badge.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function badge(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Badge — Gnumix Component Demo | Gnumix",
    description: "Demo Badge — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Badge</h2>
          <h4>Default</h4>
          <div>
            <span class="badge">Default</span>
            <span class="badge orange">Accent</span>
            <span class="badge success">Success</span>
            <span class="badge warning">Warning</span>
            <span class="badge error">Error</span>
            <span class="badge info">Info</span>
          </div>
          <h4>Badge Dot</h4>
          <div>
            <span class="badge-dot"></span>
            <span class="badge-dot orange"></span>
            <span class="badge-dot success"></span>
            <span class="badge-dot warning"></span>
            <span class="badge-dot error"></span>
            <span class="badge-dot info"></span>
          </div>
          <h4>Badge Counter</h4>
          <div>
            <span class="badge-counter">3</span>
            <span class="badge-counter">24</span>
            <span class="badge-counter">99+</span>
          </div>
        </div>
    `;
  });
}
