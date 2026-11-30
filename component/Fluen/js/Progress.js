// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Fluen/html/progress.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function progress(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Progress — Fluen | Fluen",
    description: "Demo Progress — Fluen component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <h2>Progress</h2>

        <div class="section">
        <h3>Progress Bar</h3>
        <div class="progress"><div class="progress-bar"></div></div>
        </div>

        <div class="section">
        <h3>Sizes</h3>
        <div class="progress progress-sm"><div class="progress-bar"></div></div>
        <div class="progress"><div class="progress-bar"></div></div>
        <div class="progress progress-lg"><div class="progress-bar"></div></div>
        </div>

        <div class="section">
        <h3>Variants</h3>
        <div class="progress"><div class="progress-bar progress-bar-success"></div></div>
        <div class="progress"><div class="progress-bar progress-bar-warning"></div></div>
        <div class="progress"><div class="progress-bar progress-bar-error"></div></div>
        </div>

        <div class="section">
        <h3>Indeterminate</h3>
        <div class="progress progress-indeterminate"><div class="progress-bar"></div></div>
        </div>

        <div class="section">
        <h3>With Label</h3>
        <div class="progress-group">
          <div class="progress-label"><span>Uploading...</span><span>60%</span></div>
          <div class="progress"><div class="progress-bar"></div></div>
        </div>
        </div>

        <div class="section">
        <h3>Spinner</h3>
        <div>
          <div class="spinner spinner-sm"></div>
          <div class="spinner"></div>
          <div class="spinner spinner-lg"></div>
          <div class="spinner spinner-success"></div>
          <div class="spinner spinner-warning"></div>
          <div class="spinner spinner-error"></div>
        </div>
        </div>

        <div class="section">
        <h3>Circular Progress</h3>
        <div>
          <div class="circular-progress"><svg width="48" height="48"><circle class="track" cx="24" cy="24" r="20"></circle><circle class="fill" cx="24" cy="24" r="20" stroke-dasharray="125.6" stroke-dashoffset="50"></circle></svg><span class="value">60%</span></div>
          <div class="circular-progress"><svg width="48" height="48"><circle class="track" cx="24" cy="24" r="20"></circle><circle class="fill" cx="24" cy="24" r="20" stroke-dasharray="125.6" stroke-dashoffset="25"></circle></svg><span class="value">80%</span></div>
        </div>
        </div>
    `;
  });
}
