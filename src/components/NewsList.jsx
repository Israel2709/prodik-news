import { useState, useEffect } from 'react'
import { getAllNews, subscribeToNews } from '../utils/firebaseUtils'
import NewsCard from './NewsCard'

const NewsList = ({ onViewNews }) => {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Cargar noticias inicialmente
    const loadNews = async () => {
      try {
        setLoading(true)
        const newsData = await getAllNews()
        setNews(newsData)
        setError(null)
      } catch (err) {
        console.error('Error al cargar noticias:', err)
        setError('Error al cargar las noticias. Por favor, recarga la página.')
      } finally {
        setLoading(false)
      }
    }

    loadNews()

    // Suscribirse a cambios en tiempo real
    const unsubscribe = subscribeToNews((newsData) => {
      setNews(newsData)
      setLoading(false)
    })

    // Limpiar suscripción al desmontar
    return () => {
      unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-4 text-gray-600">Cargando noticias...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Prodik News</h1>
          <p className="text-gray-600">Últimas noticias y artículos</p>
        </div>

        {/* Lista de noticias */}
        {news.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 4a2 2 0 002 2h2a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No hay noticias aún</h3>
            <p className="mt-2 text-sm text-gray-500">
              Sé el primero en crear una noticia
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((item) => (
              <NewsCard key={item.id} news={item} onViewNews={onViewNews} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default NewsList

