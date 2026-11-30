// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/typography.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function typography(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Typography — Fluen Component Demo | Macbook",
    description: "Demo Typography — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Typography</h2>

          <h4>Headings</h4>
          <div>
            <p class="nx-heading-1">Heading 1</p>
            <p class="nx-heading-2">Heading 2</p>
            <p class="nx-heading-3">Heading 3</p>
            <p class="nx-heading-4">Heading 4</p>
          </div>

          <h4>Subtitles</h4>
          <div>
            <p class="nx-subtitle-1">Subtitle 1</p>
            <p class="nx-subtitle-2">Subtitle 2</p>
          </div>

          <h4>Body</h4>
          <div>
            <p class="nx-body-1">Body 1 — Regular paragraph text for general content.</p>
            <p class="nx-body-2">Body 2 — Smaller paragraph text for secondary content.</p>
          </div>

          <h4>Caption</h4>
          <div>
            <p class="nx-caption-1">Caption 1</p>
            <p class="nx-caption-2">Caption 2</p>
          </div>

          <h4>Code</h4>
          <div>
            <span class="nx-code">console.log('hello')</span>
            <div class="nx-code-block">function greet(name) {
          return \`Hello, \${name}!\`;
        }</div>
          </div>

          <h4>Link</h4>
          <div>
            <a href="#" class="nx-link">This is a link</a>
          </div>

          <h4>Text Utilities</h4>
          <div>
            <p class="nx-text-primary">Primary text</p>
            <p class="nx-text-secondary">Secondary text</p>
            <p class="nx-text-tertiary">Tertiary text</p>
            <p class="nx-text-accent">Accent text</p>
            <p class="nx-text-success">Success text</p>
            <p class="nx-text-warning">Warning text</p>
            <p class="nx-text-danger">Danger text</p>
            <p class="nx-text-info">Info text</p>
          </div>

          <h4>Keyboard Shortcut</h4>
          <div>
            <span class="nx-kbd">Ctrl</span> + <span class="nx-kbd">S</span>
            <span class="nx-kbd">Ctrl</span> + <span class="nx-kbd">Z</span>
          </div>

          <h4>Truncation</h4>
          <div>
            <p class="nx-text-ellipsis">This is a very long text that will be truncated with an ellipsis when it overflows the container width.</p>
          </div>
        </div>
    `;
  });
}
