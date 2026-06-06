const Submission = require('../models/Submission');
const Task = require('../models/Task');

// @desc  Submit a task with a file upload
// @route POST /api/submissions/:taskId
// @access Talent
const submitTask = async (req, res) => {
  const { taskId } = req.params;
  const { notes } = req.body;

  try {
    const fileUrl = req.file
      ? `http://localhost:5000/uploads/${req.file.filename}`
      : req.body.fileUrl || null;

    let submission = await Submission.findOne({ taskId, talentId: req.user._id });

    if (submission) {
      // Archive the current version before overwriting
      submission.submissionHistory.push({
        fileUrl:     submission.fileUrl,
        notes:       submission.notes,
        submittedAt: submission.updatedAt || submission.createdAt,
      });
      submission.fileUrl = fileUrl;
      submission.notes   = notes;
      // Reset review status so the new version is re-evaluated
      submission.reviewStatus = 'Pending';
      await submission.save();
    } else {
      submission = await Submission.create({
        taskId,
        talentId: req.user._id,
        fileUrl,
        notes,
      });
    }

    // Update task status to Submitted
    await Task.findByIdAndUpdate(taskId, { status: 'Submitted' });

    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get submission for a specific task (admin use)
// @route GET /api/submissions/:taskId
// @access Protect only — no admin guard
const getSubmission = async (req, res) => {
  try {
    const submission = await Submission.findOne({ taskId: req.params.taskId })
      .populate('talentId', 'name email');

    if (!submission) {
      return res.status(404).json({ message: 'No submission found for this task' });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get ALL submissions (for Admin review queue) — paginated
// @route GET /api/submissions/admin/all?page=1&limit=10
// @access Admin
const getAllSubmissions = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    const [submissions, total] = await Promise.all([
      Submission.find({})
        .populate('taskId', 'title dueDate status')
        .populate('talentId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Submission.countDocuments({}),
    ]);

    res.json({
      data:  submissions,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Approve or Reject a submission
// @route PUT /api/submissions/:id/review
// @access Admin
const reviewSubmission = async (req, res) => {
  const { reviewStatus } = req.body;

  const allowed = ['Approved', 'Rejected'];
  if (!allowed.includes(reviewStatus)) {
    return res.status(400).json({ message: `reviewStatus must be one of: ${allowed.join(', ')}` });
  }

  try {
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { reviewStatus },
      { new: true }
    )
      .populate('taskId', 'title status')
      .populate('talentId', 'name email');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Sync task status with review outcome
    if (submission.taskId?._id) {
      await Task.findByIdAndUpdate(submission.taskId._id, { status: reviewStatus });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitTask, getSubmission, getAllSubmissions, reviewSubmission };
