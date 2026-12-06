import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision'

let faceLandmarker = null
let isInitialized = false

export async function initializeFaceLandmarker() {
  if (isInitialized && faceLandmarker) {
    return faceLandmarker
  }

  try {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm'
    )
    faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numFaces: 1,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    })
    isInitialized = true
    return faceLandmarker
  } catch (error) {
    console.error('Failed to initialize FaceLandmarker:', error)
    throw error
  }
}

export function getFaceLandmarker() {
  return faceLandmarker
}

export function detectFace(videoElement, timestamp) {
  if (!faceLandmarker || !videoElement) {
    return null
  }
  return faceLandmarker.detectForVideo(videoElement, timestamp)
}

export function calculateEyeContact(landmarks, imageWidth, imageHeight) {
  if (!landmarks || landmarks.length < 468) {
    return { leftEye: 0, rightEye: 0, average: 0 }
  }

  const leftIris = landmarks[468]
  const rightIris = landmarks[473]
  const leftEyeCenter = landmarks[33]
  const rightEyeCenter = landmarks[263]

  const leftEyeVector = {
    x: leftIris.x - leftEyeCenter.x,
    y: leftIris.y - leftEyeCenter.y,
  }
  const rightEyeVector = {
    x: rightIris.x - rightEyeCenter.x,
    y: rightIris.y - rightEyeCenter.y,
  }

  const leftEyeContact = Math.max(0, 1 - Math.sqrt(leftEyeVector.x ** 2 + leftEyeVector.y ** 2) * 10)
  const rightEyeContact = Math.max(0, 1 - Math.sqrt(rightEyeVector.x ** 2 + rightEyeVector.y ** 2) * 10)

  return {
    leftEye: leftEyeContact,
    rightEye: rightEyeContact,
    average: (leftEyeContact + rightEyeContact) / 2,
  }
}

export function calculateHeadPose(landmarks) {
  if (!landmarks || landmarks.length < 468) {
    return { pitch: 0, yaw: 0, roll: 0 }
  }

  const noseTip = landmarks[1]
  const chin = landmarks[152]
  const leftEye = landmarks[33]
  const rightEye = landmarks[263]
  const leftMouth = landmarks[61]
  const rightMouth = landmarks[291]

  const eyeCenter = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2,
    z: (leftEye.z + rightEye.z) / 2,
  }

  const mouthCenter = {
    x: (leftMouth.x + rightMouth.x) / 2,
    y: (leftMouth.y + rightMouth.y) / 2,
    z: (leftMouth.z + rightMouth.z) / 2,
  }

  const yaw = Math.atan2(noseTip.x - eyeCenter.x, noseTip.z - eyeCenter.z) * (180 / Math.PI)
  const pitch = Math.atan2(noseTip.y - eyeCenter.y, noseTip.z - eyeCenter.z) * (180 / Math.PI)
  const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * (180 / Math.PI)

  return { pitch, yaw, roll }
}

export function calculateAttention(eyeContact, headPose) {
  const eyeContactScore = eyeContact.average
  const headPoseScore = Math.max(0, 1 - (Math.abs(headPose.yaw) + Math.abs(headPose.pitch)) / 90)
  return (eyeContactScore * 0.7 + headPoseScore * 0.3)
}

export function calculateConfidence(eyeContact, headPose, attention) {
  const stability = 1 - Math.min(1, (Math.abs(headPose.yaw) + Math.abs(headPose.pitch) + Math.abs(headPose.roll)) / 180)
  return (eyeContact.average * 0.4 + attention * 0.4 + stability * 0.2)
}

export function processFrame(videoElement, timestamp) {
  const results = detectFace(videoElement, timestamp)
  if (!results || !results.faceLandmarks || results.faceLandmarks.length === 0) {
    return null
  }

  const landmarks = results.faceLandmarks[0]
  const blendshapes = results.faceBlendshapes?.[0]?.categories || []

  const eyeContact = calculateEyeContact(landmarks, videoElement.videoWidth, videoElement.videoHeight)
  const headPose = calculateHeadPose(landmarks)
  const attention = calculateAttention(eyeContact, headPose)
  const confidence = calculateConfidence(eyeContact, headPose, attention)

  return {
    timestamp,
    eyeContact,
    headPose,
    attention,
    confidence,
    blendshapes: blendshapes.reduce((acc, cat) => {
      acc[cat.categoryName] = cat.score
      return acc
    }, {}),
  }
}

export function cleanup() {
  if (faceLandmarker) {
    faceLandmarker.close()
    faceLandmarker = null
    isInitialized = false
  }
}

const behavioralService = {
  initializeFaceLandmarker,
  getFaceLandmarker,
  detectFace,
  calculateEyeContact,
  calculateHeadPose,
  calculateAttention,
  calculateConfidence,
  processFrame,
  cleanup,
}

export default behavioralService