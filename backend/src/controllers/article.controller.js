const { ArticleModel, UserSavedArticleModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Articles', await ArticleModel.findAll(req.query)); }
        catch (e) { next(e); }
    },
    getFeatured: async (req, res, next) => {
        try { return ApiResponse.success(res, 'À la une', await ArticleModel.findFeatured()); }
        catch (e) { next(e); }
    },
    getBySlug: async (req, res, next) => {
        try {
            const article = await ArticleModel.findBySlug(req.params.slug);
            if (!article) return ApiResponse.notFound(res);
            await ArticleModel.incrementViews(article.id);
            return ApiResponse.success(res, 'Article', article);
        } catch (e) { next(e); }
    },
    search: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Résultats', await ArticleModel.search(req.query.q)); }
        catch (e) { next(e); }
    },
    saveArticle: async (req, res, next) => {
        try {
            await UserSavedArticleModel.save(req.userId, req.params.id);
            return ApiResponse.success(res, 'Article sauvegardé');
        } catch (e) { next(e); }
    },
    getSaved: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Favoris', await UserSavedArticleModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    unsaveArticle: async (req, res, next) => {
        try {
            await UserSavedArticleModel.unsave(req.userId, req.params.id);
            return ApiResponse.success(res, 'Retiré des favoris');
        } catch (e) { next(e); }
    }
};