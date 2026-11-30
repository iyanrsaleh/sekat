// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/button.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function button(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Button — Gnumix Component Demo | Gnumix",
    description: "Demo Button — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Button</h2>
          <h4>Default</h4>
          <div>
            <button class="button">Default</button>
            <button class="suggested-action">Primary</button>
            <button class="destructive-action">Danger</button>
            <button class="orange-action">Orange</button>
            <button class="flat">Flat</button>
            <button class="raised">Raised</button>
          </div>
          <h4>Sizes</h4>
          <div>
            <button class="button small">Small</button>
            <button class="button">Default</button>
            <button class="button large">Large</button>
          </div>
          <h4>Pill</h4>
          <div>
            <button class="button pill">Pill Button</button>
            <button class="suggested-action pill">Pill Primary</button>
          </div>
          <h4>Circular</h4>
          <div>
            <button class="circular">＋</button>
            <button class="circular">⚙</button>
            <button class="icon-button">☰</button>
          </div>
          <h4>Linked (Segmented)</h4>
          <div class="linked">
            <button class="button">Left</button>
            <button class="button">Center</button>
            <button class="button">Right</button>
          </div>
          <h4>Disabled</h4>
          <div>
            <button class="button" disabled="">Default</button>
            <button class="suggested-action" disabled="">Primary</button>
            <button class="destructive-action" disabled="">Danger</button>
          </div>
        </div>
    `;
  });
}
