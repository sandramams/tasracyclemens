import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import api from '../api/axios';
import { 
    FiHeart, FiMessageCircle, FiSend, FiTrash2, FiImage, FiVideo, FiX,
    FiSearch, FiFilter, FiCamera, FiCornerDownRight, FiUser, FiMoreHorizontal
} from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// ==========================================
// COMPOSANT PRINCIPAL
// ==========================================
export const CommunityPage = () => {
    const { user } = useAuth();
    const { notify } = useNotifications();
    const fileInputRef = useRef(null);
    
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Création
    const [newPost, setNewPost] = useState('');
    const [postCategory, setPostCategory] = useState('ADVICE');
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [fileType, setFileType] = useState(null);
    const [publishing, setPublishing] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    
    // Commentaires
    const [showComments, setShowComments] = useState(null);
    const [comments, setComments] = useState({});
    const [newComment, setNewComment] = useState('');
    const [replyTo, setReplyTo] = useState(null); // { postId, commentId, userName }

    useEffect(() => { loadPosts(); }, []);

    const loadPosts = async () => {
        setLoading(true);
        try {
            const res = await api.get('/community');
            setPosts(res.data.data || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    // ===== UPLOAD =====
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) { notify('⚠️ Fichier trop volumineux (max 10MB)', 'error'); return; }
        setSelectedFile(file);
        setFileType(file.type.startsWith('video/') ? 'video' : 'image');
        const reader = new FileReader();
        reader.onload = (e) => setFilePreview(e.target.result);
        reader.readAsDataURL(file);
    };

    const removeFile = () => {
        setSelectedFile(null); setFilePreview(null); setFileType(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // ===== PUBLICATION =====
    const handlePublish = async () => {
        if (!newPost.trim() && !selectedFile) { notify('⚠️ Écrivez quelque chose', 'warning'); return; }
        setPublishing(true);
        try {
            let image_url = null, video_url = null;
            if (selectedFile) {
                const formData = new FormData();
                formData.append('file', selectedFile);
                const uploadRes = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                const fileUrl = uploadRes.data.data?.url || uploadRes.data.data?.relativeUrl || '';
                if (fileType === 'image') image_url = fileUrl;
                if (fileType === 'video') video_url = fileUrl;
            }
            await api.post('/community', {
                content: newPost.trim() || '📷 Publication avec média',
                category: postCategory,
                image_url, video_url
            });
            notify('✅ Publication créée ! 🌸', 'success');
            setNewPost(''); setSelectedFile(null); setFilePreview(null); setFileType(null);
            setShowCreateForm(false);
            await loadPosts();
        } catch (err) {
            notify('❌ Erreur: ' + (err.response?.data?.message || err.message), 'error');
        } finally { setPublishing(false); }
    };

    // ===== LIKES =====
    const handleLike = async (postId) => {
        try {
            const res = await api.post(`/community/${postId}/like`);
            setPosts(prev => prev.map(p => {
                if (p.id === postId) {
                    return { ...p, is_liked: res.data.data?.liked, likes_count: res.data.data?.liked ? (p.likes_count || 0) + 1 : Math.max(0, (p.likes_count || 0) - 1) };
                }
                return p;
            }));
        } catch (err) {}
    };

    // ===== COMMENTAIRES =====
    const toggleComments = async (postId) => {
        if (showComments === postId) { setShowComments(null); setReplyTo(null); }
        else {
            setShowComments(postId);
            try {
                const res = await api.get(`/community/${postId}/comments`);
                setComments({ ...comments, [postId]: res.data.data || [] });
            } catch (err) {}
        }
    };

    const handleAddComment = async (postId, parentId = null) => {
        const text = parentId ? `@${replyTo?.userName} ${newComment.trim()}` : newComment.trim();
        if (!text || text === `@${replyTo?.userName} `) return;
        try {
            const res = await api.post(`/community/${postId}/comments`, { content: text });
            setComments({ ...comments, [postId]: [...(comments[postId] || []), res.data.data] });
            setNewComment('');
            setReplyTo(null);
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p));
        } catch (err) { notify('❌ Erreur', 'error'); }
    };

    const handleReply = (postId, commentId, userName) => {
        setReplyTo({ postId, commentId, userName });
        setNewComment('');
        const input = document.getElementById(`comment-input-${postId}`);
        if (input) { input.focus(); input.placeholder = `Répondre à ${userName}...`; }
    };

    const cancelReply = (postId) => {
        setReplyTo(null);
        setNewComment('');
        const input = document.getElementById(`comment-input-${postId}`);
        if (input) input.placeholder = 'Ajouter un commentaire...';
    };

    const handleDeletePost = async (postId) => {
        if (!window.confirm('Supprimer cette publication ?')) return;
        try { await api.delete(`/community/${postId}`); notify('🗑️ Supprimé', 'success'); setPosts(prev => prev.filter(p => p.id !== postId)); }
        catch (err) { notify('❌ Erreur', 'error'); }
    };

    const handleDeleteComment = async (postId, commentId) => {
        try {
            await api.delete(`/community/${postId}/comments/${commentId}`);
            setComments({ ...comments, [postId]: (comments[postId] || []).filter(c => c.id !== commentId) });
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments_count: Math.max(0, (p.comments_count || 0) - 1) } : p));
        } catch (err) { notify('❌ Erreur', 'error'); }
    };

    // ===== FILTRES =====
    const categories = [
        { value: 'all', label: 'Tout', emoji: '🌍', color: '#D4A5C8' },
        { value: 'ADVICE', label: 'Conseils', emoji: '💡', color: '#FFB88C' },
        { value: 'QUESTION', label: 'Questions', emoji: '❓', color: '#A8D8EA' },
        { value: 'EXPERIENCE', label: 'Expériences', emoji: '📖', color: '#B5E8C3' },
        { value: 'RECIPE', label: 'Recettes', emoji: '🍽️', color: '#FFD4B8' },
        { value: 'EXERCISE', label: 'Exercice', emoji: '🏃‍♀️', color: '#C5E8F7' },
        { value: 'WELLNESS', label: 'Bien-être', emoji: '🧘', color: '#E8D5E0' }
    ];

    const filteredPosts = activeFilter === 'all' ? posts : posts.filter(p => p.category === activeFilter);
    const searchedPosts = searchTerm ? filteredPosts.filter(p => p.content?.toLowerCase().includes(searchTerm.toLowerCase()) || p.user_name?.toLowerCase().includes(searchTerm.toLowerCase())) : filteredPosts;

    if (loading) {
        return (
            <div style={S.centerPage}>
                <div style={S.spinner}></div>
                <p style={{ color: '#B0A5AB', marginTop: 16, fontSize: '1.1rem' }}>Chargement de la communauté...</p>
            </div>
        );
    }

    return (
        <div style={S.page}>
            
            {/* ========== BANNIÈRE ========== */}
            <div style={S.banner}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={S.bannerTitle}>🌸 Communauté TasraCycle</h1>
                    <p style={S.bannerSubtitle}>Un espace bienveillant pour partager, échanger et se soutenir entre femmes</p>
                </div>
                <button onClick={() => setShowCreateForm(!showCreateForm)} style={S.createToggleBtn}>
                    {showCreateForm ? '✕ Fermer' : '✨ Créer une publication'}
                </button>
                <div style={S.bannerDecor1}>🌸</div>
                <div style={S.bannerDecor2}>🌺</div>
            </div>

            {/* ========== STATS ========== */}
            <div style={S.statsRow}>
                <StatCard icon="👥" value={posts.length} label="Publications" color="#D4A5C8" />
                <StatCard icon="💬" value={posts.reduce((s, p) => s + (p.comments_count || 0), 0)} label="Commentaires" color="#A8D8EA" />
                <StatCard icon="❤️" value={posts.reduce((s, p) => s + (p.likes_count || 0), 0)} label="J'aime" color="#FF8B8B" />
                <StatCard icon="🌸" value={new Set(posts.map(p => p.user_id)).size} label="Membres actifs" color="#B5E8C3" />
            </div>

            <div style={S.layout}>
                
                {/* ========== SIDEBAR GAUCHE ========== */}
                <div style={S.sidebar}>
                    
                    {/* Filtres */}
                    <div style={S.card}>
                        <h3 style={S.cardTitle}><FiFilter size={16} /> Catégories</h3>
                        <div style={S.filterList}>
                            {categories.map(c => (
                                <button key={c.value} onClick={() => setActiveFilter(c.value)}
                                    style={S.filterBtn(activeFilter === c.value, c.color)}>
                                    <span>{c.emoji}</span>
                                    <span>{c.label}</span>
                                    {activeFilter === c.value && (
                                        <span style={S.filterCount(c.color)}>
                                            {c.value === 'all' ? posts.length : posts.filter(p => p.category === c.value).length}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Recherche */}
                    <div style={S.card}>
                        <h3 style={S.cardTitle}><FiSearch size={16} /> Rechercher</h3>
                        <div style={S.searchBox}>
                            <FiSearch style={{ color: '#B0A5AB', flexShrink: 0 }} />
                            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                placeholder="Rechercher..." style={S.searchInput} />
                            {searchTerm && <button onClick={() => setSearchTerm('')} style={S.clearSearch}><FiX size={14} /></button>}
                        </div>
                    </div>

                    {/* Règles */}
                    <div style={S.card}>
                        <h3 style={S.cardTitle}>📋 Règles</h3>
                        <ul style={S.rulesList}>
                            <li>🤝 Respect mutuel</li>
                            <li>💬 Bienveillance</li>
                            <li>🔒 Pas d'infos personnelles</li>
                            <li>📸 Photos appropriées</li>
                            <li>🚫 Pas de spam</li>
                        </ul>
                    </div>
                </div>

                {/* ========== CONTENU PRINCIPAL ========== */}
                <div style={S.mainContent}>
                    
                    {/* Formulaire de création */}
                    {showCreateForm && (
                        <div style={S.createCard}>
                            <div style={S.createHeader}>
                                <div style={S.avatar('#D4A5C8')}>{user?.name?.charAt(0)?.toUpperCase()}</div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontWeight: 600, color: '#4A3F47', margin: 0 }}>{user?.name}</p>
                                </div>
                                <button onClick={() => setShowCreateForm(false)} style={S.iconBtn}><FiX size={20} /></button>
                            </div>
                            
                            <textarea value={newPost} onChange={e => setNewPost(e.target.value)}
                                placeholder="Partagez un conseil, une expérience, une question..."
                                style={S.textarea} rows={4} />
                            
                            {filePreview && (
                                <div style={S.previewContainer}>
                                    {fileType === 'image' ? <img src={filePreview} alt="Aperçu" style={S.previewMedia} /> :
                                    <video src={filePreview} controls style={S.previewMedia} />}
                                    <button onClick={removeFile} style={S.removeFileBtn}><FiX size={16} /></button>
                                </div>
                            )}
                            
                            <div style={S.createFooter}>
                                <div style={S.createActions}>
                                    <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*,video/*" style={{ display: 'none' }} />
                                    <button onClick={() => fileInputRef.current?.click()} style={S.mediaBtn}><FiImage size={18} /> Photo</button>
                                    <button onClick={() => fileInputRef.current?.click()} style={S.mediaBtn}><FiVideo size={18} /> Vidéo</button>
                                    <div style={{ display: 'flex', gap: 4, marginLeft: 8 }}>
                                        {categories.filter(c => c.value !== 'all').slice(0, 4).map(c => (
                                            <button key={c.value} onClick={() => setPostCategory(c.value)}
                                                style={S.catBtn(postCategory === c.value, c.color)} title={c.label}>{c.emoji}</button>
                                        ))}
                                    </div>
                                </div>
                                <button onClick={handlePublish} disabled={(!newPost.trim() && !selectedFile) || publishing}
                                    style={S.publishBtn}>
                                    <FiSend size={16} /> {publishing ? 'Publication...' : 'Publier'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Liste des publications */}
                    {searchedPosts.length === 0 ? (
                        <div style={S.emptyState}>
                            <span style={{ fontSize: '4rem', display: 'block', marginBottom: 16 }}>📝</span>
                            <h3 style={{ color: '#4A3F47', marginBottom: 8 }}>{searchTerm ? 'Aucun résultat' : 'Aucune publication'}</h3>
                            <p style={{ color: '#8B7E84', marginBottom: 20 }}>{searchTerm ? 'Essayez un autre mot-clé' : 'Soyez la première à partager !'}</p>
                            {!showCreateForm && (
                                <button onClick={() => setShowCreateForm(true)} style={S.emptyBtn}>✨ Créer une publication</button>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 40 }}>
                            {searchedPosts.map(post => (
                                <div key={post.id} style={S.postCard}>
                                    
                                    {/* En-tête du post */}
                                    <div style={S.postHeader}>
                                        <div style={S.avatar(post.category ? categories.find(c => c.value === post.category)?.color : '#D4A5C8')}>
                                            {post.user_name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <p style={S.postUserName}>{post.user_name}</p>
                                                <span style={S.postCatBadge}>
                                                    {categories.find(c => c.value === post.category)?.emoji}
                                                </span>
                                            </div>
                                            <p style={S.postDate}>
                                                {post.created_at ? format(new Date(post.created_at), 'd MMMM yyyy à HH:mm', { locale: fr }) : ''}
                                            </p>
                                        </div>
                                        {post.user_id === user?.id && (
                                            <button onClick={() => handleDeletePost(post.id)} style={S.iconBtn} title="Supprimer">
                                                <FiTrash2 size={16} />
                                            </button>
                                        )}
                                    </div>

                                    {/* Contenu */}
                                    <div style={S.postBody}>
                                        {post.content && <p style={S.postContent}>{post.content}</p>}
                                        {post.image_url && <img src={post.image_url} alt="Publication" style={S.postMedia} />}
                                        {post.video_url && <video src={post.video_url} controls style={S.postMedia} />}
                                    </div>

                                    {/* Actions */}
                                    <div style={S.postActions}>
                                        <button onClick={() => handleLike(post.id)} style={S.actionBtn(post.is_liked)}>
                                            <FiHeart size={20} fill={post.is_liked ? '#E85D5D' : 'none'} color={post.is_liked ? '#E85D5D' : '#B0A5AB'} />
                                            <span>{post.likes_count || 0} J'aime{post.likes_count > 1 ? 's' : ''}</span>
                                        </button>
                                        <button onClick={() => toggleComments(post.id)} style={S.actionBtn(false)}>
                                            <FiMessageCircle size={20} />
                                            <span>{post.comments_count || 0} Commentaire{post.comments_count > 1 ? 's' : ''}</span>
                                        </button>
                                    </div>

                                    {/* Commentaires */}
                                    {showComments === post.id && (
                                        <div style={S.commentsSection}>
                                            <div style={S.commentsList}>
                                                {(comments[post.id] || []).map(c => (
                                                    <div key={c.id} style={S.commentItem}>
                                                        <div style={S.commentAvatar}>{c.user_name?.charAt(0)?.toUpperCase()}</div>
                                                        <div style={{ flex: 1 }}>
                                                            <div style={S.commentBubble}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <strong style={S.commentName}>{c.user_name}</strong>
                                                                    <span style={S.commentTime}>
                                                                        {c.created_at ? format(new Date(c.created_at), 'HH:mm', { locale: fr }) : ''}
                                                                    </span>
                                                                </div>
                                                                <p style={S.commentText}>{c.content}</p>
                                                            </div>
                                                            <div style={S.commentActions}>
                                                                <button onClick={() => handleReply(post.id, c.id, c.user_name)} style={S.replyBtn}>
                                                                    <FiCornerDownRight size={12} /> Répondre
                                                                </button>
                                                                {c.user_id === user?.id && (
                                                                    <button onClick={() => handleDeleteComment(post.id, c.id)} style={S.replyBtn}>
                                                                        <FiTrash2 size={12} /> Supprimer
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            
                                            {/* Input commentaire */}
                                            <div style={S.commentInputRow}>
                                                {replyTo && (
                                                    <div style={S.replyBanner}>
                                                        <span>Réponse à <strong>{replyTo.userName}</strong></span>
                                                        <button onClick={() => cancelReply(post.id)} style={S.iconBtn}><FiX size={14} /></button>
                                                    </div>
                                                )}
                                                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                                    <div style={S.commentAvatar}>{user?.name?.charAt(0)?.toUpperCase()}</div>
                                                    <input
                                                        id={`comment-input-${post.id}`}
                                                        value={newComment}
                                                        onChange={e => setNewComment(e.target.value)}
                                                        placeholder={replyTo ? `Répondre à ${replyTo.userName}...` : 'Ajouter un commentaire...'}
                                                        style={S.commentInput}
                                                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddComment(post.id, replyTo?.commentId); } }}
                                                    />
                                                    <button onClick={() => handleAddComment(post.id, replyTo?.commentId)} disabled={!newComment.trim()}
                                                        style={S.commentSendBtn}>
                                                        <FiSend size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// ==========================================
// COMPOSANTS
// ==========================================
const StatCard = ({ icon, value, label, color }) => (
    <div style={S.statCard}>
        <span style={{ fontSize: '2rem' }}>{icon}</span>
        <strong style={{ ...S.statValue, color }}>{value}</strong>
        <span style={S.statLabel}>{label}</span>
    </div>
);

// ==========================================
// STYLES
// ==========================================
const S = {
    page: { maxWidth: 1300, margin: '0 auto', padding: '0 20px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    centerPage: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
    spinner: { width: 48, height: 48, border: '4px solid #F0E8ED', borderTopColor: '#D4A5C8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },

    // Bannière
    banner: {
        background: 'linear-gradient(135deg, #FDF0F7 0%, #F0E8F8 40%, #E8F4F8 100%)',
        borderRadius: 28, padding: '40px 48px', marginBottom: 28,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 24, position: 'relative', overflow: 'hidden'
    },
    bannerTitle: { fontSize: '2.2rem', color: '#4A3F47', margin: 0, fontWeight: 700 },
    bannerSubtitle: { color: '#8B7E84', marginTop: 8, fontSize: '1.05rem' },
    bannerDecor1: { position: 'absolute', top: -30, right: -20, fontSize: '8rem', opacity: 0.08 },
    bannerDecor2: { position: 'absolute', bottom: -30, left: 30, fontSize: '6rem', opacity: 0.06 },
    createToggleBtn: {
        padding: '16px 32px', borderRadius: 30, background: '#D4A5C8', color: 'white',
        border: 'none', fontWeight: 600, fontSize: '1.05rem', cursor: 'pointer',
        boxShadow: '0 6px 20px rgba(180,140,160,0.3)', position: 'relative', zIndex: 1
    },

    // Stats
    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 },
    statCard: {
        background: 'white', borderRadius: 20, padding: 24, textAlign: 'center',
        boxShadow: '0 2px 12px rgba(180,140,160,0.06)', border: '1px solid #F0E8ED'
    },
    statValue: { fontSize: '2rem', display: 'block', margin: '4px 0' },
    statLabel: { fontSize: '0.85rem', color: '#8B7E84' },

    // Layout
    layout: { display: 'flex', gap: 28, flexWrap: 'wrap' },
    sidebar: { width: 280, flexShrink: 0 },
    mainContent: { flex: 1, minWidth: 0 },

    // Cards
    card: { background: 'white', borderRadius: 18, padding: 22, boxShadow: '0 2px 8px rgba(180,140,160,0.05)', border: '1px solid #F0E8ED', marginBottom: 18 },
    cardTitle: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.95rem', color: '#4A3F47', marginBottom: 16, fontWeight: 600 },

    // Filters
    filterList: { display: 'flex', flexDirection: 'column', gap: 3 },
    filterBtn: (active, color) => ({
        display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between',
        padding: '11px 16px', borderRadius: 12, border: active ? `2px solid ${color}` : '2px solid transparent',
        background: active ? `${color}15` : 'transparent', cursor: 'pointer',
        fontSize: '0.88rem', fontWeight: active ? 600 : 400,
        color: active ? color : '#4A3F47', width: '100%', textAlign: 'left', transition: 'all 0.2s'
    }),
    filterCount: (color) => ({ background: color, color: 'white', borderRadius: 10, padding: '2px 10px', fontSize: '0.7rem', fontWeight: 600 }),

    // Search
    searchBox: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 14, background: '#FDF6F9', border: '2px solid #F0E8ED' },
    searchInput: { border: 'none', background: 'transparent', outline: 'none', fontSize: '0.88rem', width: '100%', fontFamily: 'inherit', color: '#4A3F47' },
    clearSearch: { background: 'none', border: 'none', color: '#B0A5AB', cursor: 'pointer', padding: 2 },

    // Rules
    rulesList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.85rem', color: '#8B7E84' },

    // Avatar
    avatar: (color) => ({
        width: 44, height: 44, borderRadius: '50%', background: color || '#D4A5C8',
        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 600, fontSize: '1.1rem', flexShrink: 0
    }),
    iconBtn: { background: 'none', border: 'none', color: '#B0A5AB', cursor: 'pointer', padding: 4, borderRadius: 8 },

    // Create
    createCard: { background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 16px rgba(180,140,160,0.1)', border: '1px solid #F0E8ED', marginBottom: 24 },
    createHeader: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 },
    textarea: { width: '100%', padding: 18, borderRadius: 16, border: '2px solid #E8D5E0', resize: 'vertical', fontSize: '0.95rem', outline: 'none', fontFamily: 'inherit', color: '#4A3F47', marginBottom: 14, minHeight: 80 },
    previewContainer: { position: 'relative', marginBottom: 14, borderRadius: 14, overflow: 'hidden' },
    previewMedia: { width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 14 },
    removeFileBtn: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    createFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
    createActions: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    mediaBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px', borderRadius: 22, border: '2px solid #E8D5E0', background: 'white', cursor: 'pointer', fontSize: '0.85rem', color: '#8B7E84', fontWeight: 500, transition: 'all 0.2s' },
    catBtn: (active, color) => ({ padding: '10px 14px', borderRadius: 22, border: active ? `2px solid ${color}` : '2px solid #E8D5E0', background: active ? `${color}15` : 'white', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s' }),
    publishBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 28, background: '#D4A5C8', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem', boxShadow: '0 4px 16px rgba(180,140,160,0.3)' },

    // Posts
    emptyState: { textAlign: 'center', padding: 80, background: 'white', borderRadius: 20, boxShadow: '0 2px 8px rgba(180,140,160,0.05)' },
    emptyBtn: { padding: '14px 32px', borderRadius: 28, background: '#D4A5C8', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' },
    postCard: { background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 12px rgba(180,140,160,0.07)', border: '1px solid #F0E8ED', transition: 'all 0.2s' },
    postHeader: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 },
    postUserName: { fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '0.95rem' },
    postCatBadge: { fontSize: '1rem', marginLeft: 4 },
    postDate: { color: '#B0A5AB', fontSize: '0.78rem', margin: '2px 0 0' },
    postBody: { marginBottom: 18 },
    postContent: { color: '#4A3F47', fontSize: '1rem', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' },
    postMedia: { width: '100%', maxHeight: 500, objectFit: 'cover', borderRadius: 14, marginTop: 14 },
    postActions: { display: 'flex', gap: 28, paddingTop: 18, borderTop: '1px solid #F5F0F3' },
    actionBtn: (liked) => ({
        display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none',
        cursor: 'pointer', color: liked ? '#E85D5D' : '#B0A5AB', fontSize: '0.9rem',
        fontWeight: 500, padding: '8px 0', transition: 'all 0.2s'
    }),

    // Comments
    commentsSection: { marginTop: 18, padding: '20px 24px', background: '#FDF6F9', borderRadius: 18 },
    commentsList: { marginBottom: 16, maxHeight: 400, overflowY: 'auto' },
    commentItem: { display: 'flex', gap: 12, marginBottom: 16 },
    commentAvatar: { width: 36, height: 36, borderRadius: '50%', background: '#E8D5E0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.8rem', color: '#8B7E84', flexShrink: 0 },
    commentBubble: { background: 'white', borderRadius: 16, padding: '12px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
    commentName: { fontSize: '0.82rem', color: '#D4A5C8' },
    commentTime: { fontSize: '0.68rem', color: '#B0A5AB' },
    commentText: { margin: '6px 0 0', fontSize: '0.88rem', color: '#4A3F47', lineHeight: 1.5, whiteSpace: 'pre-wrap' },
    commentActions: { display: 'flex', gap: 14, marginTop: 6, paddingLeft: 4 },
    replyBtn: { display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#8B7E84', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 500, padding: '2px 0' },
    commentInputRow: { marginTop: 14 },
    replyBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 12px', background: '#F0E8F8', borderRadius: 10, marginBottom: 10, fontSize: '0.78rem', color: '#8B7E84' },
    commentInput: { flex: 1, padding: '12px 18px', borderRadius: 22, border: '2px solid #E8D5E0', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', color: '#4A3F47' },
    commentSendBtn: { width: 42, height: 42, borderRadius: '50%', background: '#D4A5C8', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
};
