import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useInterview } from '../context/InterviewContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import {
  ArrowLeft, Download, Share2, TrendingUp, TrendingDown,
  Target, Brain, Eye, Zap, Award, BarChart2, FileText
} from 'lucide-react'
import {
  formatDateTime, getInterviewTypeLabel, getDifficultyLabel, getDifficultyColor,
  getScoreColor, getScoreBgColor
} from '../utils/helpers'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
)

export function InterviewReport() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getInterviewReport, interviews } = useInterview()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await getInterviewReport(id)
        setReport(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [id, getInterviewReport])

  const interview = interviews.find(i => i.id === id)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
          <p className="mt-4 text-dark-600 dark:text-dark-400">Generating report...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <FileText className="h-8 w-8 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-dark-900 dark:text-white">Failed to load report</h2>
        <p className="mt-2 text-dark-600 dark:text-dark-400">{error}</p>
        <Button onClick={() => navigate('/dashboard')} className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-dark-600 dark:text-dark-400">No report data available</p>
        <Button onClick={() => navigate('/dashboard')} className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    )
  }

  const overallScore = report.overallScore || 0
  const technicalScore = report.technicalScore || 0
  const communicationScore = report.communicationScore || 0
  const behavioralScore = report.behavioralScore || 0

  const scoreChartData = {
    labels: ['Technical', 'Communication', 'Behavioral', 'Overall'],
    datasets: [{
      label: 'Score',
      data: [technicalScore, communicationScore, behavioralScore, overallScore],
      backgroundColor: [
        'rgba(14, 165, 233, 0.8)',
        'rgba(34, 197, 94, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(249, 115, 22, 0.8)',
      ],
      borderColor: [
        'rgb(14, 165, 233)',
        'rgb(34, 197, 94)',
        'rgb(168, 85, 247)',
        'rgb(249, 115, 22)',
      ],
      borderWidth: 2,
      borderRadius: 8,
    }],
  }

  const radarData = {
    labels: ['Technical Knowledge', 'Problem Solving', 'Communication', 'Clarity', 'Confidence', 'Eye Contact', 'Posture', 'Engagement'],
    datasets: [{
      label: 'Your Performance',
      data: [
        technicalScore,
        report.problemSolving || 0,
        communicationScore,
        report.clarity || 0,
        behavioralScore,
        report.eyeContactScore || 0,
        report.postureScore || 0,
        report.engagementScore || 0,
      ],
      backgroundColor: 'rgba(14, 165, 233, 0.2)',
      borderColor: 'rgb(14, 165, 233)',
      borderWidth: 2,
      pointBackgroundColor: 'rgb(14, 165, 233)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgb(14, 165, 233)',
    }],
  }

  const attentionData = {
    labels: report.attentionTimeline?.map(d => d.timestamp) || [],
    datasets: [{
      label: 'Attention Level',
      data: report.attentionTimeline?.map(d => d.value * 100) || [],
      borderColor: 'rgb(34, 197, 94)',
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 0,
    }],
  }

  const confidenceData = {
    labels: report.confidenceTimeline?.map(d => d.timestamp) || [],
    datasets: [{
      label: 'Confidence Level',
      data: report.confidenceTimeline?.map(d => d.value * 100) || [],
      borderColor: 'rgb(168, 85, 247)',
      backgroundColor: 'rgba(168, 85, 247, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 0,
    }],
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-dark-900 dark:text-white">Interview Report</h1>
            <p className="text-dark-600 dark:text-dark-400">
              {getInterviewTypeLabel(interview?.type)} • {getDifficultyLabel(interview?.difficulty)} • {formatDateTime(interview?.completedAt || interview?.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Overall Score</CardTitle>
            <CardDescription>Comprehensive performance evaluation</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="relative">
                <Doughnut
                  data={{
                    labels: ['Score', 'Remaining'],
                    datasets: [{
                      data: [overallScore, 100 - overallScore],
                      backgroundColor: [
                        overallScore >= 80 ? 'rgb(34, 197, 94)' :
                        overallScore >= 60 ? 'rgb(234, 179, 8)' :
                        overallScore >= 40 ? 'rgb(249, 115, 22)' : 'rgb(239, 68, 68)',
                        'rgba(0, 0, 0, 0.05)',
                      ],
                      borderWidth: 0,
                      cutout: '75%',
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: { legend: { display: false } },
                  }}
                  width={120}
                  height={120}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-dark-900 dark:text-white">{overallScore}</p>
                    <p className="text-sm text-dark-500 dark:text-dark-400">/ 100</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4 ml-8">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30">
                    <Target className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm text-dark-500 dark:text-dark-400">Technical</p>
                    <p className="font-semibold text-dark-900 dark:text-white">{technicalScore}/100</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <Brain className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-dark-500 dark:text-dark-400">Communication</p>
                    <p className="font-semibold text-dark-900 dark:text-white">{communicationScore}/100</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <Eye className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-dark-500 dark:text-dark-400">Behavioral</p>
                    <p className="font-semibold text-dark-900 dark:text-white">{behavioralScore}/100</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Radar</CardTitle>
            <CardDescription>Multi-dimensional skill assessment</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Radar
              data={radarData}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                  r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { stepSize: 20, display: false },
                    grid: { color: 'rgba(0, 0, 0, 0.1)' },
                    pointLabels: { font: { size: 11 } },
                  },
                },
                plugins: { legend: { display: false } },
              }}
              height={250}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interview Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-dark-600 dark:text-dark-400">Type</span>
              <Badge variant="primary">{getInterviewTypeLabel(interview?.type)}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-dark-600 dark:text-dark-400">Difficulty</span>
              <Badge className={getDifficultyColor(interview?.difficulty)}>{getDifficultyLabel(interview?.difficulty)}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-dark-600 dark:text-dark-400">Duration</span>
              <span className="font-medium text-dark-900 dark:text-white">{interview?.duration || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-dark-600 dark:text-dark-400">Questions</span>
              <span className="font-medium text-dark-900 dark:text-white">{interview?.questions?.length || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-dark-600 dark:text-dark-400">Completed</span>
              <span className="font-medium text-dark-900 dark:text-white">{formatDateTime(interview?.completedAt)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attention Timeline</CardTitle>
            <CardDescription>Focus level throughout the interview</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Line
              data={attentionData}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                  y: { min: 0, max: 100, ticks: { stepSize: 20 } },
                  x: { display: false },
                },
                plugins: { legend: { display: false } },
                interaction: { intersect: false, mode: 'index' },
              }}
              height={200}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Confidence Timeline</CardTitle>
            <CardDescription>Confidence level throughout the interview</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Line
              data={confidenceData}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                  y: { min: 0, max: 100, ticks: { stepSize: 20 } },
                  x: { display: false },
                },
                plugins: { legend: { display: false } },
                interaction: { intersect: false, mode: 'index' },
              }}
              height={200}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>AI Feedback</CardTitle>
            <CardDescription>Personalized insights from AI evaluation</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {report.feedback && (
              <div className="prose dark:prose-invert max-w-none">
                <h4 className="font-semibold text-dark-900 dark:text-white mb-3">Overall Assessment</h4>
                <p className="text-dark-600 dark:text-dark-400 whitespace-pre-wrap">{report.feedback.overall}</p>
              </div>
            )}

            {report.feedback?.strengths && report.feedback.strengths.length > 0 && (
              <div>
                <h4 className="font-semibold text-dark-900 dark:text-white mb-3 flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <span>Strengths</span>
                </h4>
                <ul className="space-y-2">
                  {report.feedback.strengths.map((strength, i) => (
                    <li key={i} className="flex items-start space-x-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-dark-700 dark:text-dark-300">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.feedback?.improvements && report.feedback.improvements.length > 0 && (
              <div>
                <h4 className="font-semibold text-dark-900 dark:text-white mb-3 flex items-center space-x-2">
                  <TrendingDown className="h-5 w-5 text-orange-600" />
                  <span>Areas for Improvement</span>
                </h4>
                <ul className="space-y-2">
                  {report.feedback.improvements.map((improvement, i) => (
                    <li key={i} className="flex items-start space-x-3 p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20">
                      <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                      <span className="text-dark-700 dark:text-dark-300">{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.feedback?.recommendations && report.feedback.recommendations.length > 0 && (
              <div>
                <h4 className="font-semibold text-dark-900 dark:text-white mb-3 flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-purple-600" />
                  <span>Recommendations</span>
                </h4>
                <ol className="space-y-2 list-decimal list-inside">
                  {report.feedback.recommendations.map((rec, i) => (
                    <li key={i} className="text-dark-700 dark:text-dark-300">{rec}</li>
                  ))}
                </ol>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Question Breakdown</CardTitle>
            <CardDescription>Per-question performance</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
            {report.questions?.map((q, i) => (
              <div key={q.id || i} className="p-4 rounded-lg border border-dark-200 dark:border-dark-700">
                <div className="flex items-start justify-between mb-2">
                  <span className="text-sm font-medium text-dark-500 dark:text-dark-400">Q{i + 1}</span>
                  <Badge
                    variant={
                      q.score >= 80 ? 'success' :
                      q.score >= 60 ? 'warning' : 'danger'
                    }
                  >
                    {q.score}/100
                  </Badge>
                </div>
                <p className="text-sm text-dark-700 dark:text-dark-300 mb-2 line-clamp-2">{q.question}</p>
                <div className="flex items-center space-x-4 text-xs text-dark-500 dark:text-dark-400">
                  <span>Technical: {q.technicalScore || 0}</span>
                  <span>Communication: {q.communicationScore || 0}</span>
                  <span>Behavioral: {q.behavioralScore || 0}</span>
                </div>
                {q.feedback && (
                  <p className="mt-2 text-sm text-dark-600 dark:text-dark-400 italic">{q.feedback}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Behavioral Metrics</CardTitle>
            <CardDescription>Real-time analysis summary</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-600 dark:text-dark-400">Avg Eye Contact</span>
                  <span className="font-medium text-dark-900 dark:text-white">
                    {report.avgEyeContact ? Math.round(report.avgEyeContact * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-600"
                    style={{ width: `${report.avgEyeContact ? report.avgEyeContact * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-600 dark:text-dark-400">Avg Attention</span>
                  <span className="font-medium text-dark-900 dark:text-white">
                    {report.avgAttention ? Math.round(report.avgAttention * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-600"
                    style={{ width: `${report.avgAttention ? report.avgAttention * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-600 dark:text-dark-400">Avg Confidence</span>
                  <span className="font-medium text-dark-900 dark:text-white">
                    {report.avgConfidence ? Math.round(report.avgConfidence * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600"
                    style={{ width: `${report.avgConfidence ? report.avgConfidence * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-600 dark:text-dark-400">Head Stability</span>
                  <span className="font-medium text-dark-900 dark:text-white">
                    {report.headStability ? Math.round(report.headStability * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${report.headStability ? report.headStability * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-dark-200 dark:border-dark-700">
              <h4 className="font-medium text-dark-900 dark:text-white mb-3">Key Insights</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                {report.behavioralInsights?.map((insight, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center space-x-4 pt-4 border-t border-dark-200 dark:border-dark-700">
        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <Button onClick={() => navigate(`/interview/${id}`)}>
          Retry Interview
        </Button>
      </div>
    </div>
  )
}