const { PartnerModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const transporter = require('../config/mail');
const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const partnerController = {
    
    // Envoyer une invitation
    invite: async (req, res, next) => {
        try {
            const { email, access_type, permissions } = req.body;
            
            if (!email) {
                return ApiResponse.badRequest(res, 'Email requis');
            }
            
            const invitation = await PartnerModel.createInvitation(
                req.userId, email, access_type, permissions
            );
            
            // Récupérer le nom de l'expéditeur
            const [owner] = await pool.execute(
                'SELECT name, email FROM users WHERE id = ?', [req.userId]
            );
            const ownerName = owner[0]?.name || 'Une utilisatrice';
            
            // 🔥 VÉRIFIER SI LE DESTINATAIRE A UN COMPTE
            const [destUser] = await pool.execute(
                'SELECT id, notification_enabled FROM users WHERE email = ? AND deleted_at IS NULL',
                [email]
            );
            
            // 🔥 SI LE DESTINATAIRE EXISTE, CRÉER UNE NOTIFICATION
            if (destUser.length > 0 && destUser[0].notification_enabled !== false) {
                await pool.execute(
                    `INSERT INTO notification_logs (id, user_id, type, title, message, sent_at)
                     VALUES (?, ?, ?, ?, ?, NOW())`,
                    [
                        uuidv4(),
                        destUser[0].id,
                        'SHARING_INVITATION',
                        '📨 Nouvelle invitation de partage',
                        `${ownerName} vous invite à suivre son cycle menstruel`
                    ]
                );
                console.log('🔔 Notification créée pour', email);
            }
            
            // 🔥 ENVOYER L'EMAIL
            const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/sharing/accept?token=${invitation.invite_token}`;
            
            try {
                await transporter.sendMail({
                    from: `"TasraCycleMens" <${process.env.MAIL_FROM}>`,
                    to: email,
                    subject: `🌸 ${ownerName} vous invite à suivre son cycle`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                            <div style="background: linear-gradient(135deg, #D4A5C8, #B0889E); padding: 30px; text-align: center;">
                                <span style="font-size: 3rem;">🌸</span>
                                <h1 style="color: white; margin: 10px 0 0; font-size: 1.5rem;">Invitation TasraCycleMens</h1>
                            </div>
                            <div style="padding: 30px;">
                                <p style="color: #4A3F47; font-size: 1.1rem;">Bonjour,</p>
                                <p style="color: #4A3F47;"><strong>${ownerName}</strong> vous invite à suivre son cycle menstruel.</p>
                                <div style="text-align: center; margin: 25px 0;">
                                    <a href="${inviteLink}" style="background: #D4A5C8; color: white; padding: 14px 30px; border-radius: 25px; text-decoration: none; font-weight: 600; font-size: 1rem; display: inline-block;">
                                        📲 Accepter l'invitation
                                    </a>
                                </div>
                            </div>
                        </div>
                    `
                });
                console.log('📧 Email envoyé à', email);
            } catch (emailErr) {
                console.error('⚠️ Email non envoyé:', emailErr.message);
            }
            
            return ApiResponse.created(res, 'Invitation envoyée !', invitation);
        } catch (error) {
            console.error('❌ Erreur invitation:', error);
            next(error);
        }
    },
    
    // Mes invitations envoyées
    getMySharings: async (req, res, next) => {
        try {
            const sharings = await PartnerModel.findByOwner(req.userId);
            return ApiResponse.success(res, 'Partages envoyés', sharings);
        } catch (error) {
            next(error);
        }
    },
    
    // 🔥 INVITATIONS REÇUES (celles qui m'ont été envoyées)
    getPendingInvitations: async (req, res, next) => {
        try {
            const user = await pool.execute(
                'SELECT email FROM users WHERE id = ?', [req.userId]
            );
            const userEmail = user[0]?.[0]?.email;
            
            if (!userEmail) {
                return ApiResponse.success(res, 'Invitations reçues', []);
            }
            
            // Chercher les invitations où l'email correspond
            const [invitations] = await pool.execute(
                `SELECT s.*, u.name as owner_name, u.email as owner_email 
                 FROM sharing s 
                 JOIN users u ON s.owner_id = u.id 
                 WHERE s.shared_with_email = ? AND s.status = 'PENDING'
                 ORDER BY s.created_at DESC`,
                [userEmail]
            );
            
            return ApiResponse.success(res, 'Invitations reçues', invitations);
        } catch (error) {
            next(error);
        }
    },
    
    // Invitations déjà acceptées (partagées avec moi)
    getSharedWithMe: async (req, res, next) => {
        try {
            const sharings = await PartnerModel.findBySharedWith(req.userId);
            return ApiResponse.success(res, 'Partages actifs', sharings);
        } catch (error) {
            next(error);
        }
    },
    
    // Accepter une invitation
    accept: async (req, res, next) => {
        try {
            await PartnerModel.accept(req.params.token, req.userId);
            
            // 🔥 NOTIFIER L'EXPÉDITEUR QUE L'INVITATION A ÉTÉ ACCEPTÉE
            const [sharing] = await pool.execute(
                'SELECT owner_id, shared_with_email FROM sharing WHERE invite_token = ?',
                [req.params.token]
            );
            
            if (sharing.length > 0) {
                const [accepter] = await pool.execute(
                    'SELECT name FROM users WHERE id = ?', [req.userId]
                );
                const accepterName = accepter[0]?.name || 'Quelqu\'un';
                
                await pool.execute(
                    `INSERT INTO notification_logs (id, user_id, type, title, message, sent_at)
                     VALUES (?, ?, ?, ?, ?, NOW())`,
                    [
                        uuidv4(),
                        sharing[0].owner_id,
                        'SHARING_ACCEPTED',
                        '✅ Invitation acceptée',
                        `${accepterName} a accepté votre invitation de partage`
                    ]
                );
            }
            
            return ApiResponse.success(res, 'Invitation acceptée ! 🎉');
        } catch (error) {
            next(error);
        }
    },
    
    // Révoquer
    revoke: async (req, res, next) => {
        try {
            await PartnerModel.revoke(req.params.id, req.userId);
            return ApiResponse.success(res, 'Accès révoqué');
        } catch (error) {
            next(error);
        }
    }
};

module.exports = partnerController;
