import { useState } from 'react'
import RichTextEditor from './RichTextEditor'
import { createNews } from '../utils/firebaseUtils'

const NewsForm = ({ onNewsCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: '',
    content: '',
    summary: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleContentChange = (content) => {
    setFormData((prev) => ({
      ...prev,
      content,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setSuccess(false)

    try {
      // Crear la noticia en Firebase
      const newsId = await createNews(formData)
      
      console.log('Noticia creada exitosamente con ID:', newsId)
      
      setSuccess(true)
      
      // Resetear formulario
      setFormData({
        title: '',
        author: '',
        category: '',
        content: '',
        summary: '',
      })
      
      // Notificar al componente padre si existe el callback
      if (onNewsCreated) {
        onNewsCreated()
      }
      
      // Ocultar mensaje de éxito después de 3 segundos
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
    } catch (error) {
      console.error('Error al crear noticia:', error)
      
      // Mensajes de error más descriptivos
      let errorMessage = 'Error al crear la noticia. Por favor, intenta de nuevo.'
      
      if (error.message) {
        if (error.message.includes('permisos') || error.message.includes('unauthorized')) {
          errorMessage = 'Error de permisos: Verifica las reglas de seguridad de Firebase Storage. Consulta STORAGE_RULES.md para más información.'
        } else if (error.message.includes('Storage')) {
          errorMessage = 'Error de Firebase Storage: ' + error.message
        } else {
          errorMessage = error.message
        }
      }
      
      setError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Crear Nueva Noticia</h1>
      
      {/* Mensajes de éxito y error */}
      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          ✅ Noticia creada exitosamente!
        </div>
      )}
      
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          ❌ {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Título */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Título de la Noticia *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
            placeholder="Ingresa el título de la noticia"
          />
        </div>

        {/* Resumen */}
        <div>
          <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-2">
            Resumen
          </label>
          <textarea
            id="summary"
            name="summary"
            value={formData.summary}
            onChange={handleInputChange}
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
            placeholder="Breve resumen de la noticia (opcional)"
          />
        </div>

        {/* Autor y Categoría en fila */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-2">
              Autor *
            </label>
            <input
              type="text"
              id="author"
              name="author"
              value={formData.author}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              placeholder="Nombre del autor"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Categoría *
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
            >
              <option value="">Selecciona una categoría</option>
              <option value="tecnologia">Tecnología</option>
              <option value="deportes">Deportes</option>
              <option value="politica">Política</option>
              <option value="entretenimiento">Entretenimiento</option>
              <option value="economia">Economía</option>
              <option value="salud">Salud</option>
              <option value="ciencia">Ciencia</option>
              <option value="internacional">Internacional</option>
            </select>
          </div>
        </div>

        {/* Editor de texto enriquecido */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contenido de la Noticia *
          </label>
          <RichTextEditor
            content={formData.content}
            onChange={handleContentChange}
            placeholder="Escribe el contenido de tu noticia aquí. Puedes usar títulos, listas, imágenes (arrastra y suelta), y más..."
          />
          <p className="mt-2 text-xs text-gray-500">
            💡 Tip: Arrastra imágenes directamente al editor o usa el botón 📷 para insertarlas
          </p>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => {
              if (confirm('¿Estás seguro de que quieres cancelar? Se perderán todos los cambios.')) {
                setFormData({
                  title: '',
                  author: '',
                  category: '',
                  content: '',
                  summary: '',
                })
              }
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Guardando...' : 'Publicar Noticia'}
          </button>
        </div>
      </form>
        </div>
      </div>
    </div>
  )
}

export default NewsForm

