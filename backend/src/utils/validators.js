module.exports = {
    isEmail: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e),
    isDate: (d) => !isNaN(Date.parse(d)),
    required: (v) => v !== undefined && v !== null && v !== ''
};