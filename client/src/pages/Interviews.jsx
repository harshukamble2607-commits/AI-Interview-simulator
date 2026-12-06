import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useInterview } from '../context/InterviewContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Plus, Search, Filter, ChevronDown, Play, BarChart2, Trash2, MoreVertical } from 'lucide-react'
import { formatDate, getInterviewTypeLabel, getDifficultyLabel, getDifficultyColor } from '../utils/helpers'

export function Interviews() {
  const { interviews, loading, fetchInterviews, deleteInterview } = useInterview()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [showFilter, setShowFilter] = useState(false)

  const filteredInterviews = interviews.filter(interview => {
    const matchesSearch = interview.role?.toLowerCase().includes(search.toLowerCase()) ||
      getInterviewTypeLabel(interview.type).toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || interview.status === statusFilter
    const matchesType = typeFilter === 'all' || interview.type === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this interview?')) {
      try {
        await deleteInterview(id)
        fetchInterviews()
      } catch (err) {
        console.error('Failed to delete interview:', err)
      }
    }
  }

  const statuses = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ]

  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'technical', label: 'Technical' },
    { value: 'hr', label: 'HR / Behavioral' },
    { value: 'behavioral', label: 'Behavioral' },
    { value: 'coding', label: 'Coding' },
    { value: 'system_design', label: 'System Design' },
  ]

  return (
    <div className="space-y-6 animate-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark-900 dark:text-white">Interviews</h1>
          <p className="mt-1 text-dark-600 dark:text-dark-400">Manage and track your interview sessions</p>
        </div>
        <Link to="/interview/new" className="whitespace-nowrap">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Interview
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-dark-400" />
              <input
                type="text"
                placeholder="Search interviews..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={() => setShowFilter(!showFilter)}>
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>

          {showFilter && (
            <div className="mt-4 flex flex-wrap gap-4">
              <div>
                <label htmlFor="status-filter" className="label">Status</label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input"
                >
                  {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="type-filter" className="label">Type</label>
                <select
                  id="type-filter"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="input"
                >
                  {types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-dark-200 dark:bg-dark-700 rounded w-3/4 mb-4" />
                <div className="h-4 bg-dark-200 dark:bg-dark-700 rounded w-1/2 mb-2" />
                <div className="h-4 bg-dark-200 dark:bg-dark-700 rounded w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredInterviews.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-dark-100 dark:bg-dark-800 flex items-center justify-center mb-4">
              <Search className="h-8 w-8 text-dark-400" />
            </div>
            <h3 className="text-lg font-medium text-dark-900 dark:text-white">No interviews found</h3>
            <p className="mt-2 text-dark-500 dark:text-dark-400">
              {search || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first interview to get started'}
            </p>
            {!search && statusFilter === 'all' && typeFilter === 'all' && (
              <Link to="/interview/new">
                <Button className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Interview
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredInterviews.map((interview) => (
            <Card key={interview.id} className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30">
                      <Play className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark-900 dark:text-white">
                        {getInterviewTypeLabel(interview.type)}
                      </h3>
                      <p className="text-sm text-dark-500 dark:text-dark-400">
                        {interview.role || 'General'}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        const menu = e.currentTarget.nextElementSibling
                        menu.classList.toggle('hidden')
                      }}
                      className="p-1 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-400"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </button>
                    <div className="absolute right-0 mt-1 w-36 origin-top-right rounded-md bg-white dark:bg-dark-800 py-1 shadow-lg ring-1 ring-black ring-opacity-5 hidden">
                      <Link
                        to={`/interview/${interview.id}`}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-dark-700 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-700"
                      >
                        <Play className="h-4 w-4" />
                        <span>{interview.status === 'completed' ? 'View Report' : 'Continue'}</span>
                      </Link>
                      <button
                        onClick={(e) => handleDelete(interview.id, e)}
                        className="flex w-full items-center space-x-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-dark-100 dark:hover:bg-dark-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 mb-4">
                  <Badge className={getDifficultyColor(interview.difficulty)}>
                    {getDifficultyLabel(interview.difficulty)}
                  </Badge>
                  <Badge
                    variant={
                      interview.status === 'completed' ? 'success' :
                      interview.status === 'in_progress' ? 'warning' : 'default'
                    }
                  >
                    {interview.status?.replace('_', ' ') || 'Pending'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-sm text-dark-500 dark:text-dark-400 mb-4">
                  <span>{formatDate(interview.createdAt)}</span>
                  {interview.score !== undefined && (
                    <span className="font-semibold text-dark-900 dark:text-white">
                      Score: {interview.score}/100
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <Link to={interview.status === 'completed' ? `/interview/${interview.id}/report` : `/interview/${interview.id}`}>
                    <Button className="flex-1" variant={interview.status === 'completed' ? 'outline' : 'primary'}>
                      {interview.status === 'completed' ? (
                        <>
                          <BarChart2 className="mr-2 h-4 w-4" />
                          View Report
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Continue
                        </>
                      )}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}