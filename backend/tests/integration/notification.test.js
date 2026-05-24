describe('Notification API', () => {
    it('GET /api/notifications should require auth', async () => {
        const res = await fetch('http://localhost:3000/api/notifications');
        expect(res.status).toBe(401);
    });
});
