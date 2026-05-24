const bcrypt = require('bcryptjs');
module.exports = {
    hash: async (p) => { const s = await bcrypt.genSalt(12); return bcrypt.hash(p,s); },
    compare: async (p, h) => bcrypt.compare(p,h)
};