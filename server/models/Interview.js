import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: { type: String, enum: ['technical', 'behavioral', 'coding', 'system_design'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  expectedAnswer: { type: String },
  context: { type: String },
  order: { type: Number, required: true },
  timeLimit: { type: Number, default: 300 },
}, { _id: true })

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  questionText: { type: String, required: true },
  userAnswer: { type: String, required: true },
  audioUrl: { type: String },
  evaluation: {
    technicalScore: { type: Number, default: 0 },
    communicationScore: { type: Number, default: 0 },
    behavioralScore: { type: Number, default: 0 },
    overallScore: { type: Number, default: 0 },
    feedback: { type: String },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    recommendations: [{ type: String }],
  },
  behavioralData: {
    eyeContact: [{
      timestamp: Number,
      leftEye: Number,
      rightEye: Number,
      average: Number,
    }],
    headPose: [{
      timestamp: Number,
      pitch: Number,
      yaw: Number,
      roll: Number,
    }],
    attention: [{
      timestamp: Number,
      value: Number,
    }],
    confidence: [{
      timestamp: Number,
      value: Number,
    }],
  },
  submittedAt: { type: Date, default: Date.now },
  duration: { type: Number },
}, { _id: true })

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['technical', 'hr', 'behavioral', 'coding', 'system_design'],
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
  },
  role: {
    type: String,
    default: 'General',
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'abandoned'],
    default: 'pending',
  },
  questions: [questionSchema],
  answers: [answerSchema],
  currentQuestionIndex: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  technicalScore: { type: Number, default: 0 },
  communicationScore: { type: Number, default: 0 },
  behavioralScore: { type: Number, default: 0 },
  problemSolving: { type: Number, default: 0 },
  clarity: { type: Number, default: 0 },
  eyeContactScore: { type: Number, default: 0 },
  postureScore: { type: Number, default: 0 },
  engagementScore: { type: Number, default: 0 },
  bodyLanguage: { type: Number, default: 0 },
  adaptability: { type: Number, default: 0 },
  durationSeconds: { type: Number, default: 0 },
  startedAt: { type: Date },
  completedAt: { type: Date },
  report: {
    overallFeedback: { type: String },
    questionFeedback: [{
      questionId: mongoose.Schema.Types.ObjectId,
      feedback: String,
      strengths: [String],
      improvements: [String],
      recommendations: [String],
    }],
    behavioralInsights: [String],
    avgEyeContact: { type: Number },
    avgAttention: { type: Number },
    avgConfidence: { type: Number },
    headStability: { type: Number },
    attentionTimeline: [{
      timestamp: Number,
      value: Number,
    }],
    confidenceTimeline: [{
      timestamp: Number,
      value: Number,
    }],
  },
}, {
  timestamps: true,
})

interviewSchema.index({ userId: 1, createdAt: -1 })
interviewSchema.index({ status: 1 })

export default mongoose.model('Interview', interviewSchema)