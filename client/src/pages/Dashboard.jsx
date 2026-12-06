import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useInterview } from '../context/InterviewContext'
import { useAuth } from '../context/AuthContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Plus, Briefcase, TrendingUp, Clock, ArrowRight, Play, BarChart2, Settings } from 'lucide-react'
import { formatDate, getInterviewTypeLabel, getDifficultyLabel, getDifficultyColor } from '../utils/helpers'

export function Dashboard() {
  const { user } = useAuth()
  const { interviews, loading, createInterview, fetchInterviews } = useInterview()
  const navigate = useNavigate()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [interviewType, setInterviewType] = useState('technical')
  const [difficulty, setDifficulty] = useState('medium')
  const [role, setRole] = useState('')
  const [creating, setCreating] = useState(false)

  const interviewTypes = [
    { value: 'technical', label: 'Technical', description: 'Data structures, algorithms, system design' },
    { value: 'hr', label: 'HR / Behavioral', description: 'Situational, behavioral, culture fit questions' },
    { value: 'behavioral', label: 'Behavioral', description: 'STAR method, leadership, teamwork scenarios' },
    { value: 'coding', label: 'Live Coding', description: 'Real-time coding challenges' },
    { value: 'system_design', label: 'System Design', description: 'Architecture, scalability, trade-offs' },
  ]

  const difficulties = [
    { value: 'easy', label: 'Easy', description: 'Entry level, internship questions' },
    { value: 'medium', label: 'Medium', description: 'Mid-level, standard interview questions' },
    { value: 'hard', label: 'Hard', description: 'Senior level, complex problem solving' },
  ]

  const handleCreateInterview = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      const newInterview = await createInterview(interviewType, difficulty, role)
      setShowCreateModal(false)
      setRole('')
      navigate(`/interview/${newInterview.id}`)
    } catch (err) {
      console.error('Failed to create interview:', err)
    } finally {
      setCreating(false)
    }
  }

  const stats = [
    { label: 'Total Interviews', value: interviews.length, icon: Briefcase, color: 'text-primary-600' },
    { label: 'Completed', value: interviews.filter(i => i.status === 'completed').length, icon: TrendingUp, color: 'text-green-600' },
    { label: 'In Progress', value: interviews.filter(i => i.status === 'in_progress').length, icon: Clock, color: 'text-yellow-600' },
    { label: 'Avg Score', value: interviews.length > 0
      ? Math.round(interviews.reduce((sum, i) => sum + (i.score || 0), 0) / interviews.length)
      : 0, icon: BarChart2, color: 'text-blue-600' },
  ]

  return (
    <div className="space-y-8 animate-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="mt-1 text-dark-600 dark:text-dark-400">
            Practice and improve your interview skills with AI-powered feedback
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="whitespace-nowrap">
          <Plus className="mr-2 h-4 w-4" />
          New Interview
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-dark-500 dark:text-dark-400">{stat.label}</p>
                  <p className="mt-1 text-3xl font-bold text-dark-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-opacity-10 ${stat.color} bg-current`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="card">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Interviews</CardTitle>
            <CardDescription>Your latest interview sessions</CardDescription>
          </div>
          <Link to="/interviews" className="text-sm text-primary-600 hover:text-primary-500 font-medium">
            View all <ArrowRight className="inline h-4 w-4 ml-1" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
              <p className="mt-4 text-dark-500 dark:text-dark-400">Loading interviews...</p>
            </div>
          ) : interviews.length === 0 ? (
            <div className="p-12 text-center">
              <Briefcase className="mx-auto h-12 w-12 text-dark-300 dark:text-dark-600" />
              <h3 className="mt-4 text-lg font-medium text-dark-900 dark:text-white">No interviews yet</h3>
              <p className="mt-2 text-dark-500 dark:text-dark-400">Create your first interview to get started</p>
              <Button onClick={() => setShowCreateModal(true)} className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Create Interview
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-dark-200 dark:divide-dark-700">
              {interviews.slice(0, 5).map((interview) => (
                <Link
                  key={interview.id}
                  to={`/interview/${interview.id}`}
                  className="flex items-center justify-between p-4 hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30">
                      <Briefcase className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="font-medium text-dark-900 dark:text-white">
                        {getInterviewTypeLabel(interview.type)}
                      </p>
                      <p className="text-sm text-dark-500 dark:text-dark-400">
                        {formatDate(interview.createdAt)} • {interview.role || 'General'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant="default" className={getDifficultyColor(interview.difficulty)}>
                      {getDifficultyLabel(interview.difficulty)}
                    </Badge>
                    <Badge
                      variant={
                        interview.status === 'completed' ? 'success' :
                        interview.status === 'in_progress' ? 'warning' :
                        'default'
                      }
                    >
                      {interview.status?.replace('_', ' ') || 'Pending'}
                    </Badge>
                    {interview.score !== undefined && (
                      <span className="font-semibold text-dark-900 dark:text-white">
                        {interview.score}/100
                      </span>
                    )}
                    <Play className="h-5 w-5 text-dark-400" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowCreateModal(false)}>
          <Card className="w-full max-w-md animate-in" onClick={(e) => e.stopPropagation()}>
            <CardHeader>
              <CardTitle>Create New Interview</CardTitle>
              <CardDescription>Configure your interview session</CardDescription>
            </CardHeader>
            <form onSubmit={handleCreateInterview} className="space-y-6">
              <div>
                <label className="label">Interview Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {interviewTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setInterviewType(type.value)}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        interviewType === type.value
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-dark-200 hover:border-dark-300 dark:border-dark-600 dark:hover:border-dark-500'
                      }`}
                    >
                      <p className="font-medium text-dark-900 dark:text-white">{type.label}</p>
                      <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">{type.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Difficulty</label>
                <div className="flex gap-3">
                  {difficulties.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setDifficulty(d.value)}
                      className={`flex-1 p-4 rounded-lg border-2 text-center transition-all ${
                        difficulty === d.value
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-dark-200 hover:border-dark-300 dark:border-dark-600 dark:hover:border-dark-500'
                      }`}
                    >
                      <p className="font-medium text-dark-900 dark:text-white">{d.label}</p>
                      <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">{d.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="role" className="label">Target Role (Optional)</label>
                <input
                  id="role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., Frontend Developer, Data Scientist"
                  className="input"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" loading={creating} className="flex-1">
                  <Play className="mr-2 h-4 w-4" />
                  Start Interview
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}