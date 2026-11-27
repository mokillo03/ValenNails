const path = require('path');
const postcss = require('postcss');
const { compile, Polyfills } = require('@tailwindcss/node');
const { Scanner } = require('@tailwindcss/oxide');

function tailwindPostcssPlugin() {
  return {
    postcssPlugin: 'tailwindcss-v4-bridge',
    async Once(root, { result }) {
      const from = result.opts.from || path.resolve(process.cwd(), 'src/app/globals.css');
      const css = root.toString();
      if (!/@(import|tailwind|theme|utility|variant|apply)\b/.test(css)) {
        return;
      }

      const compiler = await compile(css, {
        from,
        base: path.dirname(from),
        shouldRewriteUrls: true,
        onDependency: (dep) => {
          result.messages.push({
            type: 'dependency',
            plugin: 'tailwindcss-v4-bridge',
            file: path.resolve(dep),
            parent: from,
          });
        },
        polyfills: Polyfills.All,
      });

      const sources = [
        { base: path.resolve(process.cwd(), 'src'), pattern: '**/*', negated: false },
        ...compiler.sources,
      ];
      const scanner = new Scanner({ sources });
      const candidates = scanner.scan();

      for (const file of scanner.files) {
        result.messages.push({
          type: 'dependency',
          plugin: 'tailwindcss-v4-bridge',
          file: path.resolve(file),
          parent: from,
        });
      }

      for (const glob of scanner.globs) {
        if (glob.pattern[0] !== '!') {
          result.messages.push({
            type: 'dir-dependency',
            plugin: 'tailwindcss-v4-bridge',
            dir: path.resolve(glob.base),
            glob: glob.pattern,
            parent: from,
          });
        }
      }

      const builtCss = compiler.build(candidates);
      const parsed = postcss.parse(builtCss, { from });
      root.removeAll();
      root.append(parsed.nodes);
    },
  };
}

tailwindPostcssPlugin.postcss = true;
module.exports = tailwindPostcssPlugin;
