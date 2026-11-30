// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/select.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function select(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Select — IDE Demo | IDE",
    description: "Demo Select — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Select</h2><h4>Basic</h4><div><select class="select"><option>Select...</option><option>Option 1</option><option>Option 2</option><option>Option 3</option></select></div><h4>Disabled</h4><div><select class="select" disabled=""><option>Disabled</option></select></div></div>
    `;
  });
}
