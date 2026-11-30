// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/avatar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function avatar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Avatar — Fluen Component Demo | Macbook",
    description: "Demo Avatar — Macbook component.",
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

          <h4>With Image</h4>
          <div>
            <span class="avatar medium"><img src="https://i.pravatar.cc/32" alt="Avatar"></span>
            <span class="avatar large"><img src="https://i.pravatar.cc/40" alt="Avatar"></span>
            <span class="avatar xlarge"><img src="https://i.pravatar.cc/56" alt="Avatar"></span>
          </div>

          <h4>Avatar Label</h4>
          <div>
            <div class="avatar-label">
              <span class="avatar medium initials">JD</span>
              <div class="avatar-info">
                <div class="avatar-name">John Doe</div>
                <div class="avatar-desc">john@example.com</div>
              </div>
            </div>
            <div class="avatar-label">
              <span class="avatar large"><img src="https://i.pravatar.cc/40" alt="Avatar"></span>
              <div class="avatar-info">
                <div class="avatar-name">Jane Smith</div>
                <div class="avatar-desc">jane@example.com · Online</div>
              </div>
            </div>
          </div>
        </div>
    `;
  });
}
