import express from 'express'
import multer from 'multer'
import {
  getInterviews,
  getInterview,
  createInterview,
  startInterview,
  getNextQuestion,
  submitAnswer,
  completeInterview,
  getReport,
  deleteInterview,
  getInterviewTypes,
} from '../controllers/interviewController.js'
import { authenticate } from '../middleware/auth.js'
import { interviewValidation, answerValidation, mongoIdValidation } from '../middleware/validation.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() })

router.use(authenticate)

router.get('/', getInterviews)
router.get('/types', getInterviewTypes)
router.post('/', interviewValidation, createInterview)
router.get('/:id', mongoIdValidation, getInterview)
router.post('/:id/start', mongoIdValidation, startInterview)
router.get('/:id/next-question', mongoIdValidation, getNextQuestion)
router.post('/:id/questions/:questionId/answer', mongoIdValidation, answerValidation, upload.single('audio'), submitAnswer)
router.post('/:id/complete', mongoIdValidation, completeInterview)
router.get('/:id/report', mongoIdValidation, getReport)
router.delete('/:id', mongoIdValidation, deleteInterview)

export default router