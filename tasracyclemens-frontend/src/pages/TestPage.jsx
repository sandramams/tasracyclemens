import { useState } from 'react';
import api from '../api/axios';

export const TestPage = () => {
    const [result, setResult] = useState('');
    const [email, setEmail] = useState('test@test.com');
    const [password, setPassword] = useState('Test1234!');
    const [name, setName] = useState('Test');

    const testRegister = async () => {
        try {
            setResult('Tentative inscription...');
            const res = await api.post('/auth/register', { email, password, name });
            setResult(' Inscription OK : ' + JSON.stringify(res.data));
        } catch (err) {
            setResult(' Erreur : ' + (err.response?.data?.message || err.message));
        }
    };

    const testLogin = async () => {
        try {
            setResult('Tentative connexion...');
            const res = await api.post('/auth/login', { email, password });
            setResult(' Connexion OK : ' + JSON.stringify(res.data));
        } catch (err) {
            setResult(' Erreur : ' + (err.response?.data?.message || err.message));
        }
    };

    const testHealth = async () => {
        try {
            setResult('Test health...');
            const res = await api.get('/health');
            setResult('Backend OK : ' + JSON.stringify(res.data));
        } catch (err) {
            setResult(' Erreur : ' + (err.response?.data?.message || err.message));
        }
    };

    return (
        <div style={{ padding: 40, maxWidth: 500, margin: 'auto', fontFamily: 'Arial' }}>
            <h1> Test Connexion Backend</h1>

            <div style={{ marginBottom: 20 }}>
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
                <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe" type="password" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Nom" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                <button onClick={testHealth} style={{ padding: 12, background: '#A8D8EA', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Test API</button>
                <button onClick={testRegister} style={{ padding: 12, background: '#D4A5C8', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Test Inscription</button>
                <button onClick={testLogin} style={{ padding: 12, background: '#B5E8C3', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Test Connexion</button>
            </div>

            <div style={{ padding: 20, background: '#f5f5f5', borderRadius: 8, whiteSpace: 'pre-wrap', fontSize: 14 }}>
                {result || 'Cliquez sur un bouton pour tester...'}
            </div>
        </div>
    );
};
