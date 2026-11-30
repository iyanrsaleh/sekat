// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/input.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function input(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Input — Fluen Component Demo | Macbook",
    description: "Demo Input / Entry — Macbook component.",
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
            <input type="text" class="entry" value="Read-only" readonly="">
          </div>

          <h4>Textarea</h4>
          <div>
            <textarea class="entry" placeholder="Write a message..." rows="4"></textarea>
          </div>

          <h4>Monospace</h4>
          <div>
            <input type="text" class="entry monospace" value="console.log('Hello');" placeholder="Code input">
          </div>

          <h4>Color Picker</h4>
          <div>
            <input type="color" value="#0f5eba">
          </div>
        </div>
    `;
  });
}
