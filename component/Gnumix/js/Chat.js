// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/chat.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function chat(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Chat — Gnumix Component Demo | Gnumix",
    description: "Demo Chat — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Chat</h2>
          <div class="card">
            <div>
              <div>
                <span class="avatar small initials">U</span>
                <div>
                  <div>You</div>
                  <div>How do I create a button?</div>
                </div>
              </div>
              <div>
                <span class="avatar small initials">AI</span>
                <div>
                  <div>Assistant</div>
                  <div>
                    Use the <code>.button</code> class from the component library.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    `;
  });
}
