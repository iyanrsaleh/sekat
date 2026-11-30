// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Gnumix/html/chatgpt.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function chatgpt(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "ChatGPT — Gnumix Component Demo | Gnumix",
    description: "Demo ChatGPT-style Chat — Gnumix component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>ChatGPT-style Chat</h2>
          <div class="card">
            <div>
              <div>
                <div>
                  <div>Write a haiku about coding</div>
                </div>
                <span class="avatar small initials">U</span>
              </div>
              <div>
                <span class="avatar small initials">✦</span>
                <div>
                  <p>Here's a haiku about coding:</p>
                  <p>Lines of code flow soft<br>Bugs appear at midnight's glow<br>Coffee saves the day</p>
                </div>
              </div>
              <div>
                <input type="text" class="entry" placeholder="Message...">
                <button class="suggested-action">↑</button>
              </div>
            </div>
          </div>
        </div>
    `;
  });
}
