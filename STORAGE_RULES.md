# Reglas de Firebase Storage

Para que la aplicación pueda subir imágenes a Firebase Storage, necesitas configurar las reglas de seguridad en la consola de Firebase.

## Configuración de Reglas

1. Ve a la [Consola de Firebase](https://console.firebase.google.com/)
2. Selecciona tu proyecto "prodik-news"
3. Ve a **Storage** en el menú lateral
4. Haz clic en la pestaña **Rules**
5. Reemplaza las reglas con el siguiente código:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Permitir lectura de todas las imágenes en news-resources
    match /news-resources/{allPaths=**} {
      allow read: if true;
      allow write: if true; // Temporalmente permitir escritura sin autenticación
    }
    
    // Para producción, usa estas reglas más seguras:
    // match /news-resources/{allPaths=**} {
    //   allow read: if true;
    //   allow write: if request.auth != null; // Solo usuarios autenticados pueden escribir
    // }
  }
}
```

## Nota de Seguridad

Las reglas mostradas arriba permiten que **cualquiera** pueda leer y escribir en `news-resources`. Esto es útil para desarrollo, pero para producción deberías:

1. Implementar autenticación de Firebase
2. Cambiar las reglas para requerir autenticación:
   ```javascript
   allow write: if request.auth != null;
   ```

## Verificar la Configuración

Después de actualizar las reglas:
1. Haz clic en **Publish** para guardar los cambios
2. Espera unos segundos para que las reglas se propaguen
3. Intenta subir una imagen nuevamente en la aplicación

