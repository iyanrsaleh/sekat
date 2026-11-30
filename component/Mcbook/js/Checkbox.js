// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/checkbox.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function checkbox(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Checkbox — Fluen Component Demo | Macbook",
    description: "Demo Checkbox / Switch / Radio — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Checkbox / Switch / Radio</h2>

          <h4>Checkbox</h4>
          <div>
            <label class="checkbox"><input type="checkbox"> Default</label>
            <label class="checkbox"><input type="checkbox" checked=""> Checked</label>
            <label class="checkbox"><input type="checkbox" disabled=""> Disabled</label>
            <label class="checkbox"><input type="checkbox" checked="" disabled=""> Checked &amp; Disabled</label>
          </div>

          <h4>Switch</h4>
          <div>
            <label class="switch"><input type="checkbox"> Off</label>
            <label class="switch"><input type="checkbox" checked=""> On</label>
            <label class="switch"><input type="checkbox" disabled=""> Disabled</label>
          </div>

          <h4>Radio</h4>
          <div>
            <label class="checkbox"><input type="radio" name="radio-demo" checked=""> Option A</label>
            <label class="checkbox"><input type="radio" name="radio-demo"> Option B</label>
            <label class="checkbox"><input type="radio" name="radio-demo" disabled=""> Option C (Disabled)</label>
          </div>
        </div>
    `;
  });
}
