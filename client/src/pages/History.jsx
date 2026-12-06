import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useInterview } from '../context/InterviewContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Search, Filter, Calendar, Clock, BarChart2, Award, TrendingUp, Download } from 'lucide-react'
import { formatDate, formatDuration, getInterviewTypeLabel, getDifficultyLabel, getDifficultyColor, getScoreColor } from '../utils/helpers'

export function History() {
  const { interviews, loading } = useInterview()
  const [search, setSearch] = useState('')
  const [dateRange, setDateRange] = useState('all')
  const [sortBy, setSortBy] = useState('date')

  const completedInterviews = interviews.filter(i => i.status === 'completed')

  const filteredInterviews = completedInterviews.filter(interview => {
    const matchesSearch = interview.role?.toLowerCase().includes(search.toLowerCase()) ||
      getInterviewTypeLabel(interview.type).toLowerCase().includes(search.toLowerCase())
    return matchesSearch
  }).sort((a, b) => {
    if (sortBy === 'date') return new Date(b.completedAt) - new Date(a.completedAt)
    if (sortBy === 'score') return (b.score || 0) - (a.score || 0)
    if (sortBy === 'duration') return (b.duration || 0) - (a.duration || 0)
    return 0
  })

  const stats = {
    total: completedInterviews.length,
    avgScore: completedInterviews.length > 0
      ? Math.round(completedInterviews.reduce((sum, i) => sum + (i.score || 0), 0) / completedInterviews.length)
      : 0,
    totalTime: completedInterviews.reduce((sum, i) => sum + (i.durationSeconds || 0), 0),
    bestScore: Math.max(...completedInterviews.map(i => i.score || 0), 0),
  }

  return (
    <div className="space-y-6 animate-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark-900 dark:text-white">Interview History</h1>
          <p className="mt-1 text-dark-600 dark:text-dark-400">Review your completed interview sessions</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Total Completed</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{stats.total}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary-100 dark:bg-primary-900/30">
                <Award className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Average Score</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{stats.avgScore}/100</p>
              </div>
              <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30">
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Best Score</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{stats.bestScore}/100</p>
              </div>
              <div className="p-3 rounded-xl bg-yellow-100 dark:bg-yellow-900/30">
                <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Total Time</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{formatDuration(stats.totalTime)}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
                <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-dark-400" />
              <input
                type="text"
                placeholder="Search history..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="input w-auto"
              >
                <option value="all">All Time</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="quarter">Last 90 Days</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input w-auto"
              >
                <option value="date">Sort by Date</option>
                <option value="score">Sort by Score</option>
                <option value="duration">Sort by Duration</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-lg bg-dark-200 dark:bg-dark-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-dark-200 dark:bg-dark-700 rounded w-3/4" />
                    <div className="h-4 bg-dark-200 dark:bg-dark-700 rounded w-1/2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredInterviews.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-dark-100 dark:bg-dark-800 flex items-center justify-center mb-4">
              <Calendar className="h-8 w-8 text-dark-400" />
            </div>
            <h3 className="text-lg font-medium text-dark-900 dark:text-white">No completed interviews</h3>
            <p className="mt-2 text-dark-500 dark:text-dark-400">
              {search ? 'No interviews match your search' : 'Complete an interview to see it here'}
            </p>
            {!search && (
              <Link to="/interviews">
                <Button className="mt-4">
                  <BarChart2 className="mr-2 h-4 w-4" />
                  Start Interview
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredInterviews.map((interview) => (
            <Card key={interview.id} className="card-hover">
              <CardContent className="p-6">
                <Link to={`/interview/${interview.id}/report`} className="block">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/30">
                        <BarChart2 className="h-7 w-7 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-dark-900 dark:text-white">
                          {getInterviewTypeLabel(interview.type)}
                        </h3>
                        <p className="text-sm text-dark-500 dark:text-dark-400">
                          {interview.role || 'General'} • {formatDate(interview.completedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <Badge className={getDifficultyColor(interview.difficulty)}>
                        {getDifficultyLabel(interview.difficulty)}
                      </Badge>
                      <span className={getScoreColor(interview.score)} font-semibold>
                        {interview.score}/100
                      </span>
                      <span className="text-dark-500 dark:text-dark-400">
                        {formatDuration(interview.durationSeconds || 0)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-4 pt-4 border-t border-dark-200 dark:border-dark-700">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-dark-900 dark:text-white">{interview.technicalScore || 0}</p>
                      <p className="text-xs text-dark-500 dark:text-dark-400">Technical</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-dark-900 dark:text-white">{interview.communicationScore || 0}</p>
                      <p className="text-xs text-dark-500 dark:text-dark-400">Communication</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-dark-900 dark:text-white">{interview.behavioralScore || 0}</p>
                      <p className="text-xs text-dark-500 dark:text-dark-400">Behavioral</p>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}