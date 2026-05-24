// Standardise TOUTES les réponses API
class ApiResponse {
    static success(res, msg='Succès', data=null, code=200, meta=null) {
        const r = { success: true, message: msg, data };
        if (meta) r.meta = meta;
        return res.status(code).json(r);
    }
    static created(res, msg='Créé', data=null) { return this.success(res,msg,data,201); }
    static error(res, msg='Erreur', code=500, errors=null) {
        const r = { success: false, message: msg };
        if (errors) r.errors = errors;
        return res.status(code).json(r);
    }
    static badRequest(res, msg='Requête invalide') { return this.error(res,msg,400); }
    static unauthorized(res, msg='Non authentifié') { return this.error(res,msg,401); }
    static forbidden(res, msg='Accès interdit') { return this.error(res,msg,403); }
    static notFound(res, msg='Non trouvé') { return this.error(res,msg,404); }
    static conflict(res, msg='Conflit') { return this.error(res,msg,409); }
    static serverError(res, msg='Erreur serveur') { return this.error(res,msg,500); }
}
module.exports = ApiResponse;