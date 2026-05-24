const CommunityModel = require('../models/CommunityModel');
const ApiResponse = require('../utils/apiResponse');

const communityController = {
    
    // Toutes les publications
    getAll: async (req, res, next) => {
        try {
            const { page = 1, limit = 20 } = req.query;
            const offset = (page - 1) * limit;
            const posts = await CommunityModel.findAll(parseInt(limit), offset);
            
            // Vérifier si l'utilisateur a liké chaque post
            if (req.userId) {
                for (let post of posts) {
                    post.is_liked = await CommunityModel.isLiked(post.id, req.userId);
                }
            }
            
            return ApiResponse.success(res, 'Publications', posts);
        } catch (error) {
            next(error);
        }
    },
    
    // Mes publications
    getMyPosts: async (req, res, next) => {
        try {
            const posts = await CommunityModel.findByUser(req.userId);
            return ApiResponse.success(res, 'Mes publications', posts);
        } catch (error) {
            next(error);
        }
    },
    
    // Créer une publication
    create: async (req, res, next) => {
        try {
            const { content, image_url, video_url, category } = req.body;
            
            if (!content || content.trim().length === 0) {
                return ApiResponse.badRequest(res, 'Le contenu est requis');
            }
            
            const post = await CommunityModel.create(req.userId, {
                content: content.trim(),
                image_url: image_url || null,
                video_url: video_url || null,
                category: category || 'ADVICE'
            });
            
            return ApiResponse.created(res, 'Publication créée ! 📝', post);
        } catch (error) {
            next(error);
        }
    },
    
    // Modifier
    update: async (req, res, next) => {
        try {
            const { id } = req.params;
            const post = await CommunityModel.findById(id);
            
            if (!post || post.user_id !== req.userId) {
                return ApiResponse.forbidden(res, 'Non autorisé');
            }
            
            const updated = await CommunityModel.update(id, req.userId, req.body);
            return ApiResponse.success(res, 'Publication modifiée', updated);
        } catch (error) {
            next(error);
        }
    },
    
    // Supprimer
    delete: async (req, res, next) => {
        try {
            const { id } = req.params;
            await CommunityModel.delete(id, req.userId);
            return ApiResponse.success(res, 'Publication supprimée');
        } catch (error) {
            next(error);
        }
    },
    
    // Liker/Unliker
    toggleLike: async (req, res, next) => {
        try {
            const { id } = req.params;
            const result = await CommunityModel.toggleLike(id, req.userId);
            return ApiResponse.success(res, result.liked ? '❤️ Liké' : 'Like retiré', result);
        } catch (error) {
            next(error);
        }
    },
    
    // Commentaires
    getComments: async (req, res, next) => {
        try {
            const { id } = req.params;
            const comments = await CommunityModel.getComments(id);
            return ApiResponse.success(res, 'Commentaires', comments);
        } catch (error) {
            next(error);
        }
    },
    
    // Ajouter un commentaire
    addComment: async (req, res, next) => {
        try {
            const { id } = req.params;
            const { content } = req.body;
            
            if (!content || content.trim().length === 0) {
                return ApiResponse.badRequest(res, 'Le commentaire est requis');
            }
            
            const comment = await CommunityModel.addComment(id, req.userId, content.trim());
            return ApiResponse.created(res, 'Commentaire ajouté 💬', comment);
        } catch (error) {
            next(error);
        }
    },
    
    // Supprimer un commentaire
    deleteComment: async (req, res, next) => {
        try {
            const { commentId } = req.params;
            await CommunityModel.deleteComment(commentId, req.userId);
            return ApiResponse.success(res, 'Commentaire supprimé');
        } catch (error) {
            next(error);
        }
    }
};

module.exports = communityController;
