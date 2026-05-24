import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import api from '../api/axios';
import { FiArrowLeft, FiSend, FiCalendar, FiMessageCircle } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const SharedDataPage = () => {
    const { sharingId } = useParams();
    const navigate = useNavigate();
    const { notify } = useNotifications();
    const messagesEndRef = useRef(null);
    
    const [activeTab, setActiveTab] = useState('chat');
    const [cycles, setCycles] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [ownerName, setOwnerName] = useState('');
    const [myUserId, setMyUserId] = useState(null);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        loadAll();
        const interval = setInterval(loadMessages, 3000);
        return () => clearInterval(interval);
    }, [sharingId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadAll = async () => {
        setLoading(true);
        try {
            const [profileRes, sharingRes, cyclesRes, messagesRes] = await Promise.all([
                api.get('/auth/profile'),
                api.get('/partners/shared-with-me'),
                api.get(`/sharing-data/${sharingId}/cycles`).catch(() => ({ data: { data: [] } })),
                api.get(`/sharing-data/${sharingId}/messages`).catch(() => ({ data: { data: [] } }))
            ]);
            setMyUserId(profileRes.data.data?.id);
            const sharing = (sharingRes.data.data || []).find(s => s.id === sharingId);
            if (sharing) setOwnerName(sharing.owner_name || 'Contact');
            setCycles(cyclesRes.data.data || []);
            setMessages(messagesRes.data.data || []);
        } catch (err) {
            console.error('Erreur:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async () => {
        try {
            const res = await api.get(`/sharing-data/${sharingId}/messages`);
            setMessages(res.data.data || []);
        } catch (err) {}
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || sending) return;
        setSending(true);
        try {
            await api.post(`/sharing-data/${sharingId}/messages`, { message: newMessage.trim() });
            setNewMessage('');
            await loadMessages();
        } catch (err) {
            notify('❌ Erreur', 'error');
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: 60, color: '#B0A5AB' }}>⏳ Chargement...</div>;
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 16px', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0' }}>
                <button onClick={() => navigate('/sharing')} style={styles.backBtn}><FiArrowLeft size={20} /></button>
                <div>
                    <h1 style={{ fontSize: '1.3rem', color: '#4A3F47', margin: 0 }}>{ownerName || 'Discussion'}</h1>
                    <p style={{ color: '#8B7E84', margin: 0, fontSize: '0.85rem' }}>Partage de cycle</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <button onClick={() => setActiveTab('chat')} style={tabStyle(activeTab === 'chat')}>💬 Discussion</button>
                <button onClick={() => setActiveTab('cycles')} style={tabStyle(activeTab === 'cycles')}>📅 Cycles</button>
            </div>

            <div style={{ ...styles.card, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {activeTab === 'chat' && (
                    <>
                        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 4px' }}>
                            {messages.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: 40 }}>
                                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: 12 }}>💬</span>
                                    <p style={{ color: '#8B7E84' }}>Commencez la discussion !</p>
                                </div>
                            ) : (
                                messages.map((m, i) => {
                                    const isMine = m.sender_id === myUserId;
                                    return (
                                        <div key={m.id || i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
                                            <div style={{
                                                maxWidth: '75%', padding: '12px 16px', borderRadius: 18,
                                                borderBottomRightRadius: isMine ? 4 : 18,
                                                borderBottomLeftRadius: isMine ? 18 : 4,
                                                background: isMine ? '#D4A5C8' : '#F0E8F8',
                                                color: isMine ? 'white' : '#4A3F47',
                                                fontSize: '0.9rem', lineHeight: 1.4
                                            }}>
                                                {!isMine && <p style={{ margin: 0, fontSize: '0.7rem', fontWeight: 600, color: '#B0889E', marginBottom: 2 }}>{m.sender_name}</p>}
                                                <p style={{ margin: 0 }}>{m.message}</p>
                                                <p style={{ margin: 0, fontSize: '0.6rem', opacity: 0.7, marginTop: 4, textAlign: isMine ? 'right' : 'left' }}>
                                                    {m.created_at ? format(new Date(m.created_at), 'HH:mm', { locale: fr }) : ''}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef}></div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, padding: '12px 0 0', borderTop: '1px solid #F0E8ED' }}>
                            <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)}
                                onKeyDown={handleKeyDown} placeholder="Écrivez un message..."
                                style={styles.chatInput} />
                            <button onClick={handleSendMessage} disabled={!newMessage.trim() || sending} style={styles.sendBtn}>
                                <FiSend size={18} />
                            </button>
                        </div>
                    </>
                )}

                {activeTab === 'cycles' && (
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        {cycles.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#B0A5AB', padding: 40 }}>Aucun cycle partagé</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {cycles.map((c, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#FDF6F9', borderRadius: 12 }}>
                                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#D4A5C8', flexShrink: 0 }}></div>
                                        <div>
                                            <p style={{ fontWeight: 600, color: '#4A3F47', margin: 0 }}>
                                                {c.start_date ? format(new Date(c.start_date), 'd MMMM yyyy', { locale: fr }) : '-'}
                                            </p>
                                            <p style={{ color: '#8B7E84', fontSize: '0.8rem', margin: 0 }}>
                                                {c.cycle_length ? `🔄 ${c.cycle_length} jours` : ''}
                                                {c.period_length ? ` • 🩸 ${c.period_length}j règles` : ''}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    backBtn: { width: 40, height: 40, borderRadius: 12, border: 'none', background: '#F5F0F3', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8B7E84' },
    card: { background: 'white', borderRadius: 20, padding: 20, boxShadow: '0 2px 12px rgba(180,140,160,0.08)', border: '1px solid #F0E8ED' },
    chatInput: { flex: 1, padding: '12px 18px', borderRadius: 25, border: '2px solid #E8D5E0', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' },
    sendBtn: { width: 46, height: 46, borderRadius: '50%', background: '#D4A5C8', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
};

const tabStyle = (active) => ({
    padding: '10px 20px', borderRadius: 20,
    border: active ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
    background: active ? '#FDF0F7' : 'white', cursor: 'pointer',
    fontWeight: active ? 600 : 400, color: '#4A3F47', fontSize: '0.85rem'
});
