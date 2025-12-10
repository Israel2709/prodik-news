import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { ref as dbRef, push as dbPush, set as dbSet, get, onValue } from 'firebase/database'
import { storage, database } from '../firebase/config'

/**
 * Sube una imagen a Firebase Storage
 * @param {File} file - Archivo de imagen
 * @param {string} newsId - ID de la noticia (opcional, se genera si no se proporciona)
 * @returns {Promise<string>} URL de descarga de la imagen
 */
export const uploadImageToStorage = async (file, newsId = null) => {
  try {
    // Validar que el archivo existe
    if (!file) {
      throw new Error('No se proporcionó un archivo válido')
    }

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      throw new Error('El archivo debe ser una imagen')
    }

    // Generar nombre único para la imagen
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    // Limpiar el nombre del archivo para evitar caracteres especiales
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const fileName = `${timestamp}_${randomString}_${cleanFileName}`
    
    // Crear referencia en la carpeta news-resources
    const storageRef = ref(storage, `news-resources/${fileName}`)
    
    console.log('Subiendo imagen a:', `news-resources/${fileName}`)
    
    // Subir el archivo
    const snapshot = await uploadBytes(storageRef, file)
    
    console.log('Imagen subida exitosamente:', snapshot.ref.fullPath)
    
    // Obtener la URL de descarga
    const downloadURL = await getDownloadURL(snapshot.ref)
    
    return downloadURL
  } catch (error) {
    console.error('Error al subir imagen:', error)
    console.error('Detalles del error:', {
      code: error.code,
      message: error.message,
      serverResponse: error.serverResponse
    })
    
    // Proporcionar mensaje más descriptivo
    if (error.code === 'storage/unauthorized') {
      throw new Error('No tienes permisos para subir imágenes. Verifica las reglas de seguridad de Firebase Storage.')
    } else if (error.code === 'storage/unknown') {
      throw new Error('Error desconocido al subir la imagen. Verifica que Firebase Storage esté configurado correctamente y que las reglas de seguridad permitan la escritura.')
    }
    
    throw error
  }
}

/**
 * Convierte una imagen base64 a File
 * @param {string} dataURL - URL de datos base64
 * @param {string} filename - Nombre del archivo
 * @returns {File} Objeto File
 */
export const dataURLtoFile = (dataURL, filename) => {
  const arr = dataURL.split(',')
  const mime = arr[0].match(/:(.*?);/)[1]
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  
  return new File([u8arr], filename, { type: mime })
}

/**
 * Extrae todas las imágenes base64 de un HTML y las reemplaza con URLs de Firebase
 * @param {string} htmlContent - Contenido HTML con imágenes base64
 * @returns {Promise<string>} HTML con URLs de Firebase
 */
export const replaceBase64ImagesWithFirebase = async (htmlContent) => {
  // Crear un elemento temporal para parsear el HTML
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = htmlContent
  
  // Buscar todas las imágenes
  const images = tempDiv.querySelectorAll('img')
  const imagePromises = []
  
  images.forEach((img, index) => {
    const src = img.getAttribute('src')
    
    // Si la imagen es base64 (data:image), subirla a Firebase
    if (src && src.startsWith('data:image')) {
      const promise = (async () => {
        try {
          // Convertir base64 a File
          const file = dataURLtoFile(src, `image_${index}.png`)
          
          // Subir a Firebase Storage
          const firebaseURL = await uploadImageToStorage(file)
          
          // Reemplazar el src
          img.setAttribute('src', firebaseURL)
        } catch (error) {
          console.error(`Error al subir imagen ${index}:`, error)
          // Mantener la imagen base64 si falla la subida
        }
      })()
      
      imagePromises.push(promise)
    }
  })
  
  // Esperar a que todas las imágenes se suban
  await Promise.all(imagePromises)
  
  // Devolver el HTML actualizado
  return tempDiv.innerHTML
}

/**
 * Crea una nueva noticia en Firebase
 * @param {Object} newsData - Datos de la noticia
 * @param {string} newsData.title - Título de la noticia
 * @param {string} newsData.author - Autor de la noticia
 * @param {string} newsData.category - Categoría de la noticia
 * @param {string} newsData.content - Contenido HTML de la noticia
 * @param {string} newsData.summary - Resumen de la noticia (opcional)
 * @returns {Promise<string>} ID de la noticia creada
 */
