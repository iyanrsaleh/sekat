// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/tabs.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function tabs(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Tabs — Fluen Component Demo | Macbook",
    description: "Demo Tabs / Accordion / Breadcrumb — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Tabs / Accordion / Breadcrumb</h2>

          <h4>Horizontal Tabs</h4>
          <div class="tabs">
            <div class="tab selected">Overview</div>
            <div class="tab">Details</div>
            <div class="tab">Settings</div>
            <div class="tab disabled">Disabled</div>
          </div>

          <h4>Vertical Tabs</h4>
          <div class="tabs-vertical">
            <div class="tab selected">General</div>
            <div class="tab">Advanced</div>
            <div class="tab">Security</div>
          </div>

          <h4>Accordion</h4>
          <div class="accordion">
            <div class="accordion-section expanded">
              <div class="accordion-header" onclick="this.parentElement.classList.toggle('expanded')">Section 1</div>
              <div class="accordion-body">Content for section 1 goes here.</div>
            </div>
            <div class="accordion-section">
              <div class="accordion-header" onclick="this.parentElement.classList.toggle('expanded')">Section 2</div>
              <div class="accordion-body">Content for section 2 goes here.</div>
            </div>
            <div class="accordion-section">
              <div class="accordion-header" onclick="this.parentElement.classList.toggle('expanded')">Section 3</div>
              <div class="accordion-body">Content for section 3 goes here.</div>
            </div>
          </div>

          <h4>Breadcrumb</h4>
          <div class="breadcrumb">
            <span class="breadcrumb-item">Home</span>
            <span class="breadcrumb-separator">›</span>
            <span class="breadcrumb-item">Documents</span>
            <span class="breadcrumb-separator">›</span>
            <span class="breadcrumb-item selected">Project</span>
          </div>
        </div>
    `;
  });
}
