import { Outlet } from 'react-router-dom'
import { Briefcase } from 'lucide-react'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 mx-auto mb-4">
            <Briefcase className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-dark-900 dark:text-white">AI Interview Simulator</h1>
          <p className="mt-2 text-dark-600 dark:text-dark-400">Practice interviews with AI-powered feedback</p>
        </div>
        <div className="card p-6 sm:p-8">
          <Outlet />
        </div>
        <p className="mt-6 text-center text-sm text-dark-600 dark:text-dark-400">
          Developed by Harshvardhan Kamble
        </p>
      </div>
    </div>
  )
}