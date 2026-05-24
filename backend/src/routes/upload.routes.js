const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.post('/', upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            return ApiResponse.badRequest(res, 'Aucun fichier envoyé');
        }
        
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const folder = req.file.mimetype.startsWith('video/') ? 'videos' : 'images';
        const relativePath = `/uploads/${folder}/${req.file.filename}`;
        const fullUrl = baseUrl + relativePath;
        
        console.log('📁 Fichier uploadé:', fullUrl);
        
        return ApiResponse.created(res, 'Fichier uploadé avec succès', {
            url: fullUrl,
            relativeUrl: relativePath,
            type: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
            size: req.file.size
        });
    } catch (error) {
        console.error('❌ Erreur upload:', error);
        next(error);
    }
});

module.exports = router;
