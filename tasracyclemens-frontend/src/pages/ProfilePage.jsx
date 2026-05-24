import { useState, useEffect, useContext } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { useTranslation } from '../hooks/useTranslation';
import { ThemeContext } from '../contexts/ThemeContext';
import api from '../api/axios';
import { 
    FiUser, FiMail, FiCalendar, FiTarget, FiSettings, FiEdit3, FiSave, FiX, 
    FiLogOut, FiTrash2, FiShield, FiDroplet, FiMoon, FiSun, FiGlobe,
    FiCamera, FiCheck, FiActivity, FiBell
} from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const ProfilePage = () => {
    const { user, logout, updateUser } = useAuth();
    const { notify } = useNotifications();
    const { t, language } = useTranslation();
    const { theme, setTheme } = useContext(ThemeContext);
    
    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [activeSection, setActiveSection] = useState('info');
    
    const [form, setForm] = useState({
        name: '',
        objective: 'TRACKING',
        avg_cycle_length: 28,
        avg_period_length: 5,
        notification_enabled: true,
        theme: 'LIGHT',
        language: 'fr'
    });

    useEffect(() => {
        if (user) {
            setForm({
                name: user.name || '',
                objective: user.objective || 'TRACKING',
                avg_cycle_length: user.avg_cycle_length || 28,
                avg_period_length: user.avg_period_length || 5,
                notification_enabled: user.notification_enabled !== false,
                theme: user.theme || 'LIGHT',
                language: user.language || 'fr'
            });
        }
    }, [user]);

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await api.put('/auth/profile', form);
            updateUser(res.data.data);
            notify(language === 'mg' ? '✅ Voavao ny mombamomba !' : '✅ Profil mis à jour !', 'success');
            setIsEditing(false);
        } catch (err) {
            notify(language === 'mg' ? '❌ Nisy hadisoana' : '❌ Erreur lors de la mise à jour', 'error');
            console.error('Erreur update profil:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        const msg = language === 'mg' 
            ? '⚠️ Tena hamafa ny kaontinao ve ianao? Tsy azo ivalozana izany.'
            : '⚠️ Voulez-vous vraiment supprimer votre compte ? Cette action est irréversible.';
        
        if (window.confirm(msg)) {
            setLoading(true);
            try {
                await api.delete('/auth/account', { data: { password: '' } });
                notify(language === 'mg' ? '💔 Voafafa ny kaonty' : '💔 Compte supprimé', 'info');
                logout();
            } catch (err) {
                notify(language === 'mg' ? '❌ Nisy hadisoana' : '❌ Erreur', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleLogout = () => {
        logout();
        notify(language === 'mg' ? '👋 Tafavoaka ianao' : '👋 Déconnecté', 'info');
    };

    if (!user) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner"></div>
                    <p style={{ color: '#B0A5AB', marginTop: 16 }}>{language === 'mg' ? 'Fampidirina...' : 'Chargement...'}</p>
                    <style>{`.spinner{width:44px;height:44px;border:4px solid #F0E8ED;border-top-color:#D4A5C8;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                </div>
            </div>
        );
    }

    const sections = [
        { id: 'info', label: language === 'mg' ? 'Mombamomba' : 'Informations', icon: <FiUser size={18} /> },
        { id: 'cycle', label: language === 'mg' ? 'Tsingerina' : 'Cycle', icon: <FiDroplet size={18} /> },
        { id: 'prefs', label: language === 'mg' ? 'Safidy' : 'Préférences', icon: <FiSettings size={18} /> }
    ];

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 16px', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
            
            {/* Bannière profil */}
            <div style={{ 
                background: 'linear-gradient(135deg, #D4A5C8 0%, #B0889E 40%, #8B6B8E 100%)',
                borderRadius: 28, padding: '40px 44px', marginBottom: 28,
                display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap',
                position: 'relative', overflow: 'hidden'
            }}>
                {/* Décorations */}
                <div style={{ position: 'absolute', top: -30, right: -20, fontSize: '8rem', opacity: 0.08 }}>🌸</div>
                <div style={{ position: 'absolute', bottom: -40, left: -30, fontSize: '6rem', opacity: 0.06 }}>🌺</div>
                
                {/* Avatar */}
                <div style={{
                    width: 100, height: 100, borderRadius: 28,
                    background: 'rgba(255,255,255,0.25)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2.8rem', fontWeight: 700, color: 'white',
                    border: '3px solid rgba(255,255,255,0.3)',
                    flexShrink: 0, position: 'relative', zIndex: 1
                }}>
                    {user.name?.charAt(0)?.toUpperCase() || '🌸'}
                </div>

                {/* Infos */}
                <div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
                    <h1 style={{ fontSize: '2rem', color: 'white', margin: 0, fontWeight: 700 }}>
                        {user.name}
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', margin: '6px 0', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.95rem' }}>
                        <FiMail size={14} /> {user.email}
                    </p>
                    {user.last_login && (
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.8rem' }}>
                            {language === 'mg' ? 'Fidirana farany' : 'Dernière connexion'} : {format(new Date(user.last_login), 'd MMM yyyy à HH:mm', { locale: fr })}
                        </p>
                    )}
                    {!isEditing && (
                        <button onClick={() => setIsEditing(true)}
                            style={{
                                marginTop: 12, padding: '10px 22px', borderRadius: 25,
                                background: 'rgba(255,255,255,0.2)', color: 'white',
                                border: '2px solid rgba(255,255,255,0.4)', fontWeight: 600,
                                cursor: 'pointer', fontSize: '0.9rem',
                                display: 'flex', alignItems: 'center', gap: 6,
                                backdropFilter: 'blur(10px)'
                            }}>
                            <FiEdit3 size={14} /> {language === 'mg' ? 'Hanova ny mombamomba' : 'Modifier le profil'}
                        </button>
                    )}
                </div>
            </div>

            {/* Contenu principal */}
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                
                {/* Sidebar sections */}
                <div style={{ flex: '0 0 220px' }}>
                    <div style={{ 
                        background: 'white', borderRadius: 20, padding: 12,
                        boxShadow: '0 2px 12px rgba(180,140,160,0.08)',
                        border: '1px solid #F0E8ED', position: 'sticky', top: 80
                    }}>
                        {sections.map(s => (
                            <button key={s.id} onClick={() => setActiveSection(s.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 10,
                                    width: '100%', padding: '12px 16px', border: 'none',
                                    borderRadius: 12, cursor: 'pointer', fontSize: '0.9rem',
                                    fontWeight: activeSection === s.id ? 600 : 400,
                                    color: activeSection === s.id ? '#D4A5C8' : '#8B7E84',
                                    background: activeSection === s.id ? '#FDF0F7' : 'transparent',
                                    marginBottom: 4, transition: 'all 0.2s'
                                }}>
                                {s.icon} {s.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Contenu principal */}
                <div style={{ flex: 1, minWidth: 350 }}>
                    
                    {/* ========================================== */}
                    {/* SECTION INFORMATIONS */}
                    {/* ========================================== */}
                    {activeSection === 'info' && (
                        <div style={cardStyle}>
                            <h3 style={sectionTitle}>
                                <FiUser style={{ color: '#D4A5C8' }} /> {language === 'mg' ? 'Mombamomba manokana' : 'Informations personnelles'}
                            </h3>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <InfoRow 
                                    icon={<FiUser size={16} />}
                                    label={language === 'mg' ? 'Anarana' : 'Nom'}
                                    value={isEditing ? (
                                        <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                                            style={inputStyle} placeholder={language === 'mg' ? 'Anaranao' : 'Votre nom'} />
                                    ) : user.name}
                                />
                                <InfoRow 
                                    icon={<FiMail size={16} />}
                                    label={language === 'mg' ? 'Mailaka' : 'Email'}
                                    value={user.email}
                                />
                                {user.date_of_birth && (
                                    <InfoRow 
                                        icon={<FiCalendar size={16} />}
                                        label={language === 'mg' ? 'Taona' : 'Âge'}
                                        value={`${user.age || 'N/A'} ${language === 'mg' ? 'taona' : 'ans'}`}
                                    />
                                )}
                                <InfoRow 
                                    icon={<FiTarget size={16} />}
                                    label={language === 'mg' ? 'Tanjona' : 'Objectif'}
                                    value={isEditing ? (
                                        <select value={form.objective} onChange={e => setForm({...form, objective: e.target.value})}
                                            style={selectStyle}>
                                            <option value="TRACKING">{language === 'mg' ? '�� Fanarahana tsingerina' : '📅 Suivi de cycle'}</option>
                                            <option value="CONCEPTION">{language === 'mg' ? '👶 Fiterahana' : '👶 Conception'}</option>
                                            <option value="PREGNANCY">{language === 'mg' ? '🤰 Bevohoka' : '🤰 Grossesse'}</option>
                                        </select>
                                    ) : (
                                        user.objective === 'TRACKING' ? (language === 'mg' ? '📅 Fanarahana tsingerina' : '📅 Suivi de cycle') :
                                        user.objective === 'CONCEPTION' ? (language === 'mg' ? '👶 Fiterahana' : '👶 Conception') :
                                        user.objective === 'PREGNANCY' ? (language === 'mg' ? '🤰 Bevohoka' : '🤰 Grossesse') : user.objective
                                    )}
                                />
                            </div>
                        </div>
                    )}

                    {/* ========================================== */}
                    {/* SECTION CYCLE */}
                    {/* ========================================== */}
                    {activeSection === 'cycle' && (
                        <div style={cardStyle}>
                            <h3 style={sectionTitle}>
                                <FiDroplet style={{ color: '#FF8B8B' }} /> {language === 'mg' ? 'Tsingerinao' : 'Votre cycle'}
                            </h3>
                            
                            <InfoRow 
                                icon="📅"
                                label={language === 'mg' ? 'Faharetan\'ny tsingerina' : 'Durée du cycle'}
                                value={isEditing ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <StepperBtn onClick={() => setForm({...form, avg_cycle_length: Math.max(15, form.avg_cycle_length - 1)})}>−</StepperBtn>
                                        <span style={stepperValue}>{form.avg_cycle_length}</span>
                                        <StepperBtn onClick={() => setForm({...form, avg_cycle_length: Math.min(45, form.avg_cycle_length + 1)})}>+</StepperBtn>
                                        <span style={{ color: '#8B7E84', fontSize: '0.85rem' }}>{language === 'mg' ? 'andro' : 'jours'}</span>
                                    </div>
                                ) : `${user.avg_cycle_length || 28} ${language === 'mg' ? 'andro' : 'jours'}`}
                            />
                            <InfoRow 
                                icon="🩸"
                                label={language === 'mg' ? 'Faharetan\'ny fadimbolana' : 'Durée des règles'}
                                value={isEditing ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <StepperBtn onClick={() => setForm({...form, avg_period_length: Math.max(1, form.avg_period_length - 1)})}>−</StepperBtn>
                                        <span style={stepperValue}>{form.avg_period_length}</span>
                                        <StepperBtn onClick={() => setForm({...form, avg_period_length: Math.min(10, form.avg_period_length + 1)})}>+</StepperBtn>
                                        <span style={{ color: '#8B7E84', fontSize: '0.85rem' }}>{language === 'mg' ? 'andro' : 'jours'}</span>
                                    </div>
                                ) : `${user.avg_period_length || 5} ${language === 'mg' ? 'andro' : 'jours'}`}
                            />

                            {isEditing && (
                                <div style={{ 
                                    background: '#FDF6F9', borderRadius: 16, padding: 20, marginTop: 20,
                                    display: 'flex', alignItems: 'center', gap: 16
                                }}>
                                    <span style={{ fontSize: '2rem' }}>📅</span>
                                    <p style={{ color: '#8B7E84', fontSize: '0.9rem', margin: 0 }}>
                                        {language === 'mg' 
                                            ? `Tsingerina ${form.avg_cycle_length} andro • Fadimbolana ${form.avg_period_length} andro • Ovulation @ J${form.avg_cycle_length - 14}`
                                            : `Cycle de ${form.avg_cycle_length} jours • Règles de ${form.avg_period_length} jours • Ovulation vers J${form.avg_cycle_length - 14}`
                                        }
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ========================================== */}
                    {/* SECTION PRÉFÉRENCES */}
                    {/* ========================================== */}
                    {activeSection === 'prefs' && (
                        <div style={cardStyle}>
                            <h3 style={sectionTitle}>
                                <FiSettings style={{ color: '#A8D8EA' }} /> {language === 'mg' ? 'Safidy' : 'Préférences'}
                            </h3>
                            
                            <InfoRow 
                                icon={form.theme === 'LIGHT' ? <FiSun size={16} /> : <FiMoon size={16} />}
                                label={language === 'mg' ? 'Endrika' : 'Thème'}
                                value={isEditing ? (
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <ThemeBtn active={form.theme === 'LIGHT'} onClick={() => setForm({...form, theme: 'LIGHT'})}>
                                            ☀️ {language === 'mg' ? 'Mazava' : 'Clair'}
                                        </ThemeBtn>
                                        <ThemeBtn active={form.theme === 'DARK'} onClick={() => setForm({...form, theme: 'DARK'})}>
                                            🌙 {language === 'mg' ? 'Maizina' : 'Sombre'}
                                        </ThemeBtn>
                                    </div>
                                ) : (
                                    user.theme === 'LIGHT' ? '☀️ Clair' : '🌙 Sombre'
                                )}
                            />
                            <InfoRow 
                                icon={<FiGlobe size={16} />}
                                label={language === 'mg' ? 'Fiteny' : 'Langue'}
                                value={isEditing ? (
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <ThemeBtn active={form.language === 'fr'} onClick={() => setForm({...form, language: 'fr'})}>
                                            🇫🇷 Français
                                        </ThemeBtn>
                                        <ThemeBtn active={form.language === 'mg'} onClick={() => setForm({...form, language: 'mg'})}>
                                            🇲🇬 Malagasy
                                        </ThemeBtn>
                                    </div>
                                ) : (
                                    user.language === 'fr' ? '🇫🇷 Français' : '🇲🇬 Malagasy'
                                )}
                            />
                            <InfoRow 
                                icon={<FiBell size={16} />}
                                label={language === 'mg' ? 'Filazana' : 'Notifications'}
                                value={
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: isEditing ? 'pointer' : 'default' }}>
                                        <div onClick={() => isEditing && setForm({...form, notification_enabled: !form.notification_enabled})}
                                            style={{
                                                width: 44, height: 24, borderRadius: 12,
                                                background: form.notification_enabled ? '#B5E8C3' : '#E8D5E0',
                                                position: 'relative', transition: 'all 0.3s',
                                                cursor: isEditing ? 'pointer' : 'default'
                                            }}>
                                            <div style={{
                                                width: 20, height: 20, borderRadius: '50%', background: 'white',
                                                position: 'absolute', top: 2,
                                                left: form.notification_enabled ? 22 : 2,
                                                transition: 'all 0.3s'
                                            }}></div>
                                        </div>
                                        <span style={{ fontSize: '0.85rem', color: '#8B7E84' }}>
                                            {form.notification_enabled ? (language === 'mg' ? 'Mandeha' : 'Activées') : (language === 'mg' ? 'Tsy mandeha' : 'Désactivées')}
                                        </span>
                                    </label>
                                }
                            />
                        </div>
                    )}

                    {/* Boutons d'action */}
                    {isEditing && (
                        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                            <button onClick={handleSave} disabled={loading}
                                style={saveBtnStyle}>
                                <FiSave size={18} /> {loading ? (language === 'mg' ? 'Andraso...' : 'Enregistrement...') : (language === 'mg' ? 'Tehirizo' : 'Enregistrer')}
                            </button>
                            <button onClick={() => setIsEditing(false)}
                                style={cancelBtnStyle}>
                                <FiX size={18} /> {language === 'mg' ? 'Hiala' : 'Annuler'}
                            </button>
                        </div>
                    )}

                    {/* Zone danger */}
                    <div style={{ ...cardStyle, marginTop: 24, border: '2px solid #FFB8B8' }}>
                        <h3 style={{ color: '#E88B8B', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: '1rem' }}>
                            <FiShield /> {language === 'mg' ? 'Faritra mampidi-doza' : 'Zone dangereuse'}
                        </h3>
                        
                        {!showDeleteConfirm ? (
                            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                                <button onClick={handleLogout} style={logoutBtnStyle}>
                                    <FiLogOut size={16} /> {language === 'mg' ? 'Hivoaka' : 'Déconnexion'}
                                </button>
                                <button onClick={() => setShowDeleteConfirm(true)} style={deleteBtnStyle}>
                                    <FiTrash2 size={16} /> {language === 'mg' ? 'Hamafa ny kaonty' : 'Supprimer mon compte'}
                                </button>
                            </div>
                        ) : (
                            <div style={{ background: '#FFF5F5', padding: 20, borderRadius: 14 }}>
                                <p style={{ color: '#E88B8B', fontWeight: 600, marginBottom: 12, fontSize: '0.9rem' }}>
                                    ⚠️ {language === 'mg' ? 'Tsy azo ivalozana izany. Hofafana tanteraka ny angon-drakitrao.' : 'Cette action est irréversible. Toutes vos données seront supprimées.'}
                                </p>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button onClick={handleDeleteAccount} disabled={loading}
                                        style={{ ...deleteBtnStyle, background: '#E88B8B', color: 'white', border: 'none' }}>
                                        <FiTrash2 size={16} /> {language === 'mg' ? 'Manamafy ny famafana' : 'Confirmer la suppression'}
                                    </button>
                                    <button onClick={() => setShowDeleteConfirm(false)}
                                        style={cancelBtnStyle}>
                                        {language === 'mg' ? 'Hiala' : 'Annuler'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// COMPOSANTS
// ==========================================

const InfoRow = ({ icon, label, value }) => (
    <div style={{ 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 0', borderBottom: '1px solid #F5F0F3'
    }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#8B7E84', fontSize: '0.9rem' }}>
            {icon} {label}
        </span>
        <span style={{ fontWeight: 500, color: '#4A3F47', fontSize: '0.9rem' }}>{value}</span>
    </div>
);

const StepperBtn = ({ onClick, children }) => (
    <button onClick={onClick} style={{
        width: 32, height: 32, borderRadius: 8, border: '2px solid #E8D5E0',
        background: 'white', cursor: 'pointer', fontSize: '1.1rem',
        color: '#D4A5C8', fontWeight: 600, display: 'flex',
        alignItems: 'center', justifyContent: 'center'
    }}>
        {children}
    </button>
);

const stepperValue = {
    fontSize: '1.2rem', fontWeight: 600, color: '#4A3F47', minWidth: 30, textAlign: 'center'
};

const ThemeBtn = ({ active, onClick, children }) => (
    <button onClick={onClick} style={{
        padding: '8px 14px', borderRadius: 10,
        border: active ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: active ? '#FDF0F7' : 'white',
        cursor: 'pointer', fontWeight: active ? 600 : 400,
        fontSize: '0.85rem', color: '#4A3F47', transition: 'all 0.2s'
    }}>
        {children}
    </button>
);

const cardStyle = {
    background: 'white', borderRadius: 20, padding: 28,
    boxShadow: '0 2px 12px rgba(180,140,160,0.08)',
    border: '1px solid #F0E8ED'
};

const sectionTitle = {
    display: 'flex', alignItems: 'center', gap: 8,
    color: '#4A3F47', marginBottom: 20, fontSize: '1.1rem'
};

const inputStyle = {
    padding: '8px 14px', borderRadius: 10, border: '2px solid #E8D5E0',
    fontSize: '0.9rem', color: '#4A3F47', outline: 'none', width: 200
};

const selectStyle = {
    padding: '8px 14px', borderRadius: 10, border: '2px solid #E8D5E0',
    fontSize: '0.9rem', color: '#4A3F47', outline: 'none', background: 'white'
};

const saveBtnStyle = {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '14px 28px', borderRadius: 16,
    background: 'linear-gradient(135deg, #D4A5C8, #B0889E)',
    color: 'white', border: 'none', fontWeight: 600,
    fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(180,140,160,0.3)'
};

const cancelBtnStyle = {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '14px 28px', borderRadius: 16,
    background: 'white', color: '#8B7E84',
    border: '2px solid #E8D5E0', fontWeight: 600,
    fontSize: '1rem', cursor: 'pointer'
};

const logoutBtnStyle = {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '12px 24px', borderRadius: 14,
    background: '#F5F0F3', color: '#8B7E84',
    border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
};

const deleteBtnStyle = {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '12px 24px', borderRadius: 14,
    background: 'white', color: '#E88B8B',
    border: '2px solid #FFB8B8', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
};
