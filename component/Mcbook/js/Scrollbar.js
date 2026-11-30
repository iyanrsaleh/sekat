// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/scrollbar.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function scrollbar(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Scrollbar — Fluen Component Demo | Macbook",
    description: "Demo Scrollbar — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Scrollbar</h2>

          <p>Scroll the containers below to see the custom scrollbar styling.</p>

          <h4>Light Theme Scrollbar</h4>
          <div>
            <div>Item 1</div>
            <div>Item 2</div>
            <div>Item 3</div>
            <div>Item 4</div>
            <div>Item 5</div>
            <div>Item 6</div>
            <div>Item 7</div>
            <div>Item 8</div>
            <div>Item 9</div>
            <div>Item 10</div>
          </div>

          <h4>Dark Theme Scrollbar</h4>
          <div class="nx-workbench nx-components-theme-dark">
            <div>Item 1</div>
            <div>Item 2</div>
            <div>Item 3</div>
            <div>Item 4</div>
            <div>Item 5</div>
            <div>Item 6</div>
            <div>Item 7</div>
            <div>Item 8</div>
            <div>Item 9</div>
            <div>Item 10</div>
          </div>
        </div>
    `;
  });
}
