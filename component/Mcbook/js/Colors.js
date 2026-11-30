// Generated from theme HTML demo — elements + class only (no StyleSheet)
// Source: ../theme/Macbook/html/colors.html
// Pattern: Electron/Node nxdom route (see exsampel/templates/about.js)

export async function colors(page, route) {
  route.register(page, async (routeName, container, routeMeta = {
    title: "Colors — Fluen Component Demo | Macbook",
    description: "Demo Colors / Design Tokens — Macbook component.",
  }, style, nav = {}) => {
    route.routeMetaByRoute.set(page, routeMeta);
    container.innerHTML = `
        <div class="nx-workbench">
          <h2>Colors / Design Tokens</h2>

          <h4>Brand / Accent</h4>
          <div>
            <div title="Brand Background"></div>
            <div title="Brand Hover"></div>
            <div title="Brand Pressed"></div>
          </div>

          <h4>Neutral</h4>
          <div>
            <div title="Background 1"></div>
            <div title="Background 2"></div>
            <div title="Background 3"></div>
            <div title="Background 4"></div>
            <div title="Foreground 1"></div>
            <div title="Foreground 2"></div>
            <div title="Foreground 3"></div>
          </div>

          <h4>Semantic</h4>
          <div>
            <div title="Success"></div>
            <div title="Warning"></div>
            <div title="Danger"></div>
            <div title="Info"></div>
          </div>

          <h4>Shadows</h4>
          <div>
            <div>2</div>
            <div>4</div>
            <div>8</div>
            <div>16</div>
          </div>

          <h4>Border Radius</h4>
          <div>
            <div>none</div>
            <div>sm</div>
            <div>md</div>
            <div>lg</div>
            <div>xl</div>
            <div>round</div>
          </div>
        </div>
    `;
  });
}
