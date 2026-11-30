// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/linked.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function linked(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Linked — Fluen Component Demo | Macbook",
    description: "Demo Linked (Segmented Buttons) — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Linked (Segmented Buttons)</h2>

          <h4>Basic Linked</h4>
          <div class="linked">
            <button class="button">Left</button>
            <button class="button">Center</button>
            <button class="button">Right</button>
          </div>

          <h4>Linked Primary</h4>
          <div class="linked">
            <button class="button suggested-action">Option A</button>
            <button class="button">Option B</button>
            <button class="button">Option C</button>
          </div>

          <h4>Linked with Icons</h4>
          <div class="linked">
            <button class="button">📋 List</button>
            <button class="button">📊 Grid</button>
            <button class="button">🗂 Cards</button>
          </div>

          <h4>Input + Button</h4>
          <div class="linked">
            <input type="text" class="entry" placeholder="Enter value...">
            <button class="button">Go</button>
          </div>

          <h4>Select + Button</h4>
          <div class="linked">
            <select class="select">
              <option>Option 1</option>
              <option>Option 2</option>
              <option>Option 3</option>
            </select>
            <button class="button">Apply</button>
          </div>
        </div>
    `;
  });
}
