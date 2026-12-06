import { useMemo } from 'react'
import { useInterview } from '../context/InterviewContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import {
  TrendingUp, TrendingDown, Target, Brain, Eye, Award,
  BarChart2, LineChart, PieChart, Activity
} from 'lucide-react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2'
import { formatDate, getDifficultyColor, getInterviewTypeLabel } from '../utils/helpers'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
)

export function Analytics() {
  const { interviews } = useInterview()
  const completedInterviews = interviews.filter(i => i.status === 'completed')

  const overviewStats = useMemo(() => {
    if (completedInterviews.length === 0) {
      return { totalSessions: 0, avgScore: 0, improvement: 0, consistency: 0 }
    }
    const scores = completedInterviews.map(i => i.score || 0)
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    const firstHalf = scores.slice(0, Math.ceil(scores.length / 2))
    const secondHalf = scores.slice(Math.ceil(scores.length / 2))
    const firstAvg = firstHalf.length ? firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length : 0
    const secondAvg = secondHalf.length ? secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length : 0
    const improvement = Math.round(secondAvg - firstAvg)
    const consistency = Math.round(100 - (Math.max(...scores) - Math.min(...scores)))
    return {
      totalSessions: completedInterviews.length,
      avgScore,
      improvement,
      consistency,
    }
  }, [completedInterviews])

  const scoreTrendData = useMemo(() => {
    const last10 = completedInterviews.slice(-10).reverse()
    return {
      labels: last10.map(i => formatDate(i.completedAt)),
      datasets: [{
        label: 'Overall Score',
        data: last10.map(i => i.score || 0),
        borderColor: 'rgb(14, 165, 233)',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(14, 165, 233)',
        pointBorderColor: '#fff',
        pointHoverRadius: 6,
      }],
    }
  }, [completedInterviews])

  const categoryBreakdown = useMemo(() => {
    const categories = ['technical', 'hr', 'behavioral', 'coding', 'system_design']
    return categories.map(cat => {
      const catInterviews = completedInterviews.filter(i => i.type === cat)
      return {
        type: cat,
        label: getInterviewTypeLabel(cat),
        count: catInterviews.length,
        avgScore: catInterviews.length
          ? Math.round(catInterviews.reduce((sum, i) => sum + (i.score || 0), 0) / catInterviews.length)
          : 0,
      }
    }).filter(c => c.count > 0)
  }, [completedInterviews])

  const difficultyBreakdown = useMemo(() => {
    const difficulties = ['easy', 'medium', 'hard']
    return difficulties.map(diff => {
      const diffInterviews = completedInterviews.filter(i => i.difficulty === diff)
      return {
        difficulty: diff,
        label: diff.charAt(0).toUpperCase() + diff.slice(1),
        count: diffInterviews.length,
        avgScore: diffInterviews.length
          ? Math.round(diffInterviews.reduce((sum, i) => sum + (i.score || 0), 0) / diffInterviews.length)
          : 0,
      }
    }).filter(d => d.count > 0)
  }, [completedInterviews])

  const skillRadarData = useMemo(() => {
    if (completedInterviews.length === 0) return null
    const latest = completedInterviews[completedInterviews.length - 1]
    return {
      labels: ['Technical', 'Problem Solving', 'Communication', 'Clarity', 'Confidence', 'Body Language', 'Engagement', 'Adaptability'],
      datasets: [{
        label: 'Latest Interview',
        data: [
          latest.technicalScore || 0,
          latest.problemSolving || 0,
          latest.communicationScore || 0,
          latest.clarity || 0,
          latest.behavioralScore || 0,
          latest.bodyLanguage || 0,
          latest.engagement || 0,
          latest.adaptability || 0,
        ],
        backgroundColor: 'rgba(14, 165, 233, 0.2)',
        borderColor: 'rgb(14, 165, 233)',
        borderWidth: 2,
        pointBackgroundColor: 'rgb(14, 165, 233)',
      }],
    }
  }, [completedInterviews])

  const monthlyProgress = useMemo(() => {
    const months = {}
    completedInterviews.forEach(i => {
      const date = new Date(i.completedAt)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (!months[key]) months[key] = { scores: [], count: 0 }
      months[key].scores.push(i.score || 0)
      months[key].count++
    })
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, data]) => ({
        month,
        avgScore: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
        count: data.count,
      }))
  }, [completedInterviews])

  if (completedInterviews.length === 0) {
    return (
      <div className="space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold text-dark-900 dark:text-white">Analytics</h1>
          <p className="mt-1 text-dark-600 dark:text-dark-400">Track your interview performance over time</p>
        </div>
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-12 text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-dark-100 dark:bg-dark-800 flex items-center justify-center mb-6">
              <BarChart2 className="h-10 w-10 text-dark-400" />
            </div>
            <h3 className="text-xl font-semibold text-dark-900 dark:text-white">No data yet</h3>
            <p className="mt-2 text-dark-500 dark:text-dark-400">Complete interviews to see your analytics</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold text-dark-900 dark:text-white">Analytics Dashboard</h1>
        <p className="mt-1 text-dark-600 dark:text-dark-400">Insights into your interview performance and progress</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Total Sessions</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{overviewStats.totalSessions}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary-100 dark:bg-primary-900/30">
                <Target className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Average Score</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{overviewStats.avgScore}/100</p>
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
                <p className="text-sm text-dark-500 dark:text-dark-400">Improvement</p>
                <p className={`text-3xl font-bold ${overviewStats.improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {overviewStats.improvement >= 0 ? '+' : ''}{overviewStats.improvement}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30">
                <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-500 dark:text-dark-400">Consistency</p>
                <p className="text-3xl font-bold text-dark-900 dark:text-white">{overviewStats.consistency}%</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
                <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Score Trend</CardTitle>
            <CardDescription>Your performance over recent interviews</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Line
              data={scoreTrendData}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                  y: { min: 0, max: 100, ticks: { stepSize: 20 } },
                },
                plugins: { legend: { display: false } },
                interaction: { intersect: false, mode: 'index' },
              }}
              height={300}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Progress</CardTitle>
            <CardDescription>Average score and session count per month</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Bar
              data={{
                labels: monthlyProgress.map(m => m.month),
                datasets: [
                  {
                    label: 'Avg Score',
                    data: monthlyProgress.map(m => m.avgScore),
                    backgroundColor: 'rgba(14, 165, 233, 0.8)',
                    borderColor: 'rgb(14, 165, 233)',
                    borderWidth: 1,
                    borderRadius: 6,
                    yAxisID: 'y',
                  },
                  {
                    label: 'Sessions',
                    data: monthlyProgress.map(m => m.count),
                    type: 'line',
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    fill: false,
                    tension: 0.4,
                    yAxisID: 'y1',
                    pointBackgroundColor: 'rgb(34, 197, 94)',
                    pointBorderColor: '#fff',
                    borderWidth: 2,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                  y: { min: 0, max: 100, position: 'left', ticks: { stepSize: 20 } },
                  y1: { min: 0, position: 'right', grid: { drawOnChartArea: false } },
                },
                plugins: { legend: { position: 'top' } },
              }}
              height={300}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Skill Radar</CardTitle>
            <CardDescription>Multi-dimensional assessment from latest interview</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {skillRadarData ? (
              <Radar
                data={skillRadarData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  scales: {
                    r: {
                      beginAtZero: true,
                      max: 100,
                      ticks: { stepSize: 20, display: false },
                      grid: { color: 'rgba(0, 0, 0, 0.1)' },
                      pointLabels: { font: { size: 12 } },
                    },
                  },
                  plugins: { legend: { display: false } },
                }}
                height={350}
              />
            ) : (
              <div className="h-[350px] flex items-center justify-center text-dark-500">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interview Types</CardTitle>
            <CardDescription>Distribution by category</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {categoryBreakdown.map((cat) => (
                <div key={cat.type}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-dark-900 dark:text-white">{cat.label}</span>
                    <span className="text-sm text-dark-500 dark:text-dark-400">{cat.count} sessions</span>
                  </div>
                  <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 transition-all duration-500"
                      style={{ width: `${Math.min(100, (cat.count / completedInterviews.length) * 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">Avg Score: {cat.avgScore}/100</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Difficulty Levels</CardTitle>
            <CardDescription>Performance by difficulty</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Doughnut
              data={{
                labels: difficultyBreakdown.map(d => d.label),
                datasets: [{
                  data: difficultyBreakdown.map(d => d.count),
                  backgroundColor: [
                    'rgb(34, 197, 94)',
                    'rgb(234, 179, 8)',
                    'rgb(239, 68, 68)',
                  ],
                  borderWidth: 0,
                  cutout: '60%',
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { position: 'bottom' } },
              }}
              height={200}
            />
            <div className="mt-4 space-y-2">
              {difficultyBreakdown.map((d) => (
                <div key={d.difficulty} className="flex items-center justify-between text-sm">
                  <Badge className={getDifficultyColor(d.difficulty)}>{d.label}</Badge>
                  <span className="font-medium text-dark-900 dark:text-white">{d.avgScore}/100</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Performance</CardTitle>
          <CardDescription>Last 10 interviews detailed view</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-dark-500 dark:text-dark-400 border-b border-dark-200 dark:border-dark-700">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Difficulty</th>
                  <th className="pb-3 font-medium">Score</th>
                  <th className="pb-3 font-medium">Technical</th>
                  <th className="pb-3 font-medium">Communication</th>
                  <th className="pb-3 font-medium">Behavioral</th>
                  <th className="pb-3 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-200 dark:divide-dark-700">
                {completedInterviews.slice(-10).reverse().map((interview) => (
                  <tr key={interview.id} className="hover:bg-dark-50 dark:hover:bg-dark-800/50">
                    <td className="py-3 text-sm text-dark-900 dark:text-white">{formatDate(interview.completedAt)}</td>
                    <td className="py-3 text-sm">{getInterviewTypeLabel(interview.type)}</td>
                    <td className="py-3">
                      <Badge className={getDifficultyColor(interview.difficulty)}>{interview.difficulty}</Badge>
                    </td>
                    <td className="py-3 font-semibold text-dark-900 dark:text-white">{interview.score}/100</td>
                    <td className="py-3 text-sm text-dark-600 dark:text-dark-400">{interview.technicalScore || 0}</td>
                    <td className="py-3 text-sm text-dark-600 dark:text-dark-400">{interview.communicationScore || 0}</td>
                    <td className="py-3 text-sm text-dark-600 dark:text-dark-400">{interview.behavioralScore || 0}</td>
                    <td className="py-3 text-sm text-dark-500 dark:text-dark-400">{interview.duration || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}