export const createNews = async (newsData) => {
  try {
    // Primero, reemplazar imágenes base64 con URLs de Firebase
    let processedContent = newsData.content
    
    if (newsData.content) {
      processedContent = await replaceBase64ImagesWithFirebase(newsData.content)
    }
    
    // Crear referencia en el nodo 'news'
    const newsRef = dbPush(dbRef(database, 'news'))
    const newsId = newsRef.key
    
    // Preparar los datos de la noticia
    const newsToSave = {
      title: newsData.title,
      author: newsData.author,
      category: newsData.category,
      content: processedContent,
      summary: newsData.summary || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    
    // Guardar en Realtime Database
    await dbSet(newsRef, newsToSave)
    
    return newsId
  } catch (error) {
    console.error('Error al crear noticia:', error)
    throw error
  }
}

/**
 * Obtiene todas las noticias de Firebase
 * @returns {Promise<Array>} Array de noticias con sus IDs
 */
export const getAllNews = async () => {
  try {
    const newsRef = dbRef(database, 'news')
    const snapshot = await get(newsRef)
    
    if (snapshot.exists()) {
      const newsData = snapshot.val()
      // Convertir el objeto a un array con IDs
      return Object.keys(newsData).map(id => ({
        id,
        ...newsData[id]
      })).sort((a, b) => {
        // Ordenar por fecha de creación (más recientes primero)
        return new Date(b.createdAt) - new Date(a.createdAt)
      })
    }
    
    return []
  } catch (error) {
    console.error('Error al obtener noticias:', error)
    throw error
  }
}

/**
 * Escucha cambios en tiempo real en las noticias
 * @param {Function} callback - Función que se ejecuta cuando hay cambios
 * @returns {Function} Función para desuscribirse
 */
export const subscribeToNews = (callback) => {
  const newsRef = dbRef(database, 'news')
  
  const unsubscribe = onValue(newsRef, (snapshot) => {
    if (snapshot.exists()) {
      const newsData = snapshot.val()
      const newsArray = Object.keys(newsData).map(id => ({
        id,
        ...newsData[id]
      })).sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt)
      })
      callback(newsArray)
    } else {
      callback([])
    }
  })
  
  return unsubscribe
}

/**
 * Obtiene una noticia específica por ID
 * @param {string} newsId - ID de la noticia
 * @returns {Promise<Object|null>} Datos de la noticia o null si no existe
 */
export const getNewsById = async (newsId) => {
  try {
    const newsRef = dbRef(database, `news/${newsId}`)
    const snapshot = await get(newsRef)
    
    if (snapshot.exists()) {
      return {
        id: newsId,
        ...snapshot.val()
      }
    }
    
    return null
  } catch (error) {
    console.error('Error al obtener noticia:', error)
    throw error
  }
}

/**
 * Extrae la primera imagen de un contenido HTML
 * @param {string} htmlContent - Contenido HTML
 * @returns {string|null} URL de la primera imagen o null
 */
export const extractFirstImage = (htmlContent) => {
  if (!htmlContent) return null
  
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = htmlContent
  const firstImg = tempDiv.querySelector('img')
  
  return firstImg ? firstImg.getAttribute('src') : null
}

/**
 * Convierte HTML a texto plano (para preview)
 * @param {string} htmlContent - Contenido HTML
 * @param {number} maxLength - Longitud máxima del texto
 * @returns {string} Texto plano truncado
 */
export const htmlToText = (htmlContent, maxLength = 150) => {
  if (!htmlContent) return ''
  
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = htmlContent
  let text = tempDiv.textContent || tempDiv.innerText || ''
  
  // Limpiar espacios múltiples
  text = text.replace(/\s+/g, ' ').trim()
  
  // Truncar si es muy largo
  if (text.length > maxLength) {
    text = text.substring(0, maxLength) + '...'
  }
  
  return text
}

/**
 * Agrega o quita una reacción a una noticia
 * @param {string} newsId - ID de la noticia
 * @param {string} userId - ID del usuario (por ahora usaremos un identificador simple)
 * @returns {Promise<number>} Nuevo conteo de reacciones
 */
export const toggleReaction = async (newsId, userId = 'anonymous') => {
  try {
    const reactionsRef = dbRef(database, `news/${newsId}/reactions/${userId}`)
    const reactionSnapshot = await get(reactionsRef)
    
    if (reactionSnapshot.exists()) {
      // Si ya existe, eliminar la reacción
      await dbSet(reactionsRef, null)
    } else {
      // Si no existe, agregar la reacción
      await dbSet(reactionsRef, {
        userId,
        createdAt: new Date().toISOString()
      })
    }
    
    // Obtener el nuevo conteo
    const allReactionsRef = dbRef(database, `news/${newsId}/reactions`)
    const allReactionsSnapshot = await get(allReactionsRef)
    
    return allReactionsSnapshot.exists() ? Object.keys(allReactionsSnapshot.val()).length : 0
  } catch (error) {
    console.error('Error al manejar reacción:', error)
    throw error
  }
}

