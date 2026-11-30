// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/chatgpt.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function chatgpt(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "ChatGPT — IDE Demo | IDE",
    description: "Demo ChatGPT Style — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>ChatGPT Style</h2><div class="card"><div><div><div>Write a haiku about coding</div><span class="avatar small initials">U</span></div><div><span class="avatar small">✦</span><div><p>Here's a haiku:</p><p>Lines of code flow soft<br>Bugs appear at midnight's glow<br>Coffee saves the day</p></div></div><div><input type="text" class="entry" placeholder="Message..."><button class="suggested-action">↑</button></div></div></div></div>
    `;
  });
}
