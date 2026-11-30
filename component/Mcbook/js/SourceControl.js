// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/sourceControl.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function sourceControl(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Source Control — Fluen Component Demo | Macbook",
    description: "Demo Source Control — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Source Control</h2>

          <div>
            <!-- Commit message -->
            <div>
              <input type="text" class="entry" placeholder="Commit message...">
              <div>
                <button class="suggested-action">Commit</button>
                <button class="button">Push</button>
              </div>
            </div>

            <!-- Changed files -->
            <div class="boxed-list">
              <div>
                <span class="badge success">M</span>
                <span>src/index.js</span>
                <button class="button small flat">Discard</button>
              </div>
              <div>
                <span class="badge warning">A</span>
                <span>src/utils.js</span>
                <button class="button small flat">Discard</button>
              </div>
              <div>
                <span class="badge error">D</span>
                <span>src/old-file.js</span>
                <button class="button small flat">Restore</button>
              </div>
            </div>
          </div>
        </div>
    `;
  });
}
