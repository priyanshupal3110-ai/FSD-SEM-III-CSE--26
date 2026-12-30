const router = require('express').Router();
const { isObjectIdOrHexString } = require('mongoose');
const controller = require('./studentController');

router.param('id', (req, res, next, id) => {
  if (!isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid MongoDB ObjectId' });
  next();
});

router.route('/').post(controller.create).get(controller.list);
router.route('/:id').get(controller.get).put(controller.update).delete(controller.remove);

module.exports = router;
