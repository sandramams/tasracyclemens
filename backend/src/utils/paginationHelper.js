module.exports = (page=1, limit=20) => ({
    page: parseInt(page),
    limit: parseInt(limit),
    offset: (parseInt(page)-1)*parseInt(limit)
});