// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/avatar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function avatar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Avatar — Gnumix Component Demo | Gnumix",
    description: "Demo Avatar — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Avatar</h2>
          <h4>Sizes</h4>
          <div>
            <span class="avatar xsmall">U</span>
            <span class="avatar small">U</span>
            <span class="avatar medium">U</span>
            <span class="avatar large">U</span>
            <span class="avatar xlarge">U</span>
          </div>
          <h4>Initials</h4>
          <div>
            <span class="avatar small initials">AB</span>
            <span class="avatar medium initials">CD</span>
            <span class="avatar large initials">EF</span>
            <span class="avatar xlarge initials">GH</span>
          </div>
          <h4>Avatar Label</h4>
          <div class="avatar-label">
            <span class="avatar medium initials">JD</span>
            <div class="avatar-info">
              <div class="avatar-name">John Doe</div>
              <div class="avatar-desc">john@example.com</div>
            </div>
          </div>
        </div>
    `;
  });
}
