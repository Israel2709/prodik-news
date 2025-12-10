import { useState, useEffect } from 'react'
import { toggleReaction, subscribeToReactions, hasUserReacted } from '../utils/firebaseUtils'

const ReactionButton = ({ newsId }) => {
  const [reactionCount, setReactionCount] = useState(0)
  const [isReacted, setIsReacted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [userId] = useState(() => {
    // Generar un ID único para el usuario basado en localStorage
    let id = localStorage.getItem('userId')
    if (!id) {
      id = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      localStorage.setItem('userId', id)
    }
    return id
  })

  useEffect(() => {
    // Verificar si el usuario ya reaccionó
    hasUserReacted(newsId, userId).then(setIsReacted)

    // Suscribirse a cambios en tiempo real
    const unsubscribe = subscribeToReactions(newsId, (count) => {
      setReactionCount(count)
    })

    return () => {
      unsubscribe()
    }
  }, [newsId, userId])

  const handleReaction = async () => {
    if (isLoading) return
    
    setIsLoading(true)
    try {
      await toggleReaction(newsId, userId)
      setIsReacted(!isReacted)
    } catch (error) {
      console.error('Error al manejar reacción:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleReaction}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        isReacted
          ? 'bg-red-600 text-white hover:bg-red-700'
          : 'bg-blue-600 text-white hover:bg-blue-700'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <svg 
        className={`w-5 h-5 ${isReacted ? 'fill-current' : ''}`} 
        fill={isReacted ? 'currentColor' : 'none'} 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
        />
      </svg>
      <span>{reactionCount}</span>
    </button>
  )
}

export default ReactionButton

