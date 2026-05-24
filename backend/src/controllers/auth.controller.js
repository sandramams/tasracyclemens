const { UserModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const TokenHelper = require('../utils/tokenHelper');
const HashHelper = require('../utils/hashHelper');

const authController = {
    register: async (req, res, next) => {
        try {
            const { email, password, name } = req.body;
            if (!email || !password || !name) return ApiResponse.badRequest(res, 'Champs requis');
            if (await UserModel.findByEmail(email)) return ApiResponse.conflict(res, 'Email existant');
            const hash = await HashHelper.hash(password);
            const user = await UserModel.create({ email, password_hash: hash, name });
            const p = { userId: user.id, email: user.email };
            const { password_hash: _, ...safe } = user;
            return ApiResponse.created(res, 'Inscription OK', {
                user: safe,
                accessToken: TokenHelper.genAccess(p),
                refreshToken: TokenHelper.genRefresh(p)
            });
        } catch (e) { next(e); }
    },

    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;
            const user = await UserModel.findByEmail(email);
            if (!user || !(await HashHelper.compare(password, user.password_hash))) {
                return ApiResponse.unauthorized(res, 'Identifiants incorrects');
            }
            await UserModel.updateLastLogin(user.id);
            const p = { userId: user.id, email: user.email };
            const { password_hash: _, ...safe } = user;
            return ApiResponse.success(res, 'Connexion OK', {
                user: safe,
                accessToken: TokenHelper.genAccess(p),
                refreshToken: TokenHelper.genRefresh(p)
            });
        } catch (e) { next(e); }
    },

    getProfile: async (req, res, next) => {
        try {
            const user = await UserModel.findById(req.userId);
            if (!user) return ApiResponse.notFound(res);
            const { password_hash: _, ...safe } = user;
            return ApiResponse.success(res, 'Profil', safe);
        } catch (e) { next(e); }
    },

    // 🔥 CORRIGÉ : Gère à la fois le profil ET le mot de passe
    updateProfile: async (req, res, next) => {
        try {
            const allowedFields = [
                'name', 'objective', 'avg_cycle_length', 'avg_period_length',
                'notification_enabled', 'theme', 'language', 'age'
            ];
            
            const updateData = {};
            for (const field of allowedFields) {
                if (req.body[field] !== undefined) {
                    updateData[field] = req.body[field];
                }
            }
            
            // 🔥 Gérer le changement de mot de passe
            if (req.body.password) {
                const hash = await HashHelper.hash(req.body.password);
                await UserModel.updatePassword(req.userId, hash);
            }
            
            if (Object.keys(updateData).length > 0) {
                await UserModel.update(req.userId, updateData);
            }
            
            const user = await UserModel.findById(req.userId);
            const { password_hash: _, ...safe } = user;
            
            return ApiResponse.success(res, 'Profil mis à jour', safe);
        } catch (e) {
            console.error('❌ Erreur updateProfile:', e);
            next(e);
        }
    },

    logout: (req, res) => ApiResponse.success(res, 'Déconnecté')
};

module.exports = authController;
