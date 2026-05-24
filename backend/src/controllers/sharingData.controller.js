const pool = require('../config/database');
const ApiResponse = require('../utils/apiResponse');
const SharingMessageModel = require('../models/SharingMessageModel');

const sharingDataController = {
    
    // Voir les cycles de la personne qui partage avec moi
    getSharedCycles: async (req, res, next) => {
        try {
            const { sharingId } = req.params;
            
            // Vérifier que le partage est actif et que j'y ai accès
            const [sharing] = await pool.execute(
                `SELECT * FROM sharing 
                 WHERE id = ? AND shared_with_user_id = ? AND status = 'ACCEPTED'`,
                [sharingId, req.userId]
            );
            
            if (sharing.length === 0) {
                return ApiResponse.forbidden(res, 'Accès non autorisé');
            }
            
            if (!sharing[0].share_cycles) {
                return ApiResponse.forbidden(res, 'Les cycles ne sont pas partagés');
            }
            
            const [cycles] = await pool.execute(
                `SELECT * FROM cycles WHERE user_id = ? ORDER BY start_date DESC LIMIT 6`,
                [sharing[0].owner_id]
            );
            
            return ApiResponse.success(res, 'Cycles partagés', cycles);
        } catch (error) {
            next(error);
        }
    },
    
    // Voir les symptômes récents
    getSharedSymptoms: async (req, res, next) => {
        try {
            const { sharingId } = req.params;
            
            const [sharing] = await pool.execute(
                `SELECT * FROM sharing 
                 WHERE id = ? AND shared_with_user_id = ? AND status = 'ACCEPTED'`,
                [sharingId, req.userId]
            );
            
            if (sharing.length === 0) {
                return ApiResponse.forbidden(res, 'Accès non autorisé');
            }
            
            if (!sharing[0].share_symptoms) {
                return ApiResponse.forbidden(res, 'Les symptômes ne sont pas partagés');
            }
            
            const [logs] = await pool.execute(
                `SELECT dl.log_date, dl.period_flow, dl.mood, dl.notes,
                        (SELECT GROUP_CONCAT(s.name SEPARATOR ', ') 
                         FROM daily_symptoms ds 
                         JOIN symptoms s ON ds.symptom_id = s.id 
                         WHERE ds.daily_log_id = dl.id) as symptoms_list
                 FROM daily_logs dl
                 WHERE dl.user_id = ? AND dl.log_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                 ORDER BY dl.log_date DESC`,
                [sharing[0].owner_id]
            );
            
            return ApiResponse.success(res, 'Symptômes partagés', logs);
        } catch (error) {
            next(error);
        }
    },
    
    // Voir la température
    getSharedTemperature: async (req, res, next) => {
        try {
            const { sharingId } = req.params;
            
            const [sharing] = await pool.execute(
                `SELECT * FROM sharing 
                 WHERE id = ? AND shared_with_user_id = ? AND status = 'ACCEPTED'`,
                [sharingId, req.userId]
            );
            
            if (sharing.length === 0 || !sharing[0].share_temperature) {
                return ApiResponse.forbidden(res, 'Accès non autorisé');
            }
            
            const [temps] = await pool.execute(
                `SELECT log_date, temperature FROM daily_logs 
                 WHERE user_id = ? AND temperature IS NOT NULL 
                 ORDER BY log_date DESC LIMIT 30`,
                [sharing[0].owner_id]
            );
            
            return ApiResponse.success(res, 'Températures', temps);
        } catch (error) {
            next(error);
        }
    },
    
    // Envoyer un message
    sendMessage: async (req, res, next) => {
        try {
            const { sharingId } = req.params;
            const { message } = req.body;
            
            if (!message) {
                return ApiResponse.badRequest(res, 'Message requis');
            }
            
            // Vérifier l'accès
            const [sharing] = await pool.execute(
                `SELECT * FROM sharing 
                 WHERE id = ? AND status = 'ACCEPTED'
                 AND (owner_id = ? OR shared_with_user_id = ?)`,
                [sharingId, req.userId, req.userId]
            );
            
            if (sharing.length === 0) {
                return ApiResponse.forbidden(res, 'Accès non autorisé');
            }
            
            const msg = await SharingMessageModel.send(sharingId, req.userId, message);
            return ApiResponse.created(res, 'Message envoyé', msg);
        } catch (error) {
            next(error);
        }
    },
    
    // Voir les messages
    getMessages: async (req, res, next) => {
        try {
            const { sharingId } = req.params;
            
            const [sharing] = await pool.execute(
                `SELECT * FROM sharing 
                 WHERE id = ? AND status = 'ACCEPTED'
                 AND (owner_id = ? OR shared_with_user_id = ?)`,
                [sharingId, req.userId, req.userId]
            );
            
            if (sharing.length === 0) {
                return ApiResponse.forbidden(res, 'Accès non autorisé');
            }
            
            const messages = await SharingMessageModel.findBySharing(sharingId);
            return ApiResponse.success(res, 'Messages', messages);
        } catch (error) {
            next(error);
        }
    }
};

module.exports = sharingDataController;
