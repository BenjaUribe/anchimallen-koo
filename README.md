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
│   ├── data.js                   # Configuración base y respaldo offline (horarios, mapa, catálogo)
│   └── app.js                    # Navegación, horarios en vivo, mapa Leaflet, Google Sheets y WhatsApp
└── assets/
    └── img/
        ├── logo-240.png          # Logo optimizado usado en la web (48 KB)
        ├── logo-anchimallen.png  # Logo original en alta resolución (respaldo)
        └── cerveza-galeria-*.jpg # Fotos de cerveza para la galería del catálogo
```

## Funcionalidades actuales

1. **Inicio / Hub**
   - Estado en vivo (**Abierto / Cerrado**) del Galpón Gastronómico según la hora de Chile (`America/Santiago`).
   - Selector de temporada con detección automática: **Temporada Alta** (_Enero, Febrero, Marzo y Julio_: `11:30 – 00:00`) y **Resto del año** (`12:00 – 22:00`).
   - Accesos rápidos a **Cervezas & Pre-pedido**, **Carta del Foodtruck** y **Cómo llegar**.
   - **Mapa interactivo con Leaflet** (sin API key):
     - Vista **Satelital** por defecto (_Esri World Imagery_ + etiquetas).
     - Vista **Calles (liviano)** (_OpenStreetMap_) para conexiones lentas.
     - Botón **Ver ambos** que encuadra los 2 pines unidos por una línea referencial (~110 m).
     - Enlaces directos a **Google Maps**, **Waze** y copia rápida de coordenadas.
2. **Catálogo de Cervezas + Pre-pedido**
   - 4 variedades oficiales: **Rubia (4,5°)**, **Ámbar (5,0°)**, **Ámbar Miel (5,0°)** y **Porter Negra (5,8°)**.
   - Galería adaptable con fotos de las cervezas servidas y del proceso en el Galpón Gastronómico.
   - Formatos **para llevar** con precios oficiales: Botella 330 cc (`$3.000`), Caja 4 × 330 cc (`$10.000`), Growler 1 L (`$10.000`) y Growler 1,9 L (`$15.000`).
   - Bloque **para servir en local**: Chop 330 cc (`$3.000`), Chop 590 cc (`$4.000`), Vaso 645 cc (`$5.000`), Pitcher 1,7 L (`$10.000`) y Dispensador 3 L (`$20.000`).
   - **Delivery** (Dom–Jue `20:00–00:00` · Vie–Sáb `20:00–02:00`): gratis en Puerto Fuy y extendido hasta Choshuenco (`+$3.000` sumado automáticamente al total).
   - Botón **Pedir / Consultar por WhatsApp** que abre `wa.me/56947334188` con el resumen listo para enviar.
3. **Carta del Foodtruck**
   - Aviso destacado: **"Solo venta presencial — a pasos de nuestra cervecería"** con acceso directo al pin #2 del mapa.
   - Horario oficial: `14:00 – 00:00 hrs` en Enero, Febrero, Marzo, vacaciones de invierno, 18 de septiembre y fines de semana largos.
   - Aviso de compra de cerveza en el **Punto de Venta (Galpón Gastronómico)** para retirar y consumir tanto en el Food Truck como en el Punto de Venta.
   - Listado completo de comidas, pizzas, fajitas, sushi al paso y bebestibles **sin precios publicados** (con aviso para consultar valores directamente en el local).

## Ubicaciones configuradas

| Pin | Lugar                          | Coordenadas                | Google Maps                                                                                                                                                                                                    |
| --- | ------------------------------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Cervecería Anchimallén-Koo** | `-39.871980, -71.891154`   | [Ver pin oficial](https://maps.app.goo.gl/mysHQdsvpKsmWyR98)                                                                                                                                                   |
| 2   | **Anchimallen_koo food truck** | `-39.8730407, -71.8904991` | [Ver pin oficial](https://www.google.com/maps/place/Anchimallen_koo+food+truck/@-39.8730407,-71.8911442,147m/data=!3m2!1e3!4b1!4m6!3m5!1s0x96115500110e0d7b:0x7292aa1efe5750f9!8m2!3d-39.8730407!4d-71.8904991!16s%2Fg%2F11_19_s260) |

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

Los precios de cervezas, formatos para servir y la carta del Food Truck se actualizan desde **Google Sheets** (ver sección siguiente). La configuración general y respaldo local está en `js/data.js`:

- **`googleSheetsApiUrl`**: URL `/exec` del Google Apps Script de solo lectura.
- **`marca`**: nombre, lema (`Agua de Duende`), WhatsApp principal (`56947334188`), segundo WhatsApp (`56997846528`), correo (`anchimallenkoo2021@gmail.com`), Instagram (`@anchimallen_koo`) y medios de pago.
- **`temporadaConfig`**: `"auto"` (detecta Temporada Alta en Ene–Mar y Jul, o Resto del año según fecha en Chile), `"alta"` o `"regular"`.
- **`temporadas`**: días y horarios de atención de cada temporada.
- **`ubicaciones`**: coordenadas `lat`/`lng`, textos y enlaces de Google Maps para ambos pines.
- **`cervezas`**, **`formatosParaServir`**, **`modalidadesEntrega`** y **`foodtruck`**: valores de respaldo si el usuario abre la web sin señal antes de la primera sincronización con Google Sheets.

## Conectar con Google Sheets (Apps Script · solo lectura)

Para que la clienta actualice precios de cervezas, formatos para servir y la carta del Food Truck editando manualmente su hoja de cálculo:

1. Crea 3 pestañas en Google Sheets con los encabezados indicados al inicio de `docs/google-apps-script.gs`: `Cervezas`, `Para_Servir` y `Foodtruck`.
2. Ve a **Extensiones → Apps Script**, pega todo el contenido de `docs/google-apps-script.gs` (solo lectura) y guarda (`Ctrl + S`).
3. Haz clic en **Implementar → Nueva implementación → Aplicación web**:
   - **Ejecutar como:** Yo
   - **Quién tiene acceso:** Cualquier persona
4. Copia la URL que termina en `/exec` y pégala en `googleSheetsApiUrl` dentro de `js/data.js`.

La web guarda una copia en caché local (`localStorage`) y usa `js/data.js` como respaldo, por lo que sigue cargando al instante incluso con mala señal.

## Pendientes por confirmar

- _(Opcional)_ Lista de cabañas/emprendimientos aliados si se decide retomar una sección de red local.
