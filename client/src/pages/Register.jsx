import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card'
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react'

export function Register() {
  const { register, error: authError } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)

    try {
      await register(name, email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {(authError || error) && (
        <div className="p-3 rounded-lg bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-sm" role="alert">
          {authError || error}
        </div>
      )}

      <Input
        label="Full Name"
        name="name"
        type="text"
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        placeholder="John Doe"
        icon={<User className="h-5 w-5" />}
        disabled={loading}
      />

      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        placeholder="you@example.com"
        icon={<Mail className="h-5 w-5" />}
        disabled={loading}
      />

      <Input
        label="Password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        placeholder="••••••••"
        icon={<Lock className="h-5 w-5" />}
        hint="Must be at least 8 characters"
        trailingIcon={
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        }
        disabled={loading}
      />

      <Input
        label="Confirm Password"
        name="confirmPassword"
        type={showPassword ? 'text' : 'password'}
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        placeholder="••••••••"
        icon={<Lock className="h-5 w-5" />}
        disabled={loading}
      />

      <div className="flex items-start space-x-2">
        <input
          type="checkbox"
          id="terms"
          required
          className="mt-1 h-4 w-4 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
        />
        <label htmlFor="terms" className="text-sm text-dark-600 dark:text-dark-400">
          I agree to the{' '}
          <Link to="/terms" className="text-primary-600 hover:text-primary-500">Terms of Service</Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-primary-600 hover:text-primary-500">Privacy Policy</Link>
        </label>
      </div>

      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>

      <CardFooter className="flex flex-col space-y-4 p-0 bg-transparent border-0">
        <p className="text-center text-sm text-dark-600 dark:text-dark-400">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 hover:text-primary-500 font-medium">
            Sign in
          </Link>
        </p>
      </CardFooter>
    </form>
  )
}