// ==========================================
// src/pages/SharingPage.jsx
// Page de partage complète avec invitations + chat
// ==========================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import api from '../api/axios';
import { FiUserPlus, FiMail, FiX, FiCheck, FiClock, FiMessageCircle, FiEye } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// ==========================================
// COMPOSANT PRINCIPAL
// ==========================================
export const SharingPage = () => {
    const { notify } = useNotifications();
    const navigate = useNavigate();

    // États
    const [sharings, setSharings] = useState([]);           // Invitations envoyées
    const [pendingInvitations, setPendingInvitations] = useState([]); // Reçues en attente
    const [activeSharings, setActiveSharings] = useState([]); // Partages actifs
    const [loading, setLoading] = useState(true);
    const [showInvite, setShowInvite] = useState(false);
    const [activeTab, setActiveTab] = useState('sent');
    const [inviteForm, setInviteForm] = useState({
        email: '',
        access_type: 'PARTNER',
        permissions: { cycles: true, symptoms: true, temperature: false, notes: false }
    });

    // Chargement initial
    useEffect(() => { loadAll(); }, []);

    const loadAll = async () => {
        setLoading(true);
        try {
            const [sentRes, pendingRes, activeRes] = await Promise.all([
                api.get('/partners'),
                api.get('/partners/pending'),
                api.get('/partners/shared-with-me')
            ]);
            setSharings(sentRes.data.data || []);
            setPendingInvitations(pendingRes.data.data || []);
            setActiveSharings(activeRes.data.data || []);
        } catch (err) {
            console.error('Erreur chargement:', err);
        } finally {
            setLoading(false);
        }
    };

    // Envoyer une invitation
    const handleInvite = async () => {
        if (!inviteForm.email) {
            notify('❌ Email requis', 'error');
            return;
        }
        try {
            await api.post('/partners/invite', inviteForm);
            notify('✅ Invitation envoyée ! Le destinataire recevra une notification.', 'success');
            setShowInvite(false);
            setInviteForm({
                email: '', access_type: 'PARTNER',
                permissions: { cycles: true, symptoms: true, temperature: false, notes: false }
            });
            await loadAll();
        } catch (err) {
            notify('❌ Erreur lors de l\'envoi', 'error');
        }
    };

    // Accepter une invitation
    const handleAccept = async (token) => {
        try {
            await api.put(`/partners/${token}/accept`);
            notify('✅ Invitation acceptée !', 'success');
            await loadAll();
        } catch (err) {
            notify('❌ Erreur', 'error');
        }
    };

    // Révoquer un accès
    const handleRevoke = async (id) => {
        if (!window.confirm('Révoquer cet accès ?')) return;
        try {
            await api.put(`/partners/${id}/revoke`);
            notify('✅ Accès révoqué', 'success');
            await loadAll();
        } catch (err) {
            notify('❌ Erreur', 'error');
        }
    };

    // ==========================================
    // RENDU
    // ==========================================
    if (loading) {
        return (
            <div style={styles.center}>
                <p style={{ color: '#B0A5AB' }}>⏳ Chargement...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>

            {/* En-tête */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>👥 Partage</h1>
                    <p style={styles.subtitle}>Partagez vos données avec un partenaire ou médecin</p>
                </div>
                <button onClick={() => setShowInvite(true)} style={styles.inviteBtn}>
                    <FiUserPlus /> Inviter quelqu'un
                </button>
            </div>

            {/* Onglets */}
            <div style={styles.tabs}>
                <TabBtn active={activeTab === 'sent'} onClick={() => setActiveTab('sent')} count={sharings.length}>
                    📤 Envoyées
                </TabBtn>
                <TabBtn active={activeTab === 'received'} onClick={() => setActiveTab('received')}
                    count={pendingInvitations.length} highlight={pendingInvitations.length > 0}>
                    📥 Reçues
                </TabBtn>
                <TabBtn active={activeTab === 'active'} onClick={() => setActiveTab('active')}
                    count={activeSharings.length}>
                    ✅ Actifs
                </TabBtn>
            </div>

            {/* Contenu */}
            <div style={styles.card}>

                {/* === ENVOYÉES === */}
                {activeTab === 'sent' && (
                    <>
                        <h3 style={styles.sectionTitle}>📤 Mes invitations envoyées</h3>
                        {sharings.length === 0 ? (
                            <EmptyMessage text="Aucune invitation envoyée" />
                        ) : (
                            <div style={styles.list}>
                                {sharings.map(s => (
                                    <SharingCard key={s.id} sharing={s} onRevoke={handleRevoke} />
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* === REÇUES === */}
                {activeTab === 'received' && (
                    <>
                        <h3 style={styles.sectionTitle}>
                            📥 Invitations reçues
                            {pendingInvitations.length > 0 && (
                                <span style={styles.badge}>{pendingInvitations.length} nouvelle{pendingInvitations.length > 1 ? 's' : ''}</span>
                            )}
                        </h3>
                        {pendingInvitations.length === 0 ? (
                            <EmptyMessage text="Aucune invitation reçue" />
                        ) : (
                            <div style={styles.list}>
                                {pendingInvitations.map(s => (
                                    <div key={s.id} style={styles.shareCard}>
                                        <div style={{ flex: 1 }}>
                                            <p style={styles.shareName}>{s.owner_name || s.owner_email}</p>
                                            <p style={styles.shareInfo}>
                                                {getAccessTypeLabel(s.access_type)}
                                                {' • '}<FiClock size={12} style={{ marginRight: 4 }} />
                                                {s.created_at ? format(new Date(s.created_at), 'd MMM', { locale: fr }) : ''}
                                            </p>
                                            <div style={styles.perms}>
                                                {s.share_cycles && <PermBadge>📅 Cycles</PermBadge>}
                                                {s.share_symptoms && <PermBadge>🤒 Symptômes</PermBadge>}
                                                {s.share_temperature && <PermBadge>🌡️ Temp.</PermBadge>}
                                                {s.share_notes && <PermBadge>📝 Notes</PermBadge>}
                                            </div>
                                        </div>
                                        <button onClick={() => handleAccept(s.invite_token)} style={styles.acceptBtn}>
                                            <FiCheck /> Accepter
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* === ACTIFS === */}
                {activeTab === 'active' && (
                    <>
                        <h3 style={styles.sectionTitle}>✅ Partages actifs</h3>
                        {activeSharings.length === 0 ? (
                            <EmptyMessage text="Aucun partage actif" />
                        ) : (
                            <div style={styles.list}>
                                {activeSharings.map(s => (
                                    <div key={s.id} style={styles.shareCard}>
                                        <div style={{ flex: 1 }}>
                                            <p style={styles.shareName}>{s.owner_name || s.owner_email}</p>
                                            <p style={{ color: '#7BC88F', fontSize: '0.8rem', margin: 0 }}>✅ Actif</p>
                                            <div style={styles.perms}>
                                                {s.share_cycles && <PermBadge>📅 Cycles</PermBadge>}
                                                {s.share_symptoms && <PermBadge>🤒 Symptômes</PermBadge>}
                                                {s.share_temperature && <PermBadge>🌡️ Temp.</PermBadge>}
                                                {s.share_notes && <PermBadge>📝 Notes</PermBadge>}
                                            </div>
                                        </div>
                                        <button onClick={() => navigate(`/sharing/${s.id}`)} style={styles.viewBtn}>
                                            <FiMessageCircle size={16} /> Discussion
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modal invitation */}
            {showInvite && (
                <ModalInvite
                    form={inviteForm}
                    onFormChange={setInviteForm}
                    onSend={handleInvite}
                    onClose={() => setShowInvite(false)}
                />
            )}
        </div>
    );
};

// ==========================================
// SOUS-COMPOSANTS
// ==========================================

const SharingCard = ({ sharing, onRevoke }) => (
    <div style={styles.shareCard}>
        <div style={{ flex: 1 }}>
            <p style={styles.shareName}>{sharing.shared_with_email}</p>
            <p style={styles.shareInfo}>
                {getAccessTypeLabel(sharing.access_type)}
                {' • '}{getStatusLabel(sharing.status)}
            </p>
            <div style={styles.perms}>
                {sharing.share_cycles && <PermBadge>📅 Cycles</PermBadge>}
                {sharing.share_symptoms && <PermBadge>🤒 Symptômes</PermBadge>}
                {sharing.share_temperature && <PermBadge>🌡️ Temp.</PermBadge>}
                {sharing.share_notes && <PermBadge>📝 Notes</PermBadge>}
            </div>
        </div>
        {sharing.status !== 'REVOKED' && (
            <button onClick={() => onRevoke(sharing.id)} style={styles.revokeBtn}>
                <FiX /> Révoquer
            </button>
        )}
    </div>
);

const TabBtn = ({ active, onClick, count, highlight, children }) => (
    <button onClick={onClick} style={styles.tabBtn(active, highlight)}>
        {children} ({count})
        {highlight && <span style={styles.notifBadge}>{count}</span>}
    </button>
);

const EmptyMessage = ({ text }) => (
    <p style={{ color: '#B0A5AB', textAlign: 'center', padding: 40 }}>{text}</p>
);

const PermBadge = ({ children }) => (
    <span style={styles.permBadge}>{children}</span>
);

const ModalInvite = ({ form, onFormChange, onSend, onClose }) => (
    <div onClick={onClose} style={styles.modalOverlay}>
        <div onClick={e => e.stopPropagation()} style={styles.modalContent}>
            <h3 style={{ marginBottom: 20, color: '#4A3F47', fontSize: '1.2rem' }}>📨 Inviter quelqu'un</h3>

            <label style={styles.modalLabel}>Email du destinataire</label>
            <input type="email" value={form.email}
                onChange={e => onFormChange({ ...form, email: e.target.value })}
                placeholder="exemple@email.com" style={styles.modalInput} />

            <label style={styles.modalLabel}>Type d'accès</label>
            <select value={form.access_type}
                onChange={e => onFormChange({ ...form, access_type: e.target.value })}
                style={styles.modalSelect}>
                <option value="PARTNER">💑 Partenaire</option>
                <option value="DOCTOR">👨‍⚕️ Médecin</option>
                <option value="PARENT">👪 Parent</option>
                <option value="FRIEND">👯 Ami(e)</option>
            </select>

            <label style={styles.modalLabel}>Données partagées</label>
            <div style={styles.checkboxGrid}>
                {[
                    { key: 'cycles', label: '📅 Cycles' },
                    { key: 'symptoms', label: '🤒 Symptômes' },
                    { key: 'temperature', label: '🌡️ Température' },
                    { key: 'notes', label: '📝 Notes' }
                ].map(p => (
                    <label key={p.key} style={styles.checkbox}>
                        <input type="checkbox" checked={form.permissions[p.key]}
                            onChange={e => onFormChange({
                                ...form,
                                permissions: { ...form.permissions, [p.key]: e.target.checked }
                            })} />
                        {p.label}
                    </label>
                ))}
            </div>

            <div style={styles.modalActions}>
                <button onClick={onSend} style={styles.sendInviteBtn}>
                    <FiMail /> Envoyer l'invitation
                </button>
                <button onClick={onClose} style={styles.cancelBtn}>Annuler</button>
            </div>
        </div>
    </div>
);

// ==========================================
// HELPERS
// ==========================================
const getAccessTypeLabel = (type) => {
    const labels = { 'DOCTOR': '👨‍⚕️ Médecin', 'PARTNER': '💑 Partenaire', 'PARENT': '👪 Parent', 'FRIEND': '👯 Ami(e)' };
    return labels[type] || type;
};

const getStatusLabel = (status) => {
    const labels = { 'PENDING': '⏳ En attente', 'ACCEPTED': '✅ Accepté', 'REVOKED': '❌ Révoqué' };
    return labels[status] || status;
};

// ==========================================
// STYLES
// ==========================================
const styles = {
    container: { maxWidth: 800, margin: '0 auto', padding: '0 16px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    center: { textAlign: 'center', padding: 60 },

    header: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 24, flexWrap: 'wrap', gap: 12
    },
    title: { fontSize: '1.8rem', color: '#4A3F47', margin: 0 },
    subtitle: { color: '#8B7E84', marginTop: 4 },
    inviteBtn: {
        display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px',
        borderRadius: 25, background: '#D4A5C8', color: 'white', border: 'none',
        fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem'
    },

    tabs: { display: 'flex', gap: 8, marginBottom: 20 },
    tabBtn: (active, highlight) => ({
        padding: '10px 20px', borderRadius: 20,
        border: active ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: active ? '#FDF0F7' : 'white', cursor: 'pointer',
        fontWeight: active ? 600 : 400, color: highlight ? '#E85D5D' : '#4A3F47',
        fontSize: '0.85rem', transition: 'all 0.2s',
        display: 'flex', alignItems: 'center', gap: 6
    }),
    notifBadge: {
        background: '#E85D5D', color: 'white', borderRadius: 10,
        padding: '1px 7px', fontSize: '0.7rem', fontWeight: 600
    },

    card: {
        background: 'white', borderRadius: 20, padding: 24,
        boxShadow: '0 2px 12px rgba(180,140,160,0.08)', border: '1px solid #F0E8ED'
    },
    sectionTitle: { fontSize: '1.1rem', color: '#4A3F47', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 },
    badge: { background: '#E85D5D', color: 'white', borderRadius: 10, padding: '2px 10px', fontSize: '0.75rem', fontWeight: 600 },
    list: { display: 'flex', flexDirection: 'column', gap: 8 },

    shareCard: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px', background: '#FDF6F9', borderRadius: 14, gap: 12
    },
    shareName: { fontWeight: 600, color: '#4A3F47', margin: 0 },
    shareInfo: { color: '#8B7E84', fontSize: '0.8rem', margin: 0 },
    perms: { display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' },
    permBadge: {
        padding: '2px 8px', borderRadius: 10, background: '#F0E8ED',
        fontSize: '0.7rem', color: '#8B7E84', fontWeight: 500
    },

    acceptBtn: {
        display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px',
        borderRadius: 20, background: '#B5E8C3', color: '#2D5A3A',
        border: 'none', fontWeight: 500, cursor: 'pointer', fontSize: '0.8rem'
    },
    revokeBtn: {
        display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px',
        borderRadius: 20, background: '#FFF5F5', color: '#E88B8B',
        border: '2px solid #FFB8B8', fontWeight: 500, cursor: 'pointer', fontSize: '0.8rem'
    },
    viewBtn: {
        display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px',
        borderRadius: 20, background: '#D4A5C8', color: 'white',
        border: 'none', fontWeight: 500, cursor: 'pointer', fontSize: '0.85rem'
    },

    // Modal
    modalOverlay: {
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: 20
    },
    modalContent: {
        background: 'white', borderRadius: 24, padding: 32, maxWidth: 480, width: '100%'
    },
    modalLabel: {
        display: 'block', marginBottom: 6, fontSize: '0.85rem',
        fontWeight: 500, color: '#8B7E84', marginTop: 12
    },
    modalInput: {
        width: '100%', padding: 12, borderRadius: 12, border: '2px solid #E8D5E0',
        fontSize: '0.95rem', outline: 'none', marginBottom: 8
    },
    modalSelect: {
        width: '100%', padding: 12, borderRadius: 12, border: '2px solid #E8D5E0',
        fontSize: '0.95rem', outline: 'none', marginBottom: 8, background: 'white'
    },
    checkboxGrid: {
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20
    },
    checkbox: {
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: '0.85rem', color: '#4A3F47', cursor: 'pointer'
    },
    modalActions: { display: 'flex', gap: 8 },
    sendInviteBtn: {
        flex: 1, padding: 14, borderRadius: 14, background: '#D4A5C8',
        color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
    },
    cancelBtn: {
        padding: '14px 24px', borderRadius: 14, border: '2px solid #E8D5E0',
        background: 'white', color: '#8B7E84', cursor: 'pointer'
    }
};