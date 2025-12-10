import { useState, useEffect } from 'react'
import { addComment, subscribeToComments } from '../utils/firebaseUtils'

const CommentsSection = ({ newsId }) => {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [author, setAuthor] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Cargar nombre del autor desde localStorage si existe
    const savedAuthor = localStorage.getItem('commentAuthor')
    if (savedAuthor) {
      setAuthor(savedAuthor)
    }

    // Suscribirse a cambios en tiempo real
    const unsubscribe = subscribeToComments(newsId, (commentsData) => {
      setComments(commentsData)
    })

    return () => {
      unsubscribe()
    }
  }, [newsId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!author.trim() || !newComment.trim()) {
      setError('Por favor, completa todos los campos')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      await addComment(newsId, author, newComment)
      setNewComment('')
      // Guardar el nombre del autor en localStorage
      localStorage.setItem('commentAuthor', author)
    } catch (error) {
      console.error('Error al agregar comentario:', error)
      setError('Error al agregar el comentario. Por favor, intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffMinutes = Math.floor(diffTime / (1000 * 60))
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60))
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffMinutes < 1) {
      return 'hace un momento'
    } else if (diffMinutes < 60) {
      return `hace ${diffMinutes} minuto${diffMinutes !== 1 ? 's' : ''}`
    } else if (diffHours < 24) {
      return `hace ${diffHours} hora${diffHours !== 1 ? 's' : ''}`
    } else if (diffDays === 1) {
      return 'ayer'
    } else if (diffDays < 7) {
      return `hace ${diffDays} días`
    } else {
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
  }

  return (
    <div className="mt-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">
        Comentarios ({comments.length})
      </h3>

      {/* Formulario para agregar comentario */}
      <form onSubmit={handleSubmit} className="mb-8 bg-gray-50 p-4 rounded-lg">
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}
        
        <div className="mb-4">
          <label htmlFor="commentAuthor" className="block text-sm font-medium text-gray-700 mb-2">
            Tu nombre *
          </label>
          <input
            type="text"
            id="commentAuthor"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
            placeholder="Ingresa tu nombre"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="newComment" className="block text-sm font-medium text-gray-700 mb-2">
            Comentario *
          </label>
          <textarea
            id="newComment"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            required
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
            placeholder="Escribe tu comentario aquí..."
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? 'Publicando...' : 'Publicar Comentario'}
        </button>
      </form>

      {/* Lista de comentarios */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No hay comentarios aún. ¡Sé el primero en comentar!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  {comment.author.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-gray-900">{comment.author}</span>
                    <span className="text-xs text-gray-500">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CommentsSection

