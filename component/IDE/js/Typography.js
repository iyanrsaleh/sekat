// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/IDE/html/typography.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function typography(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Typography — IDE Demo | IDE",
    description: "Demo Typography — IDE component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench"><h2>Typography</h2><h4>Headings</h4><div><p class="nx-heading-1">Heading 1</p><p class="nx-heading-2">Heading 2</p><p class="nx-heading-3">Heading 3</p><p class="nx-heading-4">Heading 4</p></div><h4>Body</h4><div><p class="nx-body-1">Body 1 — Regular text.</p><p class="nx-body-2">Body 2 — Smaller text.</p></div><h4>Caption</h4><div><p class="nx-caption-1">Caption 1</p><p class="nx-caption-2">Caption 2</p></div><h4>Code</h4><div><span class="nx-code">console.log('hello')</span></div><h4>Link</h4><div><a href="#" class="nx-link">This is a link</a></div><h4>Text Utilities</h4><div><p class="nx-text-primary">Primary</p><p class="nx-text-secondary">Secondary</p><p class="nx-text-tertiary">Tertiary</p><p class="nx-text-accent">Accent</p><p class="nx-text-success">Success</p><p class="nx-text-warning">Warning</p><p class="nx-text-danger">Danger</p></div></div>
    `;
  });
}
