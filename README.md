# Martha Mamani · Parque del Recuerdo

Página de asesoría funeraria con catálogo de servicios, galería de nueve camposantos, cotizador referencial y contacto por WhatsApp. El asistente responde preguntas frecuentes en el navegador.

## Vista local

Abre `index.html` en el navegador. La página usa HTML, CSS y JavaScript y funciona sin instalación.

## Publicar en GitHub Pages

1. Coloca `index.html`, `styles.css`, `app.js`, la carpeta `assets/`, `.nojekyll`, `.gitignore` y este `README.md` en la raíz del repositorio del sitio.
2. En **Settings → Pages**, elige **Deploy from a branch**.
3. Selecciona la rama que contiene los archivos (por ejemplo, `main`), elige **/(root)** y haz clic en **Save**.
4. Cuando termine el despliegue, abre el enlace que aparece en **Pages**. [Documentación de publicación de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Actualizar el contenido

- Edita los servicios, las sedes, las preguntas frecuentes y los enlaces de contacto en `index.html`.
- Edita los precios base y los factores por categoría en `setupQuote` dentro de `app.js`. El factor de cada sede está en su opción del selector, en el atributo `data-factor`.
- Las cifras del cotizador son referenciales. El formulario prepara el mensaje y la persona visitante confirma el envío desde WhatsApp.
