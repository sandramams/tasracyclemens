const { PeriodProductModel, LogPeriodProductModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Produits', await PeriodProductModel.findAll()); }
        catch (e) { next(e); }
    },
    getByType: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Produits', await PeriodProductModel.findByType(req.params.type)); }
        catch (e) { next(e); }
    },
    logProduct: async (req, res, next) => {
        try {
            const { daily_log_id, product_id, quantity } = req.body;
            await LogPeriodProductModel.add(daily_log_id, product_id, quantity);
            return ApiResponse.success(res, 'Produit enregistré');
        } catch (e) { next(e); }
    }
};