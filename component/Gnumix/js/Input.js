// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/input.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function input(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Input — Gnumix Component Demo | Gnumix",
    description: "Demo Input / Entry — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Input / Entry</h2>
          <h4>Basic</h4>
          <div>
            <input type="text" class="entry" placeholder="Type something...">
          </div>
          <h4>Sizes</h4>
          <div>
            <input type="text" class="entry small" placeholder="Small input">
            <input type="text" class="entry" placeholder="Default input">
            <input type="text" class="entry large" placeholder="Large input">
          </div>
          <h4>States</h4>
          <div>
            <input type="text" class="entry" value="Normal">
            <input type="text" class="entry error" value="Error state">
            <input type="text" class="entry warning" value="Warning state">
            <input type="text" class="entry" value="Disabled" disabled="">
          </div>
          <h4>Textarea</h4>
          <div>
            <textarea class="entry" placeholder="Write a message..." rows="4"></textarea>
          </div>
        </div>
    `;
  });
}
