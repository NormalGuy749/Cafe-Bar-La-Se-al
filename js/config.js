window.LA_SENAL = {

  business: {
    name: "Café-Bar La Señal",
    shortName: "La Señal",
    category: "Cafetería-bar",
    street: "Calle Manzanedo, esquina con calle Roble",
    postalCode: "06400",
    postalLine: "06400 Don Benito · Badajoz",
    town: "Don Benito",
    province: "Badajoz",
    region: "Extremadura",
    country: "ES",
    timeZone: "Europe/Madrid",

    mapsQuery:
      "Café-Bar La Señal, Calle Manzanedo esquina calle Roble, 06400 Don Benito, Badajoz"
  },

  phone: {
    display: "924 96 56 69",
    status: "pending",
    note: "Sin confirmar"
  },

  whatsapp: {
    number: "",
    status: "pending",
    message: "Hola, quería preguntar por el bar."
  },

  reviews: {
    status: "pending",
    url: "",
    note: "La ficha de Google no está verificada: el botón abre una búsqueda con el nombre y la dirección."
  },

  // dow: 1 = lunes … 7 = domingo. open/close en H:MM; si close < open, el cierre es
  // de madrugada del día siguiente; "24:00" es medianoche. Sin open/close = cerrado.
  hours: {
    status: "published",
    note: "Horario publicado en fichas públicas, pendiente de confirmar.",
    days: [
      { day: "Lunes", value: "Cerrado", dow: [1] },
      { day: "Martes a jueves", value: "6:30 – 24:00", dow: [2, 3, 4], open: "6:30", close: "24:00" },
      { day: "Viernes y sábado", value: "6:30 – 1:00", dow: [5, 6], open: "6:30", close: "1:00" },
      { day: "Domingo", value: "6:30 – 17:00", dow: [7], open: "6:30", close: "17:00" }
    ]
  },

  menu: {
    status: "pending",
    note: "No hay carta publicada del establecimiento. No se han inventado platos ni precios.",
    source:
      "Categorías citadas por la guía del Camino Mozárabe (SEMTAYR) y por APYME Vegas Altas–La Serena.",
    documentedCategories: ["Desayunos y tostadas", "Raciones", "Café y bar"],
    categories: []
  },

  // Fotos de platos. Una sola lista alimenta la carta visual y la portada.
  // image = nombre sin extensión en assets/images/ (hay .avif, .webp y .jpg);
  // small = variante estrecha opcional; featured = pieza destacada de la carta;
  // home = aparece también en la portada; focus = object-position opcional.
  dishes: [
    {
      id: "cachopo", name: "Cachopo",
      image: "plato-cachopo", width: 750, height: 1000,
      small: { image: "plato-cachopo-400", width: 400 },
      alt: "Plato de carne rebozada cubierto con lonchas de jamón, con patatas fritas al lado, sobre una pizarra negra.",
      text: "Carne rebozada cubierta con lonchas de jamón, con patatas fritas al lado. La foto muestra el plato servido; no consta el relleno ni la receta.",
      meta: "Sin precio confirmado",
      featured: true, home: true
    },
    {
      id: "pulpo", name: "Pulpo con patatas",
      image: "plato-pulpo", width: 495, height: 619,
      alt: "Pulpo con patatas y una ensalada de tomate y lechuga sobre una pizarra negra.",
      text: "Pulpo con patatas y una ensalada de tomate y lechuga.",
      home: true
    },
    {
      id: "jamon", name: "Jamón con picos",
      image: "plato-jamon", width: 416, height: 560,
      alt: "Ración de jamón con picos de pan y una caña de cerveza sobre la mesa del bar.",
      text: "Jamón con picos de pan. En la foto aparece también una caña.",
      home: true
    },
    {
      id: "huevos", name: "Huevos fritos con jamón",
      image: "plato-huevos-jamon", width: 495, height: 591,
      alt: "Tostada con jamón y dos huevos fritos espolvoreados con pimentón, en un plato blanco.",
      text: "Dos huevos fritos sobre una tostada con jamón, con pimentón."
    },
    {
      id: "nachos", name: "Nachos con carne y queso",
      image: "plato-nachos", width: 495, height: 569,
      alt: "Nachos con carne picada y salsa de queso en un plato blanco.",
      text: "Nachos con carne picada y salsa de queso."
    },
    {
      id: "rejos", name: "Rejos fritos",
      image: "plato-rejos", width: 345, height: 258,
      alt: "Rejos fritos con limón en un plato blanco.",
      text: "Rejos fritos con limón.",
      focus: "30% center"
    }
  ],

  map: {
    enabled: true,
    embedBase: "https://maps.google.com/maps",
    zoom: 17,
    timeoutMs: 8000
  },

  proposal: {
    active: true,
    label: "Propuesta de diseño · web no oficial"
  }
};
