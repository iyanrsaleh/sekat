// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/typography.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function typography(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Typography — Gnumix Component Demo | Gnumix",
    description: "Demo Typography — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Typography</h2>
          <h4>Headings</h4>
          <div>
            <p class="heading">Heading 1</p>
            <p class="heading">Heading 2</p>
            <p class="heading">Heading 3</p>
            <p class="heading">Heading 4</p>
          </div>
          <h4>Body</h4>
          <div>
            <p class="body">Body — Regular paragraph text for general content.</p>
            <p class="caption">Caption — Smaller text for secondary content.</p>
          </div>
          <h4>Monospace</h4>
          <div>
            <code class="monospace">console.log('hello')</code>
          </div>
        </div>
    `;
  });
}
