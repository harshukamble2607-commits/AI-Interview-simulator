import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useInterview } from '../context/InterviewContext'
import { useMediaRecorder } from '../hooks/useMediaRecorder'
import behavioralService from '../services/behavioralService'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Mic, MicOff, Video, VideoOff, Send, Loader2, X, CheckCircle, AlertTriangle, Eye, EyeOff } from 'lucide-react'
import { formatDuration, getInterviewTypeLabel, getDifficultyLabel, getDifficultyColor } from '../utils/helpers'

export function InterviewSession() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    currentInterview,
    currentQuestion,
    behavioralData,
    loading,
    error,
    getNextQuestion,
    submitAnswer,
    completeInterview,
    updateBehavioralData,
    resetBehavioralData,
    setCurrentQuestion,
  } = useInterview()

  const [answer, setAnswer] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showBehavioral, setShowBehavioral] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const timerRef = useRef(null)
  const { isRecording, audioBlob, startRecording, stopRecording, clearRecording } = useMediaRecorder()

  const questionNumber = currentInterview?.questions?.findIndex(q => q.id === currentQuestion?.id) ?? 0
  const totalQuestions = currentInterview?.questions?.length ?? 5

  useEffect(() => {
    resetBehavioralData()
    setQuestionStartTime(Date.now())
    if (currentQuestion) {
      initializeCamera()
    }
    return () => {
      stopCamera()
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [currentQuestion, resetBehavioralData])

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeElapsed(Math.floor((Date.now() - questionStartTime) / 1000))
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [questionStartTime])

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        await behavioralService.initializeFaceLandmarker()
        trackBehavior()
      }
    } catch (err) {
      console.error('Camera access denied:', err)
      setCameraOn(false)
    }
  }

  const trackBehavior = () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return

    const timestamp = Date.now() - questionStartTime
    const data = behavioralService.processFrame(videoRef.current, timestamp)

    if (data) {
      updateBehavioralData({
        eyeContact: [...behavioralData.eyeContact, { timestamp, ...data.eyeContact }],
        headPose: [...behavioralData.headPose, { timestamp, ...data.headPose }],
        attention: [...behavioralData.attention, { timestamp, value: data.attention }],
        confidence: [...behavioralData.confidence, { timestamp, value: data.confidence }],
      })
    }

    requestAnimationFrame(trackBehavior)
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    behavioralService.cleanup()
  }

  const toggleCamera = () => {
    setCameraOn(!cameraOn)
    if (!cameraOn) {
      initializeCamera()
    } else {
      stopCamera()
    }
  }

  const toggleMic = () => {
    setMicOn(!micOn)
  }

  const handleSubmit = async () => {
    if (!answer.trim()) return

    setIsSubmitting(true)
    try {
      await submitAnswer(id, currentQuestion.id, answer, audioBlob)
      clearRecording()
      setAnswer('')
      const nextQuestion = await getNextQuestion(id)
      if (!nextQuestion) {
        await completeInterview(id)
        navigate(`/interview/${id}/report`)
      } else {
        setCurrentQuestion(nextQuestion)
      }
    } catch (err) {
      console.error('Failed to submit answer:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleComplete = async () => {
    try {
      await completeInterview(id)
      navigate(`/interview/${id}/report`)
    } catch (err) {
      console.error('Failed to complete interview:', err)
    }
  }

  const avgAttention = behavioralData.attention.length > 0
    ? behavioralData.attention.reduce((sum, d) => sum + d.value, 0) / behavioralData.attention.length
    : 0

  const avgConfidence = behavioralData.confidence.length > 0
    ? behavioralData.confidence.reduce((sum, d) => sum + d.value, 0) / behavioralData.confidence.length
    : 0

  const avgEyeContact = behavioralData.eyeContact.length > 0
    ? behavioralData.eyeContact.reduce((sum, d) => sum + d.average, 0) / behavioralData.eyeContact.length
    : 0

  if (loading && !currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary-600" />
          <p className="mt-4 text-dark-600 dark:text-dark-400">Loading interview...</p>
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h2 className="mt-4 text-2xl font-bold text-dark-900 dark:text-white">Interview Complete!</h2>
        <p className="mt-2 text-dark-600 dark:text-dark-400">All questions have been answered.</p>
        <Button onClick={handleComplete} className="mt-6">
          View Report
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <Badge variant="default" className={getDifficultyColor(currentInterview?.difficulty)}>
              {getDifficultyLabel(currentInterview?.difficulty)}
            </Badge>
            <Badge variant="primary">{getInterviewTypeLabel(currentInterview?.type)}</Badge>
          </div>
          <h1 className="mt-2 text-xl font-bold text-dark-900 dark:text-white">
            Question {questionNumber + 1} of {totalQuestions}
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-2 text-sm text-dark-600 dark:text-dark-400">
            <span className="font-mono text-lg font-semibold">{formatDuration(timeElapsed)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Interview Question</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-lg text-dark-900 dark:text-white whitespace-pre-wrap">{currentQuestion.text}</p>
                {currentQuestion.context && (
                  <p className="mt-3 text-sm text-dark-500 dark:text-dark-400">{currentQuestion.context}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Your Answer</CardTitle>
              <div className="flex items-center space-x-2">
                <Button
                  variant={isRecording ? 'danger' : 'outline'}
                  size="sm"
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isSubmitting}
                >
                  {isRecording ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Recording...
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-4 w-4" />
                      Record Audio
                    </>
                  )}
                </Button>
                {audioBlob && (
                  <Button variant="ghost" size="sm" onClick={clearRecording}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here or use the microphone to record..."
                className="w-full min-h-[150px] p-4 rounded-lg border border-dark-300 bg-white text-dark-900 placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none dark:bg-dark-800 dark:border-dark-600 dark:text-dark-100 dark:placeholder-dark-500 font-mono text-sm"
                rows={6}
                disabled={isSubmitting}
              />
              {audioBlob && (
                <div className="mt-3 p-3 rounded-lg bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
                  <div className="flex items-center space-x-2 text-sm text-primary-700 dark:text-primary-300">
                    <Mic className="h-4 w-4" />
                    <span>Audio recorded ({Math.round(audioBlob.size / 1024)} KB)</span>
                    <audio controls className="ml-auto" src={URL.createObjectURL(audioBlob)} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={handleComplete} disabled={isSubmitting}>
              Complete Interview
            </Button>
            <Button onClick={handleSubmit} loading={isSubmitting} disabled={!answer.trim() && !audioBlob}>
              <Send className="mr-2 h-4 w-4" />
              Submit Answer
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Live Analytics</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowBehavioral(!showBehavioral)}>
                {showBehavioral ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </CardHeader>
            {showBehavioral && (
              <CardContent className="p-6 space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-dark-600 dark:text-dark-400">Eye Contact</span>
                      <span className="font-medium text-dark-900 dark:text-white">{Math.round(avgEyeContact * 100)}%</span>
                    </div>
                    <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 transition-all duration-300"
                        style={{ width: `${avgEyeContact * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-dark-600 dark:text-dark-400">Attention</span>
                      <span className="font-medium text-dark-900 dark:text-white">{Math.round(avgAttention * 100)}%</span>
                    </div>
                    <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-600 transition-all duration-300"
                        style={{ width: `${avgAttention * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-dark-600 dark:text-dark-400">Confidence</span>
                      <span className="font-medium text-dark-900 dark:text-white">{Math.round(avgConfidence * 100)}%</span>
                    </div>
                    <div className="h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${avgConfidence * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Camera Feed</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative aspect-video bg-dark-900 overflow-hidden">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  playsInline
                  muted
                />
                {!cameraOn && (
                  <div className="absolute inset-0 flex items-center justify-center bg-dark-900/50">
                    <div className="text-center text-white">
                      <VideoOff className="mx-auto h-12 w-12 text-dark-400" />
                      <p className="mt-2">Camera off</p>
                      <Button onClick={toggleCamera} className="mt-4" size="sm">
                        <Video className="mr-2 h-4 w-4" />
                        Turn On
                      </Button>
                    </div>
                  </div>
                )}
                <canvas ref={canvasRef} className="absolute inset-0" />
              </div>
              <div className="p-4 flex items-center justify-between border-t border-dark-200 dark:border-dark-700">
                <Button variant="ghost" size="sm" onClick={toggleCamera}>
                  {cameraOn ? (
                    <>
                      <VideoOff className="mr-2 h-4 w-4" />
                      Turn Off
                    </>
                  ) : (
                    <>
                      <Video className="mr-2 h-4 w-4" />
                      Turn On
                    </>
                  )}
                </Button>
                <Button variant="ghost" size="sm" onClick={toggleMic}>
                  {micOn ? (
                    <>
                      <MicOff className="mr-2 h-4 w-4" />
                      Mute
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-4 w-4" />
                      Unmute
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Progress</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-2">
                {Array.from({ length: totalQuestions }, (_, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                        i < questionNumber
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          : i === questionNumber
                          ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                          : 'bg-dark-100 text-dark-400 dark:bg-dark-700 dark:text-dark-500'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <span className="text-sm text-dark-600 dark:text-dark-400">
                      {i < questionNumber ? 'Completed' : i === questionNumber ? 'Current' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}