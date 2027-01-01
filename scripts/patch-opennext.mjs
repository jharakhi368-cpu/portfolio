// OpenNext 1.20.12 does not patch Next 16.5 getMiddlewareConfig, which does a
// dynamic require of functions-config-manifest.json. workerd rejects that and
// returns HTTP 500 on every route. Add the same no-op patch used by 1.21.2.
import fs from 'node:fs';

const file = 'node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/next-server.js';

if (!fs.existsSync(file)) process.exit(0);

let source = fs.readFileSync(file, 'utf8');
const rule = [
  'export const disableMiddlewareConfigRule = `',
  'rule:',
  '  pattern:',
  '    selector: method_definition',
  '    context: "class { getMiddlewareConfig($$$PARAMS) { $$$_ } }"',
  'fix: |-',
  '  getMiddlewareConfig($$$PARAMS) {',
  '    // patched by open next',
  '  }',
  '`;',
].join('\n');

// Replace any earlier version of the rule so the patch is idempotent.
source = source.replace(/export const disableMiddlewareConfigRule = `[\s\S]*?`;\n/, '');
source = source.replace('export const buildIdRule = `', () => `${rule}\nexport const buildIdRule = \``);
if (!source.includes('patchCode(contents, disableMiddlewareConfigRule)')) {
  source = source.replace(
    'contents = patchCode(contents, disableNodeMiddlewareRule);',
    () =>
      'contents = patchCode(contents, disableNodeMiddlewareRule);\n                contents = patchCode(contents, disableMiddlewareConfigRule);',
  );
}

fs.writeFileSync(file, source);
console.log('Patched OpenNext next-server for Next 16.5 getMiddlewareConfig.');