/**
 * Obtiene el conteo de reacciones de una noticia
 * @param {string} newsId - ID de la noticia
 * @returns {Promise<number>} Conteo de reacciones
 */
export const getReactionCount = async (newsId) => {
  try {
    const reactionsRef = dbRef(database, `news/${newsId}/reactions`)
    const snapshot = await get(reactionsRef)
    
    return snapshot.exists() ? Object.keys(snapshot.val()).length : 0
  } catch (error) {
    console.error('Error al obtener conteo de reacciones:', error)
    return 0
  }
}

/**
 * Verifica si un usuario ya reaccionó a una noticia
 * @param {string} newsId - ID de la noticia
 * @param {string} userId - ID del usuario
 * @returns {Promise<boolean>} true si el usuario ya reaccionó
 */
export const hasUserReacted = async (newsId, userId = 'anonymous') => {
  try {
    const reactionRef = dbRef(database, `news/${newsId}/reactions/${userId}`)
    const snapshot = await get(reactionRef)
    return snapshot.exists()
  } catch (error) {
    console.error('Error al verificar reacción:', error)
    return false
  }
}

/**
 * Escucha cambios en tiempo real en las reacciones de una noticia
 * @param {string} newsId - ID de la noticia
 * @param {Function} callback - Función que se ejecuta cuando hay cambios
 * @returns {Function} Función para desuscribirse
 */
export const subscribeToReactions = (newsId, callback) => {
  const reactionsRef = dbRef(database, `news/${newsId}/reactions`)
  
  const unsubscribe = onValue(reactionsRef, (snapshot) => {
    const count = snapshot.exists() ? Object.keys(snapshot.val()).length : 0
    callback(count)
  })
  
  return unsubscribe
}

/**
 * Agrega un comentario a una noticia
 * @param {string} newsId - ID de la noticia
 * @param {string} author - Nombre del autor del comentario
 * @param {string} content - Contenido del comentario
 * @returns {Promise<string>} ID del comentario creado
 */
export const addComment = async (newsId, author, content) => {
  try {
    if (!author.trim() || !content.trim()) {
      throw new Error('El autor y el contenido son requeridos')
    }
    
    const commentsRef = dbPush(dbRef(database, `news/${newsId}/comments`))
    const commentId = commentsRef.key
    
    const commentData = {
      author: author.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    }
    
    await dbSet(commentsRef, commentData)
    
    return commentId
  } catch (error) {
    console.error('Error al agregar comentario:', error)
    throw error
  }
}

/**
 * Obtiene todos los comentarios de una noticia
 * @param {string} newsId - ID de la noticia
 * @returns {Promise<Array>} Array de comentarios
 */
export const getComments = async (newsId) => {
  try {
    const commentsRef = dbRef(database, `news/${newsId}/comments`)
    const snapshot = await get(commentsRef)
    
    if (snapshot.exists()) {
      const commentsData = snapshot.val()
      return Object.keys(commentsData).map(id => ({
        id,
        ...commentsData[id]
      })).sort((a, b) => {
        return new Date(a.createdAt) - new Date(b.createdAt)
      })
    }
    
    return []
  } catch (error) {
    console.error('Error al obtener comentarios:', error)
    return []
  }
}

/**
 * Escucha cambios en tiempo real en los comentarios de una noticia
 * @param {string} newsId - ID de la noticia
 * @param {Function} callback - Función que se ejecuta cuando hay cambios
 * @returns {Function} Función para desuscribirse
 */
export const subscribeToComments = (newsId, callback) => {
  const commentsRef = dbRef(database, `news/${newsId}/comments`)
  
  const unsubscribe = onValue(commentsRef, (snapshot) => {
    if (snapshot.exists()) {
      const commentsData = snapshot.val()
      const commentsArray = Object.keys(commentsData).map(id => ({
        id,
        ...commentsData[id]
      })).sort((a, b) => {
        return new Date(a.createdAt) - new Date(b.createdAt)
      })
      callback(commentsArray)
    } else {
      callback([])
    }
  })
  
  return unsubscribe
}
