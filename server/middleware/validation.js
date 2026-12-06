import { body, param, query, validationResult } from 'express-validator'

export const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

export const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  validate,
]

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
]

export const interviewValidation = [
  body('type').isIn(['technical', 'hr', 'behavioral', 'coding', 'system_design']).withMessage('Invalid interview type'),
  body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
  body('role').optional().isString().trim().isLength({ max: 100 }).withMessage('Role must be less than 100 characters'),
  validate,
]

export const answerValidation = [
  body('answer').isString().trim().isLength({ min: 1 }).withMessage('Answer is required'),
  validate,
]

export const mongoIdValidation = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  validate,
]