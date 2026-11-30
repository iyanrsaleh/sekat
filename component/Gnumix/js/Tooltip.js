// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/tooltip.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function tooltip(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Tooltip — Gnumix | Gnumix",
    description: "Demo Tooltip — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <h2>Tooltip</h2>
        <div class="row">
          <button class="button" data-tooltip="Tooltip at top">Top</button>
          <button class="button" data-tooltip="Tooltip at bottom" data-tooltip-position="bottom">Bottom</button>
          <button class="button" data-tooltip="Tooltip at left" data-tooltip-position="left">Left</button>
          <button class="button" data-tooltip="Tooltip at right" data-tooltip-position="right">Right</button>
        </div>
        <div class="row">
          <span data-tooltip="Text tooltip">Hover text</span>
        </div>
    `;
  });
}
