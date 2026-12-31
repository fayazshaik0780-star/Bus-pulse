const fleet = require('../services/fleet.service');
const { parse, objectId } = require('../validators/fleet.validator');
const { success, failure } = require('../utils/apiResponse');

function invalid(res, error) { return failure(res, 422, error.issues.map((issue) => issue.message).join('; '), 'VALIDATION_ERROR'); }

function createFleetController(collection) {
  return {
    list: async (req, res, next) => { try { return success(res, await fleet.list(collection)); } catch (error) { return next(error); } },
    detail: async (req, res, next) => { try { const parsed = objectId.safeParse(req.params.id); if (!parsed.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); return success(res, await fleet.get(collection, parsed.data)); } catch (error) { return next(error); } },
    create: async (req, res, next) => {
      try { const parsed = parse(collection, req.body); if (!parsed.success) return invalid(res, parsed.error); return success(res, await fleet.create(collection, parsed.data), 'Record created successfully', 201); }
      catch (error) { return next(error); }
    },
    update: async (req, res, next) => {
      try { const idCheck = objectId.safeParse(req.params.id); if (!idCheck.success) return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID'); const parsed = parse(collection, req.body, true); if (!parsed.success) return invalid(res, parsed.error); if (!Object.keys(parsed.data).length) return failure(res, 422, 'Provide at least one field to update.', 'VALIDATION_ERROR'); return success(res, await fleet.update(collection, idCheck.data, parsed.data), 'Record updated successfully'); }
      catch (error) { return next(error); }
    }
  };
}

module.exports = { createFleetController };
