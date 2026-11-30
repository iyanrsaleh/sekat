// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/checkbox.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function checkbox(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Checkbox — Gnumix Component Demo | Gnumix",
    description: "Demo Checkbox / Switch / Radio — Gnumix component.",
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
          </div>
          <h4>Switch</h4>
          <div>
            <label class="switch"><input type="checkbox"> Off</label>
            <label class="switch"><input type="checkbox" checked=""> On</label>
            <label class="switch"><input type="checkbox" disabled=""> Disabled</label>
          </div>
          <h4>Radio</h4>
          <div>
            <label class="radio"><input type="radio" name="radio-demo" checked=""> Option A</label>
            <label class="radio"><input type="radio" name="radio-demo"> Option B</label>
            <label class="radio"><input type="radio" name="radio-demo" disabled=""> Option C</label>
          </div>
        </div>
    `;
  });
}
