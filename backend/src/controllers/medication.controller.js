const { MedicationModel, LogMedicationModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Médicaments', await MedicationModel.findAll()); }
        catch (e) { next(e); }
    },
    getByType: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Médicaments', await MedicationModel.findByType(req.params.type)); }
        catch (e) { next(e); }
    },
    logMedication: async (req, res, next) => {
        try {
            const { daily_log_id, medication_id, dosage, notes } = req.body;
            await LogMedicationModel.add(daily_log_id, medication_id, dosage, notes);
            return ApiResponse.success(res, 'Médicament enregistré');
        } catch (e) { next(e); }
    },
    getByLog: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Médicaments', await LogMedicationModel.findByLog(req.params.logId)); }
        catch (e) { next(e); }
    }
};