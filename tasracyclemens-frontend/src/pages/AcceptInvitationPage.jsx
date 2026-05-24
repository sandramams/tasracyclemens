import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import api from '../api/axios';

export const AcceptInvitationPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const { isAuthenticated } = useAuth();
    const { notify } = useNotifications();
    const navigate = useNavigate();
    const [status, setStatus] = useState('loading'); // loading | success | error | needLogin
    const [invitation, setInvitation] = useState(null);

    useEffect(() => {
        if (!token) {
            setStatus('error');
            return;
        }
        
        if (!isAuthenticated) {
            setStatus('needLogin');
            return;
        }
        
        acceptInvitation();
    }, [token, isAuthenticated]);

    const acceptInvitation = async () => {
        try {
            const res = await api.put(`/partners/${token}/accept`);
            setInvitation(res.data.data);
            setStatus('success');
            notify('✅ Invitation acceptée !', 'success');
            setTimeout(() => navigate('/sharing'), 2000);
        } catch (err) {
            setStatus('error');
            notify('❌ Erreur lors de l\'acceptation', 'error');
        }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #FDF0F7, #F0E8F8, #E8F4F8)',
            fontFamily: "'Segoe UI', system-ui, sans-serif", padding: 20
        }}>
            <div style={{
                background: 'white', borderRadius: 28, padding: 48, maxWidth: 480, width: '100%',
                textAlign: 'center', boxShadow: '0 20px 60px rgba(180,140,160,0.2)'
            }}>
                {status === 'loading' && (
                    <>
                        <div style={{ fontSize: '3rem', marginBottom: 16 }}>⏳</div>
                        <h2 style={{ color: '#4A3F47' }}>Acceptation de l'invitation...</h2>
                    </>
                )}
                
                {status === 'success' && (
                    <>
                        <div style={{ fontSize: '4rem', marginBottom: 16 }}>🎉</div>
                        <h2 style={{ color: '#4A3F47' }}>Invitation acceptée !</h2>
                        <p style={{ color: '#8B7E84' }}>Vous avez maintenant accès au cycle partagé.</p>
                        <p style={{ color: '#B0A5AB', fontSize: '0.85rem' }}>Redirection vers la page de partage...</p>
                    </>
                )}
                
                {status === 'error' && (
                    <>
                        <div style={{ fontSize: '3rem', marginBottom: 16 }}>❌</div>
                        <h2 style={{ color: '#E88B8B' }}>Erreur</h2>
                        <p style={{ color: '#8B7E84' }}>Cette invitation est invalide ou a expiré.</p>
                        <button onClick={() => navigate('/')} style={{
                            marginTop: 20, padding: '12px 30px', borderRadius: 25,
                            background: '#D4A5C8', color: 'white', border: 'none',
                            fontWeight: 600, cursor: 'pointer', fontSize: '1rem'
                        }}>
                            Retour à l'accueil
                        </button>
                    </>
                )}
                
                {status === 'needLogin' && (
                    <>
                        <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌸</div>
                        <h2 style={{ color: '#4A3F47' }}>Vous avez reçu une invitation !</h2>
                        <p style={{ color: '#8B7E84', marginBottom: 24 }}>
                            Connectez-vous ou créez un compte pour accepter l'invitation.
                        </p>
                        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                            <button onClick={() => navigate(`/login?redirect=/sharing/accept?token=${token}`)} style={{
                                padding: '12px 30px', borderRadius: 25,
                                background: '#D4A5C8', color: 'white', border: 'none',
                                fontWeight: 600, cursor: 'pointer', fontSize: '1rem'
                            }}>
                                Se connecter
                            </button>
                            <button onClick={() => navigate(`/register?redirect=/sharing/accept?token=${token}`)} style={{
                                padding: '12px 30px', borderRadius: 25,
                                background: 'white', color: '#D4A5C8', border: '2px solid #D4A5C8',
                                fontWeight: 600, cursor: 'pointer', fontSize: '1rem'
                            }}>
                                Créer un compte
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
