// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/card.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function card(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Card — Gnumix Component Demo | Gnumix",
    description: "Demo Card — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Card</h2>
          <h4>Basic Card</h4>
          <div class="card">
            <h4>Card Title</h4>
            <p>This is a basic card with content.</p>
          </div>
          <h4>Activatable Card</h4>
          <div class="card activatable">
            <h4>Click Me</h4>
            <p>Hover to see activatable effect.</p>
          </div>
          <h4>Boxed List</h4>
          <div class="boxed-list">
            <div>
              <span>Setting 1</span>
              <label class="switch"><input type="checkbox" checked=""></label>
            </div>
            <div>
              <span>Setting 2</span>
              <label class="switch"><input type="checkbox"></label>
            </div>
          </div>
        </div>
    `;
  });
}
