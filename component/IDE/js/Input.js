// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/input.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function input(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Input — IDE Demo | IDE",
    description: "Demo Input / Entry — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Input / Entry</h2><h4>Basic</h4><div><input type="text" class="entry" placeholder="Type something..."></div><h4>Sizes</h4><div><input type="text" class="entry small" placeholder="Small"><input type="text" class="entry" placeholder="Default"><input type="text" class="entry large" placeholder="Large"></div><h4>States</h4><div><input type="text" class="entry" value="Normal"><input type="text" class="entry error" value="Error"><input type="text" class="entry warning" value="Warning"><input type="text" class="entry" value="Disabled" disabled=""></div><h4>Textarea</h4><div><textarea class="entry" placeholder="Write..." rows="4"></textarea></div></div>
    `;
  });
}
