// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/badge.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function badge(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Badge — Fluen Component Demo | Macbook",
    description: "Demo Badge — Macbook component.",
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

          <h4>Sizes</h4>
          <div>
            <span class="badge small">Small</span>
            <span class="badge">Default</span>
            <span class="badge large">Large</span>
          </div>

          <h4>Outline</h4>
          <div>
            <span class="badge outline">Outline</span>
            <span class="badge outline orange">Accent</span>
            <span class="badge outline success">Success</span>
            <span class="badge outline warning">Warning</span>
            <span class="badge outline error">Error</span>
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
