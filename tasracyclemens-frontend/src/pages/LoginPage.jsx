import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { useTranslation } from '../hooks/useTranslation';
import { FiMail, FiLock, FiEye, FiEyeOff, FiHeart } from 'react-icons/fi';

export const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { notify } = useNotifications();
    const { t, language } = useTranslation();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            notify(language === 'mg' ? 'Tafiditra ianao ! 👋' : 'Connexion réussie ! 👋', 'success');
            navigate('/dashboard');
        } catch (error) {
            notify(error.response?.data?.message || (language === 'mg' ? 'Hadisoana' : 'Erreur de connexion'), 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            {/* Fond décoratif */}
            <div style={bgDecoration1}></div>
            <div style={bgDecoration2}></div>
            <div style={bgDecoration3}></div>

            {/* Carte principale */}
            <div style={mainCardStyle}>
                {/* === COLONNE GAUCHE - FORMULAIRE === */}
                <div style={leftPanelStyle}>
                    <div style={{ maxWidth: 400, width: '100%' }}>
                        {/* Logo */}
                        <div style={{ textAlign: 'center', marginBottom: 32 }}>
                            <div style={{
                                width: 64, height: 64, borderRadius: 20,
                                background: 'linear-gradient(135deg, #D4A5C8, #B0889E)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 16px',
                                boxShadow: '0 8px 24px rgba(180,140,160,0.3)'
                            }}>
                                <span style={{ fontSize: '2rem' }}>🌸</span>
                            </div>
                            <h1 style={{ fontSize: '1.6rem', color: '#4A3F47', margin: '0 0 4px', fontWeight: 700 }}>
                                {language === 'mg' ? 'Tonga soa indray' : 'Content de vous revoir'}
                            </h1>
                            <p style={{ color: '#8B7E84', margin: 0, fontSize: '0.9rem' }}>
                                {language === 'mg' ? 'Midira amin\'ny kaontinao' : 'Connectez-vous à votre compte'}
                            </p>
                        </div>

                        {/* Formulaire */}
                        <form onSubmit={handleSubmit}>
                            {/* Email */}
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>
                                    {language === 'mg' ? 'Mailaka' : 'Email'}
                                </label>
                                <div style={inputWrapperStyle}>
                                    <FiMail style={inputIconStyle} />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder={language === 'mg' ? 'mailaka@example.com' : 'votre@email.com'}
                                        style={inputStyle}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Mot de passe */}
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>
                                    {language === 'mg' ? 'Tenimiafina' : 'Mot de passe'}
                                </label>
                                <div style={inputWrapperStyle}>
                                    <FiLock style={inputIconStyle} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        style={inputStyle}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={eyeBtnStyle}
                                    >
                                        {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Options */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.85rem', color: '#8B7E84' }}>
                                    <input type="checkbox" style={{ accentColor: '#D4A5C8' }} />
                                    {language === 'mg' ? 'Tsarovy aho' : 'Se souvenir de moi'}
                                </label>
                                <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: '#D4A5C8', textDecoration: 'none', fontWeight: 500 }}>
                                    {language === 'mg' ? 'Hadino ny tenimiafina?' : 'Mot de passe oublié ?'}
                                </Link>
                            </div>

                            {/* Bouton */}
                            <button
                                type="submit"
                                disabled={loading}
                                style={submitBtnStyle}
                                onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'}
                                onMouseLeave={e => e.target.style.transform = 'translateY(0)'}
                            >
                                {loading ? (
                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                        <span className="btn-spinner"></span>
                                        {language === 'mg' ? 'Andraso...' : 'Connexion...'}
                                    </span>
                                ) : (
                                    language === 'mg' ? 'Hiditra' : 'Se connecter'
                                )}
                            </button>
                        </form>

                        {/* Séparateur */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
                            <div style={{ flex: 1, height: 1, background: '#F0E8ED' }}></div>
                            <span style={{ fontSize: '0.8rem', color: '#B0A5AB' }}>
                                {language === 'mg' ? 'na' : 'ou'}
                            </span>
                            <div style={{ flex: 1, height: 1, background: '#F0E8ED' }}></div>
                        </div>

                        {/* Lien inscription */}
                        <p style={{ textAlign: 'center', color: '#8B7E84', fontSize: '0.9rem', margin: 0 }}>
                            {language === 'mg' ? 'Mbola tsy manana kaonty?' : 'Pas encore de compte ?'}{' '}
                            <Link to="/register" style={{ color: '#D4A5C8', fontWeight: 600, textDecoration: 'none' }}>
                                {language === 'mg' ? 'Hisoratra anarana' : 'S\'inscrire'}
                            </Link>
                        </p>
                    </div>
                </div>

                {/* === COLONNE DROITE - DESCRIPTION === */}
                <div style={rightPanelStyle}>
                    <div style={{ position: 'relative', zIndex: 1, padding: '40px 20px', textAlign: 'center' }}>
                        {/* Icône principale */}
                        <div style={{
                            width: 100, height: 100, borderRadius: 30,
                            background: 'rgba(255,255,255,0.2)',
                            backdropFilter: 'blur(10px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 28px',
                            fontSize: '3rem'
                        }}>
                            🌸
                        </div>

                        <h2 style={{ 
                            fontSize: '1.8rem', color: 'white', fontWeight: 700, 
                            marginBottom: 16, lineHeight: 1.3 
                        }}>
                            {language === 'mg' 
                                ? 'TasraCycleMens' 
                                : 'TasraCycleMens'}
                        </h2>
                        
                        <p style={{ 
                            color: 'rgba(255,255,255,0.9)', fontSize: '1rem', 
                            lineHeight: 1.7, marginBottom: 32, maxWidth: 350, margin: '0 auto 32px' 
                        }}>
                            {language === 'mg'
                                ? 'Araho mora foana ny tsingerinao, fantaro ny andro mahavokatra, ary raketo an-tsoratra ny soritr\'aretinao. Miaraka aminao izahay isaky ny dingana.'
                                : 'Suivez votre cycle facilement, découvrez vos jours fertiles, et notez vos symptômes. Nous vous accompagnons à chaque étape.'}
                        </p>

                        {/* Features */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 300, margin: '0 auto' }}>
                            {[
                                { 
                                    icon: '📅', 
                                    title: language === 'mg' ? 'Fanarahana tsingerina' : 'Suivi du cycle',
                                    desc: language === 'mg' ? 'Fantaro mialoha ny fadimbolanao' : 'Prédictions précises de vos règles'
                                },
                                { 
                                    icon: '🔮', 
                                    title: language === 'mg' ? 'Vinavina fahavokarana' : 'Prédictions fertilité',
                                    desc: language === 'mg' ? 'Fantaro ny andro mety hahavokatra' : 'Identifiez votre fenêtre fertile'
                                },
                                { 
                                    icon: '📝', 
                                    title: language === 'mg' ? 'Diary isan\'andro' : 'Journal quotidien',
                                    desc: language === 'mg' ? 'Raketo ny soritr\'aretinao' : 'Notez vos symptômes et humeurs'
                                }
                            ].map((feature, i) => (
                                <div key={i} style={{
                                    display: 'flex', alignItems: 'center', gap: 14,
                                    padding: '14px 18px',
                                    background: 'rgba(255,255,255,0.15)',
                                    backdropFilter: 'blur(10px)',
                                    borderRadius: 16,
                                    border: '1px solid rgba(255,255,255,0.2)'
                                }}>
                                    <span style={{ fontSize: '1.6rem', flexShrink: 0 }}>{feature.icon}</span>
                                    <div style={{ textAlign: 'left' }}>
                                        <p style={{ color: 'white', fontWeight: 600, margin: 0, fontSize: '0.9rem' }}>{feature.title}</p>
                                        <p style={{ color: 'rgba(255,255,255,0.7)', margin: '2px 0 0', fontSize: '0.8rem' }}>{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Citation */}
                        <p style={{ 
                            color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', 
                            fontStyle: 'italic', marginTop: 32, lineHeight: 1.6 
                        }}>
                            {language === 'mg'
                                ? '"Ny fahafantarana ny vatanao no dingana voalohany mankany amin\'ny fahasalamana tsaratsara kokoa."'
                                : '"Connaître son corps est le premier pas vers une meilleure santé."'}
                        </p>
                    </div>

                    {/* Cercles décoratifs */}
                    <div style={{
                        position: 'absolute', bottom: -40, right: -40,
                        width: 200, height: 200, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.05)',
                    }}></div>
                    <div style={{
                        position: 'absolute', top: -30, left: -30,
                        width: 120, height: 120, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.08)',
                    }}></div>
                </div>
            </div>

            {/* Styles */}
            <style>{`
                .btn-spinner {
                    width: 18px; height: 18px;
                    border: 2px solid rgba(255,255,255,0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: spin 0.6s linear infinite;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

// === STYLES ===

const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Segoe UI', system-ui, sans-serif"
};

const bgDecoration1 = {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 500,
    height: 500,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #FDF0F7, #F0E8F8)',
    opacity: 0.4,
    zIndex: 0
};

const bgDecoration2 = {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #E8F4F8, #FDF0F7)',
    opacity: 0.3,
    zIndex: 0
};

const bgDecoration3 = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 800,
    height: 800,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(212,165,200,0.05) 0%, transparent 70%)',
    zIndex: 0
};

const mainCardStyle = {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    width: '100%',
    maxWidth: 960,
    minHeight: 600,
    borderRadius: 28,
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(180,140,160,0.2), 0 0 0 1px rgba(0,0,0,0.05)',
    background: 'white'
};

const leftPanelStyle = {
    flex: '1 1 55%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    background: 'white'
};

const rightPanelStyle = {
    flex: '1 1 45%',
    background: 'linear-gradient(160deg, #D4A5C8 0%, #B0889E 40%, #8B6B8E 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden'
};

const inputGroupStyle = {
    marginBottom: 20
};

const labelStyle = {
    display: 'block',
    marginBottom: 6,
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#4A3F47'
};

const inputWrapperStyle = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
};

const inputIconStyle = {
    position: 'absolute',
    left: 16,
    color: '#B0A5AB',
    fontSize: '1.1rem',
    zIndex: 1
};

const inputStyle = {
    width: '100%',
    padding: '14px 16px 14px 44px',
    borderRadius: 14,
    border: '2px solid #E8D5E0',
    fontSize: '0.95rem',
    color: '#4A3F47',
    outline: 'none',
    transition: 'all 0.2s',
    background: '#FDF6F9',
    fontFamily: 'inherit'
};

const eyeBtnStyle = {
    position: 'absolute',
    right: 12,
    background: 'none',
    border: 'none',
    color: '#B0A5AB',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
    alignItems: 'center'
};

const submitBtnStyle = {
    width: '100%',
    padding: '15px',
    borderRadius: 14,
    border: 'none',
    background: 'linear-gradient(135deg, #D4A5C8, #B0889E)',
    color: 'white',
    fontSize: '1.05rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 6px 20px rgba(180,140,160,0.35)',
    fontFamily: 'inherit'
};

// Media query pour responsive
const mediaStyle = `
    @media (max-width: 768px) {
        .main-card {
            flex-direction: column;
            max-width: 440px;
        }
        .right-panel {
            display: none;
        }
    }
`;
