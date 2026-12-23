/**
 * Configuración central de Anchimallén-Koo
 * Edita este archivo para actualizar horarios, temporada, precios, carta y delivery
 * sin tocar el diseño ni la lógica de la aplicación.
 */
window.ANCHIMALLEN_DATA = {
  /**
   * URL de la Aplicación Web de Google Apps Script (termina en /exec).
   * Déjala vacía ("") para usar solo los datos locales de este archivo.
   * Ver código e instrucciones en docs/google-apps-script.gs
   */
  googleSheetsApiUrl: "https://script.google.com/macros/s/AKfycbxwzzzuYiK5yVGUuPEvLnttvJZrTetT-Lpm-I4ZtQcZH3ysG6oYWc6eajoTAfCTK_Hi/exec",

  marca: {
    nombre: "Anchimallén-Koo",
    lema: "Agua de Duende",
    subtitulo: "Cerveza Artesanal · Puerto Fuy",
    ubicacionCorta: "Galpón Gastronómico · Camino Internacional s/n, Puerto Fuy",
    historiaCorta:
      "Con más de 3 años de trayectoria como cerveceros artesanales, elaboramos nuestra cerveza con agua de vertiente natural y la mejor calidad en insumos y lúpulos.",
    whatsappNumero: "56947334188", // Contacto principal (sin + ni espacios)
    telefonoVisible: "+56 9 4733 4188",
    whatsappSecundario: "56997846528", // Segundo número de contacto
    telefonoSecundarioVisible: "+56 9 9784 6528",
    email: "anchimallenkoo2021@gmail.com",
    instagram: "https://www.instagram.com/anchimallen_koo/",
    instagramHandle: "@anchimallen_koo",
    mediosDePago: ["Efectivo", "Débito / Crédito"]
  },

  /**
   * Control de temporada del Punto de Venta (Galpón Gastronómico):
   * - "auto": detecta Temporada Alta (Enero, Febrero, Marzo y Julio) o Resto del año según fecha en Chile.
   * - "alta": fuerza Temporada Alta.
   * - "regular": fuerza Resto del año.
   */
  temporadaConfig: "auto",

  temporadas: {
    alta: {
      id: "alta",
      etiqueta: "Temporada Alta",
      periodo: "Enero, Febrero, Marzo y Julio",
      meses: [1, 2, 3, 7],
      nota: "Galpón Gastronómico abierto todos los días en horario extendido. Food Truck activo de 14:00 a 00:00 hrs.",
      horarios: {
        // 0 = Domingo, 1 = Lunes ... 6 = Sábado. "24:00" = medianoche (00:00).
        0: { abre: "11:30", cierra: "24:00" },
        1: { abre: "11:30", cierra: "24:00" },
        2: { abre: "11:30", cierra: "24:00" },
        3: { abre: "11:30", cierra: "24:00" },
        4: { abre: "11:30", cierra: "24:00" },
        5: { abre: "11:30", cierra: "24:00" },
        6: { abre: "11:30", cierra: "24:00" }
      },
      resumenHorario: "Galpón Gastronómico: Todos los días 11:30 – 00:00 hrs",
      foodtruckActivo: true
    },
    regular: {
      id: "regular",
      etiqueta: "Resto del año",
      periodo: "Abril–Junio y Agosto–Diciembre",
      meses: [4, 5, 6, 8, 9, 10, 11, 12],
      nota: "Galpón Gastronómico abierto todos los días. Food Truck abre solo en feriados, fines de semana largos y 18 de septiembre (14:00 a 00:00 hrs).",
      horarios: {
        0: { abre: "12:00", cierra: "22:00" },
        1: { abre: "12:00", cierra: "22:00" },
        2: { abre: "12:00", cierra: "22:00" },
        3: { abre: "12:00", cierra: "22:00" },
        4: { abre: "12:00", cierra: "22:00" },
        5: { abre: "12:00", cierra: "22:00" },
        6: { abre: "12:00", cierra: "22:00" }
      },
      resumenHorario: "Galpón Gastronómico: Todos los días 12:00 – 22:00 hrs",
      foodtruckActivo: false
    }
  },

  /**
   * Dos pines principales para el mapa interactivo (Leaflet satelital/calles) y enlaces a Google Maps / Waze
   */
  ubicaciones: [
    {
      id: "venta",
      tipo: "Punto de Venta",
      nombre: "Galpón Gastronómico · Anchimallén-Koo",
      badge: "Para servir, llevar y retiros",
      direccion: "Galpón Gastronómico · Camino Internacional Puerto Fuy s/n",
      referencia: "Punto de venta oficial. Temporada alta (Ene–Mar y Jul) 11:30–00:00 · Resto del año 12:00–22:00.",
      distanciaNota: "A ~110 metros (1–2 min caminando) de Anchimallen_koo food truck.",
      lat: -39.871980,
      lng: -71.891154,
      googleMapsUrl: "https://maps.app.goo.gl/mysHQdsvpKsmWyR98"
    },
    {
      id: "foodtruck",
      tipo: "Food Truck",
      nombre: "Anchimallen_koo food truck",
      badge: "Solo venta presencial",
      direccion: "A pasos de nuestra cervecería, Puerto Fuy",
      referencia: "La cerveza se compra y retira en el Galpón Gastronómico. Atiende 14:00–00:00 hrs en Ene–Mar, vacaciones de invierno, 18 de septiembre y fines de semana largos.",
      distanciaNota: "A ~110 metros (1–2 min caminando) desde el Galpón Gastronómico.",
      lat: -39.8730407,
      lng: -71.8904991,
      googleMapsUrl: "https://www.google.com/maps/place/Anchimallen_koo+food+truck/@-39.8730407,-71.8911442,147m/data=!3m2!1e3!4b1!4m6!3m5!1s0x96115500110e0d7b:0x7292aa1efe5750f9!8m2!3d-39.8730407!4d-71.8904991!16s%2Fg%2F11_19_s260"
    }
  ],

  /**
   * 4 Variedades oficiales de Cerveza (Formatos PARA LLEVAR / Pre-pedido)
   * Precios reales en pesos chilenos (CLP).
   */
  cervezas: [
    {
      id: "rubia",
      nombre: "Rubia",
      estilo: "Lager Artesanal",
      imagen: "assets/img/cerveza-rubia-180.png",
      colorHex: "#E8A322",
      colorBorde: "#B8780E",
      abv: "4,5°",
      descripcion: "Preparada con los mejores granos para una sensación fresca y liviana. Muy elegida especialmente en verano.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc (individual)", precio: 3000 },
        { id: "caja-4", etiqueta: "Caja 4 botellas × 330 cc", precio: 10000 },
        { id: "growler-1l", etiqueta: "Growler 1 L", precio: 10000 },
        { id: "growler-19l", etiqueta: "Growler 1,9 L", precio: 15000 }
      ]
    },
    {
      id: "ambar",
      nombre: "Ámbar",
      estilo: "Amber Ale",
      imagen: "assets/img/cerveza-ambar-180.png",
      colorHex: "#C75A16",
      colorBorde: "#8E3A0A",
      abv: "5,0°",
      descripcion: "Nuestra cerveza ámbar es la favorita de todos: equilibrada, con carácter y perfecta para conocer nuestra planta.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc (individual)", precio: 3000 },
        { id: "caja-4", etiqueta: "Caja 4 botellas × 330 cc", precio: 10000 },
        { id: "growler-1l", etiqueta: "Growler 1 L", precio: 10000 },
        { id: "growler-19l", etiqueta: "Growler 1,9 L", precio: 15000 }
      ]
    },
    {
      id: "ambar-miel",
      nombre: "Ámbar Miel",
      estilo: "Honey Amber",
      imagen: "assets/img/cerveza-ambar-180.png",
      colorHex: "#D98A1A",
      colorBorde: "#9C5E0B",
      abv: "5,0°",
      destacada: "Con toque de miel",
      descripcion: "Base ámbar suave y aromática con un delicado toque de miel natural del sur, de final redondo y fácil de tomar.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc (individual)", precio: 3000 },
        { id: "caja-4", etiqueta: "Caja 4 botellas × 330 cc", precio: 10000 },
        { id: "growler-1l", etiqueta: "Growler 1 L", precio: 10000 },
        { id: "growler-19l", etiqueta: "Growler 1,9 L", precio: 15000 }
      ]
    },
    {
      id: "porter",
      nombre: "Porter (Negra)",
      estilo: "Negra Porter",
      imagen: "assets/img/cerveza-porter-180.png",
      colorHex: "#2E1C12",
      colorBorde: "#170D08",
      abv: "5,8°",
      descripcion: "Cerveza negra muy intensa, no muy amarga pero con mucho cuerpo. La más elegida para los días fríos.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc (individual)", precio: 3000 },
        { id: "caja-4", etiqueta: "Caja 4 botellas × 330 cc", precio: 10000 },
        { id: "growler-1l", etiqueta: "Growler 1 L", precio: 10000 },
        { id: "growler-19l", etiqueta: "Growler 1,9 L", precio: 15000 }
      ]
    }
  ],

  /**
   * Formatos PARA SERVIR en local (Galpón Gastronómico)
   */
  formatosParaServir: [
    { id: "chop-330", nombre: "Chop 330 cc", precio: 3000, nota: "Individual" },
    { id: "chop-590", nombre: "Chop 590 cc", precio: 4000, nota: "Grande" },
    { id: "vaso-645", nombre: "Vaso 645 cc", precio: 5000, nota: "Extra grande" },
    { id: "pitcher-17l", nombre: "Pitcher 1,7 L", precio: 10000, nota: "Para compartir" },
    { id: "dispensador-3l", nombre: "Dispensador 3 L", precio: 20000, nota: "Para mesa / grupo" }
  ],

  /**
   * Modalidades de entrega y horarios reales de delivery
   */
  deliveryHorarioTexto: "Dom a Jue 20:00–00:00 hrs · Vie y Sáb 20:00–02:00 hrs",
  modalidadesEntrega: [
    {
      id: "retiro",
      etiqueta: "Retiro en Galpón Gastronómico (Puerto Fuy)",
      detalle: "Gratis · En horario de atención del punto de venta",
      recargo: 0
    },
    {
      id: "delivery-puerto-fuy",
      etiqueta: "Delivery en Puerto Fuy (Gratis)",
      detalle: "Sin recargo · Dom–Jue 20:00–00:00 · Vie–Sáb 20:00–02:00",
      recargo: 0
    },
    {
      id: "delivery-choshuenco",
      etiqueta: "Delivery extendido hasta Choshuenco (+$3.000)",
      detalle: "Recargo $3.000 · Dom–Jue 20:00–00:00 · Vie–Sáb 20:00–02:00",
      recargo: 3000
    }
  ],

  /**
   * Carta del Foodtruck (Solo venta presencial, sin precios publicados)
   * Los valores deben consultarse directamente en el local.
   */
  foodtruck: {
    avisoTitulo: "Solo venta presencial — a pasos de nuestra cervecería",
    avisoDetalle: "No realizamos delivery de comida. Ven directo a Anchimallen_koo food truck en Puerto Fuy.",
    avisoCervezaTitulo: "Compra de cerveza solo en el Punto de Venta",
    avisoCervezaDetalle: "El Food Truck no vende cerveza directamente. Debes comprarla en el Punto de Venta (Galpón Gastronómico) e ir a retirarla para consumirla tanto en el Food Truck como en el mismo Punto de Venta.",
    horarioTemporada: "Atiende de 14:00 a 00:00 hrs solo en Enero, Febrero, Marzo, vacaciones de invierno, 18 de septiembre y feriados / fines de semana largos.",
    avisoPrecios: "Esta carta es solo informativa. Todos los valores deben ser consultados directamente en el local.",
    categorias: [
      {
        nombre: "Sándwiches, Completos & Burgers",
        items: [
          { nombre: "Completo Italiano", descripcion: "" },
          { nombre: "Ass Italiano", descripcion: "" },
          { nombre: "Churrasco Italiano", descripcion: "Tomate y palta." },
          { nombre: "Barros Luco", descripcion: "" },
          { nombre: "Ave Mayo", descripcion: "" },
          {
            nombre: "Hamburguesa Casera",
            descripcion: "Italiana (tomate y palta) o Completa (queso cheddar, salsa BBQ, lechuga, tomate y palta).",
            etiqueta: "Italiana / Completa"
          }
        ]
      },
      {
        nombre: "Fajitas, Quesadillas & Sushi al Paso",
        items: [
          {
            nombre: "Fajitas",
            descripcion: "Proteína a elección (Pollo, Salmón, Carne o Camarón) + vegetales (palta, lechuga, choclo, zanahoria, queso y tomate).",
            etiqueta: "A elección"
          },
          { nombre: "Quesadillas", descripcion: "" },
          { nombre: "Hand Roll", descripcion: "" },
          { nombre: "Gohan", descripcion: "" }
        ]
      },
      {
        nombre: "Carta Pizza (Mediana)",
        items: [
          {
            nombre: "Base Artesanal",
            descripcion: "Masa artesanal con salsa de tomate y queso + 3 ingredientes a elección.",
            etiqueta: "Mediana"
          },
          {
            nombre: "Proteínas a elección",
            descripcion: "Pollo · Vacuno · Salame · Jamón · Chorizo."
          },
          {
            nombre: "Vegetales a elección",
            descripcion: "Choclo · Tomate · Pimentón · Aceituna · Cebolla."
          },
          {
            nombre: "Extras disponibles",
            descripcion: "Vegetales · Proteína · Doble queso · Camarones."
          }
        ]
      },
      {
        nombre: "Para Compartir & Ensaladas",
        items: [
          { nombre: "Papas Fritas", descripcion: "" },
          { nombre: "Salchipapas", descripcion: "" },
          { nombre: "Pichanga Grande", descripcion: "Ideal para compartir." },
          { nombre: "Ensalada de Pollo", descripcion: "" },
          { nombre: "Ensalada de Camarón o Pescado", descripcion: "" }
        ]
      },
      {
        nombre: "Bebestibles & Cafetería",
        items: [
          { nombre: "Bebidas en lata", descripcion: "" },
          { nombre: "Bebidas de 1 ½ L", descripcion: "" },
          { nombre: "Aguas con o sin gas", descripcion: "Formatos de 500 cc y 1 ½ L." },
          { nombre: "Energéticas", descripcion: "" },
          { nombre: "Granizados", descripcion: "" },
          { nombre: "Café", descripcion: "" },
          { nombre: "Té", descripcion: "" }
        ]
      }
    ]
  }
};
