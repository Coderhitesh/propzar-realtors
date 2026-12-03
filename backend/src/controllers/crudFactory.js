const ApiError = require('../utils/ApiError');
const { paginate, pageMeta, escapeRegex, isObjectId, qs } = require('../utils/helpers');
const revalidate = require('../services/revalidate');
const logActivity = require('../services/activity');

/**
 * Generic admin CRUD controller.
 * @param {object} cfg
 *  - Model, entity (label for activity), tags (revalidate tags)
 *  - searchFields: fields for ?q= regex search
 *  - filters: { queryKey: (value) => mongoFilter }
 *  - populate, defaultSort, select
 *  - prepare(body, req, existing) => body   (sanitise, slugs…)
 *  - afterDelete(doc)
 */
module.exports = function crudFactory(cfg) {
  const { Model, entity, tags = [], searchFields = [], filters = {}, populate, defaultSort = { createdAt: -1 }, select } = cfg;
  const prepare = cfg.prepare || ((b) => b);

  const list = async (req, res) => {
    const { page, limit, skip } = paginate(req.query, { defaultLimit: 20, maxLimit: 200 });
    const where = {};
    const q = qs(req.query.q);
    if (q && searchFields.length) {
      const rx = new RegExp(escapeRegex(q), 'i');
      where.$or = searchFields.map((f) => ({ [f]: rx }));
    }
    for (const [key, fn] of Object.entries(filters)) {
      const v = qs(req.query[key]);
      if (v) Object.assign(where, fn(v));
    }
    const sortKey = qs(req.query.sort);
    const sort = sortKey ? { [sortKey.replace(/^-/, '')]: sortKey.startsWith('-') ? -1 : 1 } : defaultSort;

    let query = Model.find(where).sort(sort).skip(skip).limit(limit);
    if (select) query = query.select(select);
    if (populate) query = query.populate(populate);
    const [items, total] = await Promise.all([query.lean({ virtuals: true }), Model.countDocuments(where)]);
    res.json({ success: true, data: items, meta: pageMeta(total, page, limit) });
  };

  const get = async (req, res) => {
    if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
    let query = Model.findById(req.params.id);
    if (populate) query = query.populate(populate);
    const doc = await query.lean({ virtuals: true });
    if (!doc) throw ApiError.notFound(`${entity} not found`);
    res.json({ success: true, data: doc });
  };

  const create = async (req, res) => {
    const body = await prepare({ ...req.body }, req, null);
    const doc = await Model.create(body);
    logActivity(req.admin, 'created', entity, doc);
    revalidate(tags);
    res.status(201).json({ success: true, data: doc, message: `${entity} created` });
  };

  const update = async (req, res) => {
    if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
    const existing = await Model.findById(req.params.id);
    if (!existing) throw ApiError.notFound(`${entity} not found`);
    const body = await prepare({ ...req.body }, req, existing);
    existing.set(body);
    await existing.save();
    logActivity(req.admin, 'updated', entity, existing);
    revalidate(tags);
    res.json({ success: true, data: existing, message: `${entity} updated` });
  };

  /** PATCH a whitelisted boolean/number field, e.g. published / featured */
  const toggle = (fields) => async (req, res) => {
    if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
    const patch = {};
    for (const f of fields) if (typeof req.body[f] === 'boolean') patch[f] = req.body[f];
    if (!Object.keys(patch).length) throw ApiError.badRequest('Nothing to update');
    const doc = await Model.findByIdAndUpdate(req.params.id, patch, { new: true });
    if (!doc) throw ApiError.notFound(`${entity} not found`);
    logActivity(req.admin, 'updated', entity, doc);
    revalidate(tags);
    res.json({ success: true, data: doc });
  };

  const remove = async (req, res) => {
    if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
    if (cfg.beforeDelete) await cfg.beforeDelete(req.params.id);
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) throw ApiError.notFound(`${entity} not found`);
    if (cfg.afterDelete) await cfg.afterDelete(doc);
    logActivity(req.admin, 'deleted', entity, doc);
    revalidate(tags);
    res.json({ success: true, message: `${entity} deleted` });
  };

  return { list, get, create, update, remove, toggle };
};
