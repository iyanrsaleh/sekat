// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/slider.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function slider(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Slider — Gnumix Component Demo | Gnumix",
    description: "Demo Slider — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Slider</h2>
          <h4>Basic</h4>
          <div>
            <input type="range" min="0" max="100" value="50">
          </div>
          <h4>Slider Row</h4>
          <div>
            <div class="slider-row">
              <input type="range" min="0" max="100" value="70">
              <span class="slider-value">70%</span>
            </div>
          </div>
          <h4>Disabled</h4>
          <div>
            <input type="range" min="0" max="100" value="50" disabled="">
          </div>
        </div>
    `;
  });
}
