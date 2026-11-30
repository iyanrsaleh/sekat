// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/chat.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function chat(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Chat — Fluen Component Demo | Macbook",
    description: "Demo Chat — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Chat</h2>

          <div class="card">
            <div>
              <!-- User message -->
              <div>
                <span class="avatar small initials">U</span>
                <div>
                  <div>You</div>
                  <div>How do I create a button in CSS?</div>
                </div>
              </div>
              <!-- AI message -->
              <div>
                <span class="avatar small">AI</span>
                <div>
                  <div>Assistant</div>
                  <div>
                    To create a button in CSS, you can use the <span class="nx-code">.button</span> class from the Fluen component library. Here's an example:<br><br>
                    <code>&lt;button class="button"&gt;Click me&lt;/button&gt;</code>
                  </div>
                </div>
              </div>
              <!-- User follow-up -->
              <div>
                <span class="avatar small initials">U</span>
                <div>
                  <div>You</div>
                  <div>Thanks! What about primary buttons?</div>
                </div>
              </div>
            </div>
          </div>
        </div>
    `;
  });
}
