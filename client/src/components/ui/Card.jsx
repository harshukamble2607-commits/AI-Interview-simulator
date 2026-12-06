import { forwardRef } from 'react'

export const Card = forwardRef(function Card({ children, className = '', ...props }, ref) {
  return (
    <div
      ref={ref}
      className={`card ${className}`}
      {...props}
    >
      {children}
    </div>
  )
})

Card.displayName = 'Card'

export const CardHeader = forwardRef(function CardHeader({ children, className = '', ...props }, ref) {
  return (
    <div
      ref={ref}
      className={`px-6 py-4 border-b border-dark-200 dark:border-dark-700 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
})

CardHeader.displayName = 'CardHeader'

export const CardTitle = forwardRef(function CardTitle({ children, className = '', ...props }, ref) {
  return (
    <h3
      ref={ref}
      className={`text-lg font-semibold text-dark-900 dark:text-white ${className}`}
      {...props}
    >
      {children}
    </h3>
  )
})

CardTitle.displayName = 'CardTitle'

export const CardDescription = forwardRef(function CardDescription({ children, className = '', ...props }, ref) {
  return (
    <p
      ref={ref}
      className={`mt-1 text-sm text-dark-500 dark:text-dark-400 ${className}`}
      {...props}
    >
      {children}
    </p>
  )
})

CardDescription.displayName = 'CardDescription'

export const CardContent = forwardRef(function CardContent({ children, className = '', ...props }, ref) {
  return (
    <div
      ref={ref}
      className={`p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
})

CardContent.displayName = 'CardContent'

export const CardFooter = forwardRef(function CardFooter({ children, className = '', ...props }, ref) {
  return (
    <div
      ref={ref}
      className={`px-6 py-4 border-t border-dark-200 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
})

CardFooter.displayName = 'CardFooter'