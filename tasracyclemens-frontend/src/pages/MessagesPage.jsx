import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import api from '../api/axios';
import { FiSend, FiUser, FiSearch, FiArrowLeft, FiMessageCircle, FiInbox, FiShare2 } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const MessagesPage = () => {
    const navigate = useNavigate();
    const { notify } = useNotifications();
    const messagesEndRef = useRef(null);
    
    const [conversations, setConversations] = useState([]);
    const [selectedConv, setSelectedConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [myUserId, setMyUserId] = useState(null);
    const [sending, setSending] = useState(false);
    const [activeTab, setActiveTab] = useState('messages');
    const [showMobileChat, setShowMobileChat] = useState(false);

    useEffect(() => {
        loadConversations();
    }, []);

    useEffect(() => {
        if (selectedConv) {
            loadMessages(selectedConv.id);
            const interval = setInterval(() => loadMessages(selectedConv.id), 3000);
            return () => clearInterval(interval);
        }
    }, [selectedConv]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadConversations = async () => {
        setLoading(true);
        try {
            const [profileRes, sentRes, receivedRes] = await Promise.all([
                api.get('/auth/profile'),
                api.get('/partners'),
                api.get('/partners/shared-with-me')
            ]);
            setMyUserId(profileRes.data.data?.id);
            
            const all = [];
            
            (sentRes.data.data || []).filter(s => s.status === 'ACCEPTED').forEach(s => {
                all.push({
                    id: s.id,
                    name: s.shared_with_name || s.shared_with_email,
                    email: s.shared_with_email,
                    role: 'owner',
                    lastMessage: ''
                });
            });
            
            (receivedRes.data.data || []).forEach(s => {
                all.push({
                    id: s.id,
                    name: s.owner_name || s.owner_email,
                    email: s.owner_email,
                    role: 'viewer',
                    lastMessage: ''
                });
            });
            
            setConversations(all);
            
            if (all.length > 0 && !selectedConv) {
                setSelectedConv(all[0]);
            }
        } catch (err) {
            console.error('Erreur:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (sharingId) => {
        try {
            const res = await api.get(`/sharing-data/${sharingId}/messages`);
            const msgs = res.data.data || [];
            setMessages(msgs);
            
            // Mettre à jour le dernier message
            if (msgs.length > 0) {
                const last = msgs[msgs.length - 1];
                setConversations(prev => prev.map(c => 
                    c.id === sharingId ? { ...c, lastMessage: last.message } : c
                ));
            }
        } catch (err) {}
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedConv || sending) return;
        setSending(true);
        try {
            await api.post(`/sharing-data/${selectedConv.id}/messages`, { message: newMessage.trim() });
            setNewMessage('');
            await loadMessages(selectedConv.id);
        } catch (err) {
            notify('❌ Erreur lors de l\'envoi', 'error');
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
        return (
            <div style={styles.center}>
                <div style={styles.spinner}></div>
                <p style={{ color: '#B0A5AB', marginTop: 16 }}>Chargement...</p>
            </div>
        );
    }

    const tabs = [
        { id: 'messages', label: '💬 Messages', icon: <FiMessageCircle size={18} />, count: conversations.length },
        { id: 'invitations', label: '📨 Invitations', icon: <FiInbox size={18} />, path: '/sharing' },
        { id: 'partage', label: '👥 Partage', icon: <FiShare2 size={18} />, path: '/sharing' }
    ];

    return (
        <div style={styles.page}>
            
            {/* En-tête avec onglets */}
            <div style={styles.header}>
                <h1 style={styles.headerTitle}>💬 Messages</h1>
                <div style={styles.tabs}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => tab.path ? navigate(tab.path) : setActiveTab(tab.id)}
                            style={styles.tabBtn(activeTab === tab.id && !tab.path)}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                            {tab.count > 0 && tab.id === 'messages' && (
                                <span style={styles.tabCount}>{tab.count}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Contenu principal */}
            <div style={styles.content}>
                
                {/* Liste des conversations (visible sur desktop, ou si pas de chat sélectionné sur mobile) */}
                <div style={{
                    ...styles.sidebar,
                    display: (showMobileChat && selectedConv) ? 'none' : 'flex'
                }}>
                    <div style={styles.sidebarHeader}>
                        <h3 style={{ fontSize: '0.95rem', color: '#4A3F47', margin: 0 }}>
                            Conversations ({conversations.length})
                        </h3>
                        <button onClick={() => navigate('/sharing')} style={styles.newConvBtn}>
                            + Nouveau
                        </button>
                    </div>

                    <div style={styles.convList}>
                        {conversations.length === 0 ? (
                            <div style={styles.emptyState}>
                                <span style={{ fontSize: '3rem', display: 'block', marginBottom: 12 }}>��</span>
                                <p style={{ color: '#8B7E84', marginBottom: 16 }}>
                                    Aucune conversation
                                </p>
                                <button onClick={() => navigate('/sharing')} style={styles.inviteBtn}>
                                    👥 Gérer les partages
                                </button>
                            </div>
                        ) : (
                            conversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => {
                                        setSelectedConv(conv);
                                        setShowMobileChat(true);
                                    }}
                                    style={styles.convItem(selectedConv?.id === conv.id)}
                                >
                                    <div style={styles.avatar(selectedConv?.id === conv.id)}>
                                        {conv.name?.charAt(0)?.toUpperCase() || '?'}
                                    </div>
                                    <div style={styles.convInfo}>
                                        <div style={styles.convNameRow}>
                                            <p style={styles.convName}>{conv.name}</p>
                                        </div>
                                        <p style={styles.convLastMsg}>
                                            {conv.lastMessage || (conv.role === 'owner' ? 'Vous avez partagé votre cycle' : 'Partage avec vous')}
                                        </p>
                                    </div>
                                    <FiArrowLeft style={{ 
                                        color: '#B0A5AB', fontSize: '0.8rem',
                                        transform: 'rotate(180deg)',
                                        opacity: selectedConv?.id === conv.id ? 1 : 0
                                    }} />
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Zone de chat */}
                <div style={{
                    ...styles.chatArea,
                    display: (!showMobileChat && !selectedConv) ? 'none' : 'flex'
                }}>
                    {selectedConv ? (
                        <>
                            {/* Barre du haut */}
                            <div style={styles.chatHeader}>
                                <button onClick={() => setShowMobileChat(false)} style={styles.backBtn}>
                                    <FiArrowLeft size={20} />
                                </button>
                                <div style={styles.avatar(true)}>
                                    {selectedConv.name?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <p style={styles.chatName}>{selectedConv.name}</p>
                                    <p style={styles.chatEmail}>{selectedConv.email}</p>
                                </div>
                                <button onClick={() => navigate(`/sharing/${selectedConv.id}`)} style={styles.viewBtn}>
                                    📅 Voir cycles
                                </button>
                            </div>

                            {/* Messages */}
                            <div style={styles.messagesContainer}>
                                {messages.length === 0 ? (
                                    <div style={styles.emptyChat}>
                                        <span style={{ fontSize: '3rem', display: 'block', marginBottom: 8 }}>💬</span>
                                        <p style={{ color: '#8B7E84' }}>Envoyez un message pour commencer la discussion</p>
                                    </div>
                                ) : (
                                    messages.map((m, i) => {
                                        const isMine = m.sender_id === myUserId;
                                        const showName = !isMine && (i === 0 || messages[i-1]?.sender_id !== m.sender_id);
                                        
                                        return (
                                            <div key={m.id || i} style={{
                                                display: 'flex', flexDirection: 'column',
                                                alignItems: isMine ? 'flex-end' : 'flex-start',
                                                marginBottom: 12
                                            }}>
                                                {showName && (
                                                    <span style={styles.msgName}>{m.sender_name}</span>
                                                )}
                                                <div style={styles.msgBubble(isMine)}>
                                                    <p style={styles.msgText}>{m.message}</p>
                                                    <p style={styles.msgTime(isMine)}>
                                                        {m.created_at ? format(new Date(m.created_at), 'HH:mm', { locale: fr }) : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef}></div>
                            </div>

                            {/* Input */}
                            <div style={styles.inputArea}>
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Écrivez un message..."
                                    style={styles.chatInput}
                                />
                                <button
                                    onClick={handleSendMessage}
                                    disabled={!newMessage.trim() || sending}
                                    style={styles.sendBtn}
                                >
                                    <FiSend size={20} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div style={styles.emptyChat}>
                            <span style={{ fontSize: '3rem', display: 'block', marginBottom: 16 }}>💬</span>
                            <h3 style={{ color: '#4A3F47', marginBottom: 8 }}>Vos messages</h3>
                            <p style={{ color: '#8B7E84' }}>Sélectionnez une conversation pour commencer</p>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                @media (max-width: 768px) {
                    .sidebar { display: none; }
                    .sidebar.show { display: flex; }
                    .chat-area { display: none; }
                    .chat-area.show { display: flex; }
                }
            `}</style>
        </div>
    );
};

// ==========================================
// STYLES
// ==========================================
const styles = {
    page: {
        maxWidth: 1000, margin: '0 auto', padding: '0 16px',
        height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column',
        fontFamily: "'Segoe UI', system-ui, sans-serif"
    },
    center: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '60vh'
    },
    spinner: {
        width: 40, height: 40, border: '3px solid #F0E8ED',
        borderTopColor: '#D4A5C8', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
    },

    // Header
    header: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 0', flexWrap: 'wrap', gap: 12
    },
    headerTitle: { fontSize: '1.6rem', color: '#4A3F47', margin: 0 },
    tabs: { display: 'flex', gap: 8 },
    tabBtn: (active) => ({
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '8px 16px', borderRadius: 20,
        border: active ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: active ? '#FDF0F7' : 'white',
        cursor: 'pointer', fontWeight: active ? 600 : 400,
        color: '#4A3F47', fontSize: '0.8rem', transition: 'all 0.2s'
    }),
    tabCount: {
        background: '#E85D5D', color: 'white', borderRadius: 10,
        padding: '1px 7px', fontSize: '0.7rem', fontWeight: 600
    },

    // Contenu
    content: {
        flex: 1, display: 'flex', gap: 20,
        background: 'white', borderRadius: 20,
        boxShadow: '0 2px 12px rgba(180,140,160,0.08)',
        border: '1px solid #F0E8ED', overflow: 'hidden'
    },

    // Sidebar conversations
    sidebar: {
        width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column',
        borderRight: '1px solid #F0E8ED'
    },
    sidebarHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 20px', borderBottom: '1px solid #F0E8ED'
    },
    newConvBtn: {
        padding: '6px 14px', borderRadius: 20, background: '#D4A5C8',
        color: 'white', border: 'none', fontWeight: 600,
        cursor: 'pointer', fontSize: '0.8rem'
    },
    convList: {
        flex: 1, overflowY: 'auto'
    },
    emptyState: {
        textAlign: 'center', padding: 40
    },
    inviteBtn: {
        padding: '10px 24px', borderRadius: 20,
        background: '#D4A5C8', color: 'white', border: 'none',
        fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
    },
    convItem: (active) => ({
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 20px', border: 'none', width: '100%',
        background: active ? '#FDF0F7' : 'transparent',
        cursor: 'pointer', textAlign: 'left',
        borderBottom: '1px solid #F5F0F3',
        transition: 'all 0.2s'
    }),
    avatar: (active) => ({
        width: 44, height: 44, borderRadius: '50%',
        background: active ? '#D4A5C8' : '#F0E8ED',
        color: active ? 'white' : '#8B7E84',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 600, fontSize: '1.1rem', flexShrink: 0
    }),
    convInfo: {
        flex: 1, minWidth: 0
    },
    convNameRow: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    },
    convName: {
        fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '0.9rem',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
    },
    convLastMsg: {
        color: '#B0A5AB', fontSize: '0.75rem', margin: 0,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
    },

    // Zone de chat
    chatArea: {
        flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0
    },
    chatHeader: {
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 20px', borderBottom: '1px solid #F0E8ED'
    },
    backBtn: {
        width: 36, height: 36, borderRadius: 10, border: 'none',
        background: '#F5F0F3', cursor: 'pointer', display: 'none',
        alignItems: 'center', justifyContent: 'center', color: '#8B7E84'
    },
    chatName: {
        fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '0.95rem'
    },
    chatEmail: {
        color: '#B0A5AB', fontSize: '0.75rem', margin: 0
    },
    viewBtn: {
        padding: '6px 14px', borderRadius: 20, background: '#FDF0F7',
        color: '#D4A5C8', border: 'none', fontWeight: 600,
        cursor: 'pointer', fontSize: '0.8rem'
    },
    messagesContainer: {
        flex: 1, overflowY: 'auto', padding: '20px'
    },
    emptyChat: {
        textAlign: 'center', padding: 60,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '100%'
    },
    msgName: {
        fontSize: '0.7rem', color: '#B0889E', fontWeight: 600,
        marginBottom: 2, marginLeft: 4
    },
    msgBubble: (isMine) => ({
        maxWidth: '70%', padding: '10px 16px', borderRadius: 18,
        borderBottomRightRadius: isMine ? 4 : 18,
        borderBottomLeftRadius: isMine ? 18 : 4,
        background: isMine ? '#D4A5C8' : '#F0E8F8',
        color: isMine ? 'white' : '#4A3F47'
    }),
    msgText: {
        margin: 0, fontSize: '0.9rem', lineHeight: 1.4
    },
    msgTime: (isMine) => ({
        margin: 0, fontSize: '0.6rem', opacity: 0.7,
        marginTop: 4, textAlign: isMine ? 'right' : 'left'
    }),

    // Input
    inputArea: {
        display: 'flex', gap: 8, padding: '12px 20px',
        borderTop: '1px solid #F0E8ED'
    },
    chatInput: {
        flex: 1, padding: '12px 20px', borderRadius: 25,
        border: '2px solid #E8D5E0', fontSize: '0.9rem',
        outline: 'none', fontFamily: 'inherit'
    },
    sendBtn: {
        width: 46, height: 46, borderRadius: '50%',
        background: '#D4A5C8', color: 'white', border: 'none',
        cursor: 'pointer', display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexShrink: 0
    }
};
