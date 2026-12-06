import User from '../models/User.js'
import jwt from 'jsonwebtoken'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  })
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  const userExists = await User.findOne({ email })
  if (userExists) {
    throw new AppError('User already exists', 400)
  }

  const user = await User.create({ name, email, password })
  const token = generateToken(user._id)

  res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferences: user.preferences,
    },
    token,
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401)
  }

  user.lastLogin = new Date()
  await user.save()

  const token = generateToken(user._id)

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferences: user.preferences,
    },
    token,
  })
})

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
  res.json({ user })
})

export const logout = asyncHandler(async (req, res) => {
  res.json({ message: 'Logged out successfully' })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, location, website } = req.body
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, bio, location, website },
    { new: true, runValidators: true }
  )
  res.json({ user })
})

export const updatePreferences = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { preferences: { ...req.user.preferences, ...req.body } },
    { new: true, runValidators: true }
  )
  res.json({ user: user.toJSON() })
})

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.user.id).select('+password')

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 401)
  }

  user.password = newPassword
  await user.save()

  res.json({ message: 'Password updated successfully' })
})