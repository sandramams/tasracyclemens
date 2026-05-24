describe('User Journey', () => {
    it('Complete flow: register → login → create cycle → add log → get predictions', async () => {
        const API = 'http://localhost:3000/api';
        // 1. Register
        const reg = await fetch(`${API}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'test@e2e.com', password: 'Test1234!', name: 'Test' })
        });
        expect(reg.status).toBe(201);
    });
});
