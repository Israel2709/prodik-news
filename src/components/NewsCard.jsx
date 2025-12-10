import { htmlToText, extractFirstImage, getReactionCount, getComments } from '../utils/firebaseUtils'
import { useState, useEffect } from 'react'

const NewsCard = ({ news, onViewNews }) => {
  const firstImage = extractFirstImage(news.content)
  const previewText = news.summary || htmlToText(news.content, 150)
  const [reactionCount, setReactionCount] = useState(0)
  const [commentCount, setCommentCount] = useState(0)

  useEffect(() => {
    // Cargar contadores
    const loadCounters = async () => {
      try {
        const reactions = await getReactionCount(news.id)
        const comments = await getComments(news.id)
        setReactionCount(reactions)
        setCommentCount(comments.length)
      } catch (error) {
        console.error('Error al cargar contadores:', error)
      }
    }

    loadCounters()
  }, [news.id])
  
  // Formatear fecha
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60))
      if (diffHours === 0) {
        const diffMinutes = Math.floor(diffTime / (1000 * 60))
        return `hace ${diffMinutes} minuto${diffMinutes !== 1 ? 's' : ''}`
      }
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

  // Mapeo de categorías a colores
  const categoryColors = {
    tecnologia: 'bg-blue-100 text-blue-800',
    deportes: 'bg-green-100 text-green-800',
    politica: 'bg-red-100 text-red-800',
    entretenimiento: 'bg-purple-100 text-purple-800',
    economia: 'bg-yellow-100 text-yellow-800',
    salud: 'bg-pink-100 text-pink-800',
    ciencia: 'bg-indigo-100 text-indigo-800',
    internacional: 'bg-gray-100 text-gray-800',
  }

  const categoryColor = categoryColors[news.category] || 'bg-gray-100 text-gray-800'
  const categoryName = news.category.charAt(0).toUpperCase() + news.category.slice(1)

  const handleClick = () => {
    if (onViewNews) {
      onViewNews(news.id)
    }
  }

  return (
    <article 
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden cursor-pointer"
      onClick={handleClick}
    >
      {/* Imagen destacada */}
      {firstImage && (
        <div className="w-full h-48 overflow-hidden bg-gray-200">
          <img 
            src={firstImage} 
            alt={news.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}
      
      <div className="p-6">
        {/* Categoría y fecha */}
        <div className="flex items-center justify-between mb-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${categoryColor}`}>
            {categoryName}
          </span>
          <span className="text-sm text-gray-500">
            {formatDate(news.createdAt)}
          </span>
        </div>

        {/* Título */}
        <h2 className="text-2xl font-bold text-white mb-3 line-clamp-2 hover:text-blue-200 transition-colors">
          {news.title}
        </h2>

        {/* Autor */}
        <div className="flex items-center mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm mr-2">
            {news.author.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm text-gray-600 font-medium">
            {news.author}
          </span>
        </div>

        {/* Preview del contenido */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {previewText}
        </p>

        {/* Footer con acciones (estilo Dev.to) */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>{reactionCount}</span>
            </div>
            <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>{commentCount}</span>
            </div>
          </div>
          
          <span className="text-sm text-blue-600 font-medium">
            Leer más →
          </span>
        </div>
      </div>
    </article>
  )
}

export default NewsCard

