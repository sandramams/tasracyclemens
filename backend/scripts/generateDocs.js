const fs = require('fs');
const routes = require('../src/routes');

const extractRoutes = (stack, base = '') => {
    let result = [];
    stack.forEach(layer => {
        if (layer.route) {
            const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
            result.push({ method: methods, path: '/api' + base + layer.route.path });
        }
        if (layer.name === 'router' && layer.handle.stack) {
            const p = layer.regexp.source.replace(/\\\//g, '/').replace(/\^/g, '').replace(/\?/g, '').replace(/\/\(\?:\(\[\^\\\/\]\+\?\)\)/g, '/:param');
            result = result.concat(extractRoutes(layer.handle.stack, p));
        }
    });
    return result;
};

const allRoutes = extractRoutes(routes.stack);
let doc = '# 📚 Documentation API TasraCycleMens\n\n';
doc += `Généré le ${new Date().toISOString()}\n\n`;
doc += '| Méthode | Endpoint |\n|---------|----------|\n';
allRoutes.forEach(r => { doc += `| ${r.method} | \`${r.path}\` |\n`; });
fs.writeFileSync('../docs/API_DOCUMENTATION.md', doc);
console.log('✅ Documentation générée dans docs/API_DOCUMENTATION.md');
