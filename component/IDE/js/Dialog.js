// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/dialog.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function dialog(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Dialog — IDE Demo | IDE",
    description: "Demo Dialog / Toast / Progress / Spinner / Tooltip — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Dialog / Toast / Progress / Spinner / Tooltip</h2><h4>Toast</h4><div class="toast"><div><div class="toast-title">Changes saved</div><div class="toast-message">Settings updated.</div></div></div><h4>Progress</h4><div><div class="progress"><div class="progress-bar"></div></div></div><h4>Spinner</h4><div><span class="spinner"></span><span>Loading...</span></div><h4>Tooltip</h4><div><button class="button" data-tooltip="Tooltip text">Hover me</button><button class="suggested-action" data-tooltip="Save">Save</button></div><h4>Dialog (Static)</h4><div class="dialog-overlay"><div class="dialog"><h3>Dialog Title</h3><p>Dialog demo.</p><div><button class="button">Cancel</button><button class="suggested-action">OK</button></div></div></div></div>
    `;
  });
}
