import Interview from '../models/Interview.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { generateQuestions, evaluateAnswer } from '../services/aiService.js'

export const getInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ userId: req.user.id })
    .select('-questions -answers -report')
    .sort({ createdAt: -1 })
    .limit(50)
  res.json(interviews)
})

export const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }
  res.json(interview)
})

export const createInterview = asyncHandler(async (req, res) => {
  const { type, difficulty, role } = req.body

  const questions = await generateQuestions(type, difficulty, role)

  const interview = await Interview.create({
    userId: req.user.id,
    type,
    difficulty,
    role: role || 'General',
    questions: questions.map((q, i) => ({ ...q, order: i + 1 })),
    status: 'pending',
  })

  res.status(201).json(interview)
})

export const startInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }

  if (interview.status !== 'pending') {
    throw new AppError('Interview already started', 400)
  }

  interview.status = 'in_progress'
  interview.startedAt = new Date()
  interview.currentQuestionIndex = 0
  await interview.save()

  res.json(interview)
})

export const getNextQuestion = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }

  if (interview.status !== 'in_progress') {
    throw new AppError('Interview not in progress', 400)
  }

  if (interview.currentQuestionIndex >= interview.questions.length) {
    throw new AppError('No more questions', 400)
  }

  const question = interview.questions[interview.currentQuestionIndex]
  res.json(question)
})

export const submitAnswer = asyncHandler(async (req, res) => {
  const { answer } = req.body
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }

  if (interview.status !== 'in_progress') {
    throw new AppError('Interview not in progress', 400)
  }

  const question = interview.questions[interview.currentQuestionIndex]
  if (!question) {
    throw new AppError('No current question', 400)
  }

  const evaluation = await evaluateAnswer(
    question.text,
    question.expectedAnswer,
    answer,
    interview.difficulty
  )

  const answerDoc = {
    questionId: question._id,
    questionText: question.text,
    userAnswer: answer,
    evaluation,
    behavioralData: req.body.behavioralData || {},
    submittedAt: new Date(),
    duration: req.body.duration || 0,
  }

  interview.answers.push(answerDoc)
  interview.currentQuestionIndex++

  if (interview.currentQuestionIndex >= interview.questions.length) {
    interview.status = 'completed'
    interview.completedAt = new Date()
    interview.durationSeconds = Math.floor((interview.completedAt - interview.startedAt) / 1000)

    const scores = interview.answers.map(a => a.evaluation)
    interview.technicalScore = Math.round(scores.reduce((sum, s) => sum + s.technicalScore, 0) / scores.length)
    interview.communicationScore = Math.round(scores.reduce((sum, s) => sum + s.communicationScore, 0) / scores.length)
    interview.behavioralScore = Math.round(scores.reduce((sum, s) => sum + s.behavioralScore, 0) / scores.length)
    interview.score = Math.round(scores.reduce((sum, s) => sum + s.overallScore, 0) / scores.length)

    interview.report = generateReport(interview)
  }

  await interview.save()

  res.json({
    evaluation,
    nextQuestion: interview.currentQuestionIndex < interview.questions.length
      ? interview.questions[interview.currentQuestionIndex]
      : null,
    isComplete: interview.status === 'completed',
  })
})

export const completeInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }

  if (interview.status === 'completed') {
    return res.json(interview)
  }

  interview.status = 'completed'
  interview.completedAt = new Date()
  interview.durationSeconds = Math.floor((interview.completedAt - interview.startedAt) / 1000)

  const scores = interview.answers.map(a => a.evaluation)
  interview.technicalScore = Math.round(scores.reduce((sum, s) => sum + s.technicalScore, 0) / scores.length)
  interview.communicationScore = Math.round(scores.reduce((sum, s) => sum + s.communicationScore, 0) / scores.length)
  interview.behavioralScore = Math.round(scores.reduce((sum, s) => sum + s.behavioralScore, 0) / scores.length)
  interview.score = Math.round(scores.reduce((sum, s) => sum + s.overallScore, 0) / scores.length)

  interview.report = generateReport(interview)
  await interview.save()

  res.json(interview)
})

export const getReport = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }

  if (interview.status !== 'completed') {
    throw new AppError('Interview not completed', 400)
  }

  res.json(interview.report)
})

export const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
  if (!interview) {
    throw new AppError('Interview not found', 404)
  }
  res.json({ message: 'Interview deleted successfully' })
})

export const getInterviewTypes = asyncHandler(async (req, res) => {
  res.json([
    { value: 'technical', label: 'Technical', description: 'Data structures, algorithms, system design' },
    { value: 'hr', label: 'HR / Behavioral', description: 'Situational, behavioral, culture fit questions' },
    { value: 'behavioral', label: 'Behavioral', description: 'STAR method, leadership, teamwork scenarios' },
    { value: 'coding', label: 'Live Coding', description: 'Real-time coding challenges' },
    { value: 'system_design', label: 'System Design', description: 'Architecture, scalability, trade-offs' },
  ])
})

function generateReport(interview) {
  const behavioralData = interview.answers.flatMap(a => a.behavioralData)
  const eyeContactData = behavioralData.eyeContact || []
  const attentionData = behavioralData.attention || []
  const confidenceData = behavioralData.confidence || []
  const headPoseData = behavioralData.headPose || []

  const avgEyeContact = eyeContactData.length
    ? eyeContactData.reduce((sum, d) => sum + d.average, 0) / eyeContactData.length
    : 0

  const avgAttention = attentionData.length
    ? attentionData.reduce((sum, d) => sum + d.value, 0) / attentionData.length
    : 0

  const avgConfidence = confidenceData.length
    ? confidenceData.reduce((sum, d) => sum + d.value, 0) / confidenceData.length
    : 0

  const headStability = headPoseData.length
    ? 1 - (headPoseData.reduce((sum, d) => sum + Math.abs(d.yaw) + Math.abs(d.pitch) + Math.abs(d.roll), 0) / headPoseData.length / 180)
    : 0

  return {
    overallFeedback: `You scored ${interview.score}/100 overall. ${interview.score >= 80 ? 'Excellent performance!' : interview.score >= 60 ? 'Good job, with room for improvement.' : 'Keep practicing to improve your interview skills.'}`,
    questionFeedback: interview.answers.map(a => ({
      questionId: a.questionId,
      feedback: a.evaluation.feedback,
      strengths: a.evaluation.strengths,
      improvements: a.evaluation.improvements,
      recommendations: a.evaluation.recommendations,
    })),
    behavioralInsights: [
      avgEyeContact > 0.7 ? 'Strong eye contact maintained throughout' : 'Work on maintaining eye contact',
      avgAttention > 0.7 ? 'High attention and focus' : 'Try to stay more focused during answers',
      avgConfidence > 0.7 ? 'Confident demeanor' : 'Practice projecting more confidence',
      headStability > 0.7 ? 'Good posture and head stability' : 'Work on reducing excessive head movement',
    ].filter(Boolean),
    avgEyeContact,
    avgAttention,
    avgConfidence,
    headStability,
    attentionTimeline: attentionData.map(d => ({ timestamp: d.timestamp, value: d.value })),
    confidenceTimeline: confidenceData.map(d => ({ timestamp: d.timestamp, value: d.value })),
  }
}