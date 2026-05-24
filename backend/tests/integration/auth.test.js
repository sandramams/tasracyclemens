describe('Auth API', () => {
    it('POST /api/auth/register should validate input', async () => {
        const res = await fetch('http://localhost:3000/api/auth/register', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const data = await res.json();
        expect(data.success).toBe(false);
    });
});
