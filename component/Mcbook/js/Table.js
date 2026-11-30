// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/table.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function table(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Table — Fluen Component Demo | Macbook",
    description: "Demo Table — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Table</h2>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>John Doe</td>
                <td>Developer</td>
                <td><span class="badge success">Active</span></td>
                <td><button class="button small">Edit</button></td>
              </tr>
              <tr>
                <td>Jane Smith</td>
                <td>Designer</td>
                <td><span class="badge info">Away</span></td>
                <td><button class="button small">Edit</button></td>
              </tr>
              <tr>
                <td>Bob Wilson</td>
                <td>Manager</td>
                <td><span class="badge warning">Busy</span></td>
                <td><button class="button small">Edit</button></td>
              </tr>
            </tbody>
          </table>
        </div>
    `;
  });
}
