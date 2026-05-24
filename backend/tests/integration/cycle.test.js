describe('Cycle API', () => {
    it('GET /api/cycles should require auth', async () => {
        const res = await fetch('http://localhost:3000/api/cycles');
        expect(res.status).toBe(401);
    });
});
