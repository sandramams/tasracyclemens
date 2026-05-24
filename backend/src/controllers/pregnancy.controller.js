const { PregnancyTestModel, PregnancyLogModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getTests: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Tests', await PregnancyTestModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    addTest: async (req, res, next) => {
        try {
            const { test_date, result, notes } = req.body;
            const test = await PregnancyTestModel.create(req.userId, test_date, result, notes);
            return ApiResponse.created(res, 'Test enregistré', test);
        } catch (e) { next(e); }
    },
    getCurrentPregnancy: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Grossesse', await PregnancyLogModel.findCurrent(req.userId)); }
        catch (e) { next(e); }
    },
    startPregnancy: async (req, res, next) => {
        try {
            const { start_date, due_date } = req.body;
            const pregnancy = await PregnancyLogModel.create(req.userId, start_date, due_date);
            return ApiResponse.created(res, 'Grossesse enregistrée', pregnancy);
        } catch (e) { next(e); }
    }
};