import { build } from 'esbuild'; import fs from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, loader: { '.json': 'json' }, external: ['module', 'node:*', 'fs', 'path', 'url'] });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script'), css = fs.readFileSync('src/style.css', 'utf8');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', fs.readFileSync('index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('dist/index.html', (fs.statSync('dist/index.html').size / 1e6).toFixed(2), 'MB');
