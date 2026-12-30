const Student = require('./Student');

function validBody(body) {
  if (!body || Array.isArray(body) || !Object.keys(body).length) return false;
  return Object.entries(body).every(([key, value]) => {
    if (key === 'age') return Number.isSafeInteger(value) && value >= 18;
    return ['name', 'email', 'course', 'enrollmentDate'].includes(key)
      && typeof value === 'string' && value.trim().length > 0;
  });
}

function sendRecord(res, student) {
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
}

exports.create = async (req, res) => {
  if (!validBody(req.body)) return res.status(400).json({ error: 'Invalid student fields. Age must be an integer of at least 18.' });
  const student = await Student.create(req.body);
  res.status(201).location('/students/' + student.id).json(student);
};

exports.list = async (req, res) => {
  const { minAge } = req.query;
  const filter = {};
  if (minAge !== undefined) {
    if (typeof minAge !== 'string' || !/^\d+$/.test(minAge) || !Number.isSafeInteger(Number(minAge))) {
      return res.status(400).json({ error: 'minAge must be a non-negative integer' });
    }
    filter.age = { $gte: Number(minAge) };
  }
  res.json(await Student.find(filter).sort({ _id: 1 }));
};

exports.get = async (req, res) => sendRecord(res, await Student.findById(req.params.id));

exports.update = async (req, res) => {
  if (!validBody(req.body)) return res.status(400).json({ error: 'Invalid update. Check field names and age (18 or older).' });
  const student = await Student.findByIdAndUpdate(req.params.id, { $set: req.body },
    { new: true, runValidators: true });
  sendRecord(res, student);
};

exports.remove = async (req, res) => sendRecord(res, await Student.findByIdAndDelete(req.params.id));
