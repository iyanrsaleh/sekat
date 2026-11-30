// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/alert.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function alert(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Alert — Macbook | Macbook",
    description: "Demo Alert — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <h2>Alert</h2>
        <div class="alert alert-info"><span class="alert-icon">ℹ️</span><div><strong>Info</strong><br>This is an informational alert.</div></div>
        <div class="alert alert-success"><span class="alert-icon">✅</span><div><strong>Success</strong><br>Changes saved successfully.</div></div>
        <div class="alert alert-warning"><span class="alert-icon">⚠️</span><div><strong>Warning</strong><br>Please review your input.</div></div>
        <div class="alert alert-error"><span class="alert-icon">❌</span><div><strong>Error</strong><br>Something went wrong.</div></div>
    `;
  });
}
