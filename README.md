# Anchimallén-Koo · Web App

Web app estática y liviana (HTML, CSS y JavaScript puro, sin paso de build) diseñada como reemplazo del sitio en Canva para la cervecería artesanal y food truck **Anchimallén-Koo — Agua de Duende** (Puerto Fuy & Neltume, Región de Los Ríos).

Pensada para cargar rápido en zonas de baja señal móvil, con una experiencia simple desde el celular.

## Estructura de carpetas

```text
anchimallen-koo/
├── index.html                    # Estructura principal y las 3 vistas de la app
├── README.md                     # Documentación y guía de edición
├── css/
│   └── styles.css                # Estilos responsive (mobile-first) e identidad de marca
├── js/
│   ├── data.js                   # Archivo único de configuración editable
│   └── app.js                    # Navegación, horarios en vivo, mapa Leaflet y WhatsApp
└── assets/
    └── img/
        ├── logo-240.png          # Logo optimizado usado en la web (48 KB)
        └── logo-anchimallen.png  # Logo original en alta resolución (respaldo)
```

## Funcionalidades actuales

1. **Inicio / Hub**
   - Estado en vivo (**Abierto / Cerrado**) según la hora de Chile (`America/Santiago`).
   - Selector de temporada (**Modo Verano** / **Modo Invierno**) con detección automática por fecha.
   - Accesos rápidos a **Cervezas & Pre-pedido**, **Carta del Foodtruck** y **Cómo llegar**.
   - **Mapa interactivo con Leaflet** (sin API key):
     - Vista **Satelital** por defecto (*Esri World Imagery* + etiquetas).
     - Vista **Calles (liviano)** (*OpenStreetMap*) para conexiones lentas.
     - Botón **Ver ambos** que encuadra los 2 pines unidos por una línea referencial (~110 m).
     - Enlaces directos a **Google Maps**, **Waze** y copia rápida de coordenadas.
2. **Catálogo de Cervezas + Pre-pedido**
   - Variedades base (**Rubia Lager**, **Ámbar**, **Negra Porter** y **Pack Degustación Sur**).
   - Selector de cantidades por formato y modalidad de entrega.
   - Botón **Pedir / Consultar por WhatsApp** que abre `wa.me/56947334188` con el resumen listo para enviar.
3. **Carta del Foodtruck**
   - Aviso destacado: **"Solo venta presencial — a pasos de nuestra cervecería"** con acceso directo al pin #2 del mapa.
   - Carta organizada por categorías con precios y medios de pago.

## Ubicaciones configuradas

| Pin | Lugar | Coordenadas | Google Maps |
| --- | --- | --- | --- |
| 1 | **Cervecería Anchimallén-Koo** | `-39.872448, -71.8916098` | [Ver pin oficial](https://maps.app.goo.gl/mysHQdsvpKsmWyR98) |
| 2 | **Anchimallen_koo food truck** *(referencial)* | `-39.872972, -71.890500` | [Ver ubicación referencial](https://maps.app.goo.gl/eoFxZkiDhWB8EM2V6) |

## Cómo ejecutar localmente

- **Opción rápida:** abre `index.html` haciendo doble clic desde el Explorador de archivos.
- **Servidor local (recomendado para probar en celular en el mismo Wi-Fi):**
  ```powershell
  python -m http.server 8000
  ```
  O con Node.js:
  ```powershell
  npx serve .
  ```
  Luego abre `http://localhost:8000` en tu navegador.

## Cómo editar contenido

Todo el contenido editable está centralizado en `js/data.js`:

- **`marca`**: nombre, lema (`Agua de Duende`), WhatsApp (`56947334188`), correo (`anchimallenkoo2021@gmail.com`), Instagram (`@anchimallen_koo`) y medios de pago.
- **`temporadaConfig`**: `"auto"` (detecta verano/invierno según fecha en Chile), `"verano"` o `"invierno"`.
- **`temporadas`**: días y horarios de atención de cada temporada.
- **`ubicaciones`**: coordenadas `lat`/`lng`, textos y enlaces de Google Maps para ambos pines.
- **`cervezas`**, **`modalidadesEntrega`** y **`foodtruck`**: variedades, formatos, delivery, platos y precios en CLP.

## Pendientes por confirmar

- Listado definitivo de cervezas, formatos y precios en CLP.
- Modalidades, cobertura y valores de delivery / envíos.
- Carta definitiva y precios del **Foodtruck**.
- Horarios oficiales definitivos de Verano e Invierno.
- Pin oficial en Google Maps de `Anchimallen_koo food truck` (actualmente referencial).
- *(Opcional)* Lista de cabañas/emprendimientos aliados si se decide retomar una sección de red local.

## Publicación

Al ser un sitio 100% estático, puede publicarse gratis y sin configuración compleja en **GitHub Pages**, **Cloudflare Pages**, **Netlify** o **Vercel** apuntando a la raíz del repositorio.
