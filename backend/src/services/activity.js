const { Activity } = require('../models');
const logger = require('../utils/logger');

const logActivity = (admin, action, entity, doc) => {
  Activity.create({
    actor: admin?._id,
    actorName: admin?.name,
    action,
    entity,
    entityId: doc?._id ? String(doc._id) : undefined,
    label: doc?.title || doc?.name || doc?.heading || doc?.slug || doc?.from || undefined,
  }).catch((err) => logger.warn({ err }, 'Activity log failed'));
};

module.exports = logActivity;
