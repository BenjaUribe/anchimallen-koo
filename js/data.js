/**
 * Configuración central de Anchimallén-Koo
 * Edita este archivo para actualizar horarios, temporada, precios, carta y aliados
 * sin tocar el diseño ni la lógica de la aplicación.
 */
window.ANCHIMALLEN_DATA = {
  marca: {
    nombre: "Anchimallén-Koo",
    lema: "Agua de Duende",
    subtitulo: "Cerveza Artesanal · Puerto Fuy & Neltume",
    ubicacionCorta: "Camino Internacional s/n · Neltume & Puerto Fuy",
    historiaCorta:
      "Con más de 3 años de trayectoria como cerveceros artesanales, elaboramos nuestra cerveza con agua de vertiente natural y la mejor calidad en insumos y lúpulos.",
    whatsappNumero: "56947334188", // Formato internacional sin + ni espacios
    telefonoVisible: "+56 9 4733 4188",
    email: "anchimallenkoo2021@gmail.com",
    instagram: "https://www.instagram.com/anchimallen_koo/",
    instagramHandle: "@anchimallen_koo",
    mediosDePago: ["Efectivo", "Débito / Crédito"]
  },

  /**
   * Control de temporada:
   * - "auto": detecta Verano (15 dic – 15 mar) o Invierno (resto del año) según fecha local de Chile.
   * - "verano": fuerza modo Verano.
   * - "invierno": fuerza modo Invierno.
   */
  temporadaConfig: "auto",

  temporadas: {
    verano: {
      id: "verano",
      etiqueta: "Modo Verano",
      periodo: "Diciembre a Marzo",
      nota: "Horario extendido de temporada alta. Cervecería y Foodtruck abiertos todos los días.",
      horarios: {
        // 0 = Domingo, 1 = Lunes ... 6 = Sábado. null = Cerrado.
        0: { abre: "12:00", cierra: "22:00" },
        1: { abre: "12:00", cierra: "22:00" },
        2: { abre: "12:00", cierra: "22:00" },
        3: { abre: "12:00", cierra: "22:00" },
        4: { abre: "12:00", cierra: "22:30" },
        5: { abre: "12:00", cierra: "23:00" },
        6: { abre: "12:00", cierra: "23:00" }
      },
      resumenHorario: "Lun a Jue 12:00–22:00 · Vie a Dom 12:00–23:00"
    },
    invierno: {
      id: "invierno",
      etiqueta: "Modo Invierno",
      periodo: "Abril a Noviembre",
      nota: "Horario de temporada baja en cordillera. Retiros y envíos de miércoles a domingo.",
      horarios: {
        0: { abre: "13:00", cierra: "19:30" },
        1: null,
        2: null,
        3: { abre: "15:00", cierra: "20:00" },
        4: { abre: "15:00", cierra: "20:00" },
        5: { abre: "13:00", cierra: "21:00" },
        6: { abre: "13:00", cierra: "21:00" }
      },
      resumenHorario: "Mié y Jue 15:00–20:00 · Vie a Dom 13:00–21:00 (Lun y Mar cerrado)"
    }
  },

  /**
   * Dos pines principales para el mapa interactivo (Leaflet satelital/calles) y enlaces a Google Maps / Waze
   */
  ubicaciones: [
    {
      id: "venta",
      tipo: "Punto de Venta",
      nombre: "Cervecería Anchimallén-Koo",
      badge: "Botellas, packs y retiros",
      direccion: "Camino Internacional Puerto Fuy s/n · Sector Puerto Fuy / Neltume",
      referencia: "Planta cervecera y punto de venta directa sobre la ruta principal.",
      distanciaNota: "A ~110 metros (1–2 min caminando) del food truck.",
      lat: -39.872448,
      lng: -71.8916098,
      googleMapsUrl: "https://maps.app.goo.gl/mysHQdsvpKsmWyR98"
    },
    {
      id: "foodtruck",
      tipo: "Foodtruck",
      nombre: "Anchimallen_koo food truck",
      badge: "Solo venta presencial",
      direccion: "Ubicación referencial · a pasos de nuestra cervecería, Puerto Fuy",
      referencia: "Cocina al paso y schop recién tirado. (Pin oficial en creación en Google Maps).",
      distanciaNota: "A ~110 metros (1–2 min caminando) desde la cervecería.",
      lat: -39.872972,
      lng: -71.890500,
      googleMapsUrl: "https://maps.app.goo.gl/eoFxZkiDhWB8EM2V6"
    }
  ],

  /**
   * Catálogo de Cervezas
   * Precios en pesos chilenos (CLP) editables.
   */
  cervezas: [
    {
      id: "rubia-lager",
      nombre: "Rubia Lager",
      estilo: "Craft Lager",
      colorHex: "#E8A322",
      colorBorde: "#B8780E",
      abv: "4,8%",
      ibu: "18 IBU",
      destacada: "Elegida en verano",
      descripcion: "Preparada con los mejores granos para una sensación fresca y liviana. Muy elegida especialmente en temporada de verano.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc", precio: 3000 },
        { id: "pack-6", etiqueta: "Pack 6 × 330 cc", precio: 16500 },
        { id: "growler-1l", etiqueta: "Recarga / Botella 1 L", precio: 6500 }
      ]
    },
    {
      id: "ambar",
      nombre: "Ámbar",
      estilo: "Amber Ale",
      colorHex: "#C75A16",
      colorBorde: "#8E3A0A",
      abv: "5,4%",
      ibu: "26 IBU",
      destacada: "La favorita de todos",
      descripcion: "Nuestra cerveza ámbar es la favorita de todos: una cerveza que no puedes dejar de probar si visitas nuestra planta cervecera.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc", precio: 3200 },
        { id: "pack-6", etiqueta: "Pack 6 × 330 cc", precio: 17500 },
        { id: "growler-1l", etiqueta: "Recarga / Botella 1 L", precio: 7000 }
      ]
    },
    {
      id: "negra-porter",
      nombre: "Negra Porter",
      estilo: "Robust Porter",
      colorHex: "#2E1C12",
      colorBorde: "#170D08",
      abv: "6,0%",
      ibu: "28 IBU",
      destacada: "Elegida en invierno",
      descripcion: "Cerveza muy intensa, no muy amarga pero con mucho cuerpo. La más elegida en los días fríos de invierno.",
      formatos: [
        { id: "botella-330", etiqueta: "Botella 330 cc", precio: 3500 },
        { id: "pack-6", etiqueta: "Pack 6 × 330 cc", precio: 19000 },
        { id: "growler-1l", etiqueta: "Recarga / Botella 1 L", precio: 7500 }
      ]
    },
    {
      id: "pack-degustacion",
      nombre: "Pack Degustación Sur",
      estilo: "Mixto 6 botellas",
      colorHex: "#234E3C",
      colorBorde: "#173528",
      abv: "Variado",
      ibu: "3 estilos",
      destacada: "Para llevar",
      descripcion: "2 Rubia Lager + 2 Ámbar + 2 Negra Porter (330 cc). Perfecto para llevar a la cabaña o regalar.",
      formatos: [
        { id: "mix-6", etiqueta: "Caja 6 × 330 cc", precio: 18000 },
        { id: "mix-12", etiqueta: "Caja 12 × 330 cc", precio: 34000 }
      ]
    }
  ],

  /**
   * Modalidades de entrega para el pre-pedido
   */
  modalidadesEntrega: [
    {
      id: "retiro",
      etiqueta: "Retiro en Punto de Venta",
      detalle: "Sin costo adicional · Neltume / Puerto Fuy"
    },
    {
      id: "delivery-local",
      etiqueta: "Delivery en Neltume / Cabañas",
      detalle: "Coordinamos hora y recargo según sector"
    },
    {
      id: "envio-regional",
      etiqueta: "Envío a Panguipulli / otras comunas",
      detalle: "Despacho por pagar o coordinación directa"
    }
  ],

  /**
   * Carta del Foodtruck (Solo venta presencial)
   */
  foodtruck: {
    avisoTitulo: "Solo venta presencial — a pasos de nuestra cervecería",
    avisoDetalle: "No realizamos despacho de comida caliente. Ven directo al patio cervecero y acompáñalo con schop frío.",
    categorias: [
      {
        nombre: "Sándwiches & Burgers",
        items: [
          {
            nombre: "Churrasco Cordillera",
            descripcion: "Carne a la plancha, queso fundido, cebolla caramelizada en cerveza Ámbar y mayo casera en pan amasado.",
            precio: 8900,
            etiqueta: "Clásico"
          },
          {
            nombre: "Burger Anchimallén",
            descripcion: "Hamburguesa artesanal 180 g, cheddar, tocino ahumado, pepinillos y salsa de la casa.",
            precio: 9200,
            etiqueta: "Más pedido"
          },
          {
            nombre: "Sándwich Bosque (Veggie)",
            descripcion: "Champiñones salteados al romero, queso de campo, rúcula, tomate asado y pesto de cilantro.",
            precio: 7900,
            etiqueta: "Vegetariano"
          }
        ]
      },
      {
        nombre: "Para Compartir",
        items: [
          {
            nombre: "Papas Rústicas del Sur",
            descripcion: "Papas con cáscara fritas al momento, merkén ahumado, cebollín y salsa de ajo.",
            precio: 5500,
            etiqueta: "Para 2"
          },
          {
            nombre: "Chorrillana Cervecera",
            descripcion: "Cama de papas rústicas, carne salteada, cebolla caramelizada a la Porter y dos huevos fritos.",
            precio: 13900,
            etiqueta: "Para compartir"
          },
          {
            nombre: "Empanadas de Queso Camarón / Pino (x2)",
            descripcion: "Masa delgada dorada al momento. Consulta variedad disponible del día.",
            precio: 4800,
            etiqueta: "Del día"
          }
        ]
      },
      {
        nombre: "Schop & Sin Alcohol",
        items: [
          {
            nombre: "Schop 500 cc (Rubia, Ámbar o Porter)",
            descripcion: "Tirado en frío directo de barril según disponibilidad del día.",
            precio: 4500,
            etiqueta: "Barril"
          },
          {
            nombre: "Tabla Cata 3 × 200 cc",
            descripcion: "Prueba nuestras tres variedades antes de elegir tu pinta o pack.",
            precio: 5800,
            etiqueta: "Recomendado"
          },
          {
            nombre: "Limonada de Vertiente / Jugo Natural",
            descripcion: "Menta fresca, jengibre o frutos del bosque de temporada.",
            precio: 3200,
            etiqueta: "Sin alcohol"
          }
        ]
      }
    ]
  }
};
