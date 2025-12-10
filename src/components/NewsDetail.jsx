import { useState, useEffect } from 'react'
import { getNewsById, extractFirstImage } from '../utils/firebaseUtils'
import ReactionButton from './ReactionButton'
import CommentsSection from './CommentsSection'

const NewsDetail = ({ newsId, onBack }) => {
  const [news, setNews] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true)
        setError(null)
        const newsData = await getNewsById(newsId)
        
        if (newsData) {
          setNews(newsData)
        } else {
          setError('Noticia no encontrada')
        }
      } catch (err) {
        console.error('Error al cargar noticia:', err)
        setError('Error al cargar la noticia. Por favor, intenta de nuevo.')
      } finally {
        setLoading(false)
      }
    }

    if (newsId) {
      loadNews()
    }
  }, [newsId])

  // Formatear fecha completa
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-4 text-gray-600">Cargando noticia...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error || !news) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <button
            onClick={onBack}
            className="mb-6 flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver a noticias
          </button>
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error || 'Noticia no encontrada'}
          </div>
        </div>
      </div>
    )
  }

  const firstImage = extractFirstImage(news.content)
  const categoryColor = categoryColors[news.category] || 'bg-gray-100 text-gray-800'
  const categoryName = news.category.charAt(0).toUpperCase() + news.category.slice(1)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Botón volver */}
        <button
          onClick={onBack}
          className="mb-6 flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Volver a noticias
        </button>

        {/* Contenido principal */}
        <article className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Imagen destacada */}
          {firstImage && (
            <div className="w-full h-96 overflow-hidden bg-gray-200">
              <img 
                src={firstImage} 
                alt={news.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-8">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${categoryColor}`}>
                  {categoryName}
                </span>
                <span className="text-sm text-gray-500">
                  {formatDate(news.createdAt)}
                </span>
              </div>

              {/* Título */}
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {news.title}
              </h1>

              {/* Autor */}
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-lg mr-3">
                  {news.author.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{news.author}</p>
                  <p className="text-xs text-gray-500">Autor</p>
                </div>
              </div>
            </div>

            {/* Resumen si existe */}
            {news.summary && (
              <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                <p className="text-gray-700 italic">{news.summary}</p>
              </div>
            )}

            {/* Contenido */}
            <div 
              className="prose prose-lg max-w-none news-content"
              dangerouslySetInnerHTML={{ __html: news.content }}
            />

            {/* Footer con acciones */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center gap-6">
                <ReactionButton newsId={news.id} />
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  <span>Compartir</span>
                </button>
              </div>
            </div>

            {/* Sección de comentarios */}
            <CommentsSection newsId={news.id} />
          </div>
        </article>
      </div>
    </div>
  )
}

export default NewsDetail

