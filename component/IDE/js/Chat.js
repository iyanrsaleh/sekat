// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/chat.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function chat(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Chat — IDE Demo | IDE",
    description: "Demo Chat — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Chat</h2><div class="card"><div><div><span class="avatar small initials">U</span><div><div>You</div><div>How do I create a button?</div></div></div><div><span class="avatar small">AI</span><div><div>Assistant</div><div>Use <code>.button</code> class.</div></div></div></div></div></div>
    `;
  });
}
