import { useState } from 'react'
import NewsForm from './components/NewsForm'
import NewsList from './components/NewsList'
import NewsDetail from './components/NewsDetail'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('list') // 'list', 'create', o 'detail'
  const [selectedNewsId, setSelectedNewsId] = useState(null)

  const handleViewNews = (newsId) => {
    setSelectedNewsId(newsId)
    setCurrentView('detail')
  }

  const handleBackToList = () => {
    setCurrentView('list')
    setSelectedNewsId(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navegación - Solo mostrar si no estamos en detalle */}
      {currentView !== 'detail' && (
        <nav className="fixed top-0 left-0 right-0 w-full bg-white shadow-sm border-b border-gray-200 z-50">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <button 
                  onClick={() => setCurrentView('list')}
                  className="text-2xl font-bold text-white hover:text-blue-200 transition-colors"
                >
                  Prodik News
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentView('list')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentView === 'list'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Noticias
                </button>
                <button
                  onClick={() => setCurrentView('create')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentView === 'create'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Crear Noticia
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Contenido */}
      {currentView === 'list' ? (
        <NewsList onViewNews={handleViewNews} />
      ) : currentView === 'create' ? (
        <NewsForm 
          onNewsCreated={() => {
            // Cambiar a la vista de lista después de crear una noticia
            setTimeout(() => {
              setCurrentView('list')
            }, 2000)
          }}
        />
      ) : (
        <NewsDetail newsId={selectedNewsId} onBack={handleBackToList} />
      )}
    </div>
  )
}

export default App

