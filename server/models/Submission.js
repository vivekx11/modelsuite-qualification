const mongoose = require('mongoose');

const submissionHistorySchema = new mongoose.Schema(
  {
    fileUrl:     { type: String },
    notes:       { type: String },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
    },
    talentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    fileUrl: {
      type: String,
    },
    notes: {
      type: String,
    },
    reviewStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    // Full history of all submission attempts — newest last
    submissionHistory: {
      type: [submissionHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
