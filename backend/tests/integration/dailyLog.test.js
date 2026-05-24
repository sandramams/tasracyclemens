describe('DailyLog API', () => {
    it('POST /api/daily-logs should require auth', async () => {
        const res = await fetch('http://localhost:3000/api/daily-logs', { method: 'POST' });
        expect(res.status).toBe(401);
    });
});
