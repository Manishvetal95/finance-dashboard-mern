const Record = require('../models/Record');

// @desc    Get all records with filtering and pagination
// @route   GET /api/v1/records
// @access  Private (Analyst, Admin)
exports.getRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10, sort = '-date' } = req.query;

    // Build filter pipeline
    const query = { isDeleted: false };
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const total = await Record.countDocuments(query);

    const records = await Record.find(query)
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(startIndex)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: records.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single record
// @route   GET /api/v1/records/:id
// @access  Private (Analyst, Admin)
exports.getRecord = async (req, res) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, isDeleted: false }).populate('createdBy', 'name email');
    
    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    res.status(200).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new record
// @route   POST /api/v1/records
// @access  Private (Admin)
exports.createRecord = async (req, res) => {
  try {
    // Inject user ID
    req.body.createdBy = req.user.id;

    const record = await Record.create(req.body);

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update record
// @route   PUT /api/v1/records/:id
// @access  Private (Admin)
exports.updateRecord = async (req, res) => {
  try {
    let record = await Record.findOne({ _id: req.params.id, isDeleted: false });

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    record = await Record.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Soft delete record
// @route   DELETE /api/v1/records/:id
// @access  Private (Admin)
exports.deleteRecord = async (req, res) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, isDeleted: false });

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    record.isDeleted = true;
    await record.save();

    res.status(200).json({ success: true, message: 'Record soft deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
