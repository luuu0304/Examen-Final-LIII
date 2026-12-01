/**
 * Banco de Preguntas - Examen Final Lenguajes III
 * Ingeniería en Informática - UCASAL
 *
 * Estructura de cada pregunta:
 * - id: number (identificador único 1..30)
 * - tema: string ("Git" | "HTML" | "CSS/Bootstrap" | "JavaScript" | "DOM/jQuery/AJAX" | "Backend/PHP")
 * - tipo: "single" | "multiple" | "boolean"
 * - pregunta: string (enunciado; soporta código inline entre backticks `...`)
 * - codigo: string | null (bloque de código opcional asociado a la pregunta)
 * - opciones: string[] (lista de alternativas; soporta código inline entre backticks `...`)
 * - correctas: number[] (índices base 0 de las opciones correctas)
 * - justificacion: string (explicación teórica detallada)
 */

const QUESTIONS = [
  // =========================================================================
  // A. PREGUNTAS BASE OBLIGATORIAS (1 a 18)
  // =========================================================================
  {
    id: 1,
    tema: "JavaScript",
    tipo: "multiple",
    pregunta: "¿Qué arrays son válidos en JavaScript?",
    codigo: null,
    opciones: [
      '`const usuarios = [{ nombre: "Ana", edad: 25 }, { nombre: "Luis", edad: 30 }];`',
      '`const arr = [1, 3];`',
      '`const mezcla = [42, "hola", true, null, undefined];`',
      '`const arr = []; arr["nombre"] = "Nancy";`',
      '`const arr = new Array(-5);`',
      '`const vacio = [];`',
      '`const ceros = Array(5).fill(0);`'
    ],
    correctas: [0, 1, 2, 5, 6],
    justificacion:
      'En JavaScript los arrays son heterogéneos y dinámicos: pueden estar vacíos (`[]`), contener números, objetos, tipos mixtos o inicializarse con `Array(5).fill(0)`. En cambio, `arr["nombre"] = "Nancy"` agrega una propiedad al objeto subyacente en lugar de un elemento indexado numéricamente (`arr.length` sigue siendo `0`), y `new Array(-5)` lanza una excepción `RangeError: Invalid array length` porque la longitud no puede ser negativa.'
  },
  {
    id: 2,
    tema: "HTML",
    tipo: "single",
    pregunta: "Seleccione la afirmación correcta respecto a la relación entre HTML, CSS y JavaScript:",
    codigo: null,
    opciones: [
      "HTML necesita de CSS para implementar algunas funciones.",
      "HTML necesita de CSS y de JavaScript para implementar algunas funciones.",
      "HTML necesita de JavaScript para implementar algunas funciones.",
      "HTML necesita de CSS y de JavaScript para implementar todas las funciones."
    ],
    correctas: [1],
    justificacion:
      "HTML define únicamente la estructura y semántica del contenido. Si bien puede funcionar por sí solo para mostrar hipertexto básico (no para 'todas' las funciones), requiere complementarse tanto con CSS (presentación visual, diseño adaptable y animaciones) como con JavaScript (interactividad dinámica, validaciones complejas y lógica del cliente) para implementar determinadas funcionalidades de una aplicación web moderna."
  },
  {
    id: 3,
    tema: "Git",
    tipo: "boolean",
    pregunta:
      "Git tiene una arquitectura distribuida, lo que significa que en lugar de guardar todos los cambios de un proyecto en un único sitio, cada usuario contiene una copia del repositorio con el historial de cambios completo del proyecto.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. A diferencia de los sistemas centralizados (como SVN), Git es un Sistema de Control de Versiones Distribuido (DVCS): al clonar un repositorio, cada desarrollador descarga una copia íntegra del proyecto junto con todo su historial de commits, permitiendo trabajar sin conexión y evitando un único punto de fallo."
  },
  {
    id: 4,
    tema: "JavaScript",
    tipo: "boolean",
    pregunta:
      "JavaScript, desde su concepción, siempre ha estado ligado al navegador, siendo uno de los pilares del desarrollo Back-End.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [1],
    justificacion:
      "Falso. JavaScript fue creado en 1995 por Brendan Eich exclusivamente para ejecutarse en el navegador y dotar de interactividad al Front-End. Recién en 2009, con la aparición de Node.js (basado en el motor V8 de Chrome), JavaScript se expandió de forma masiva al desarrollo Back-End del lado del servidor."
  },
  {
    id: 5,
    tema: "Git",
    tipo: "boolean",
    pregunta:
      "Git es un Sistema de Control de Versiones (SCV), una aplicación que permite gestionar los cambios que se realizan sobre los elementos de un proyecto o repositorio, guardando así versiones del mismo en algunas fases de desarrollo.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. Como Sistema de Control de Versiones (SCV / VCS), Git registra instantáneas (snapshots) del estado de los archivos mediante commits a lo largo del ciclo de vida del software, facilitando la trazabilidad, el trabajo colaborativo en ramas y la reversión a estados previos."
  },
  {
    id: 6,
    tema: "JavaScript",
    tipo: "single",
    pregunta: "Seleccione cuál es la opción más conveniente de incluir JavaScript a un documento HTML:",
    codigo: null,
    opciones: [
      '`<script type="text/javascript" src="./js/miJavascript.js"></script>`',
      '`<input type="button" value="Pulse este botón" onclick="alert(\'Has pulsado el botón!\');">`',
      '`<script type="text/javascript">//Código Javascript</script>`'
    ],
    correctas: [0],
    justificacion:
      "Vincular un archivo externo mediante el atributo `src` de la etiqueta `<script>` es la mejor práctica de ingeniería web: respeta la separación de responsabilidades (estructura HTML vs. comportamiento JS), facilita el mantenimiento, permite reutilizar el script en varias páginas y aprovecha el almacenamiento en caché del navegador."
  },
  {
    id: 7,
    tema: "HTML",
    tipo: "single",
    pregunta: "¿Cuál es el orden jerárquico correcto de las etiquetas principales de un documento HTML5?",
    codigo: null,
    opciones: [
      '`<!DOCTYPE html>`, `<html lang="en">`, `<head>`, `<meta charset="UTF-8">`, `<title>`, `</head>`, `<body>`, `<h1>`, `</body>`, `</html>`',
      '`<html>`, `<!DOCTYPE html>`, `<body>`, `<head>`, `<meta charset="UTF-8">`, `<title>`, `</head>`, `<h1>`, `</body>`, `</html>`',
      '`<!DOCTYPE html>`, `<head>`, `<html>`, `<meta charset="UTF-8">`, `<title>`, `</head>`, `<body>`, `<h1>`, `</body>`, `</html>`'
    ],
    correctas: [0],
    justificacion:
      "Todo documento HTML5 válido comienza con la declaración `<!DOCTYPE html>`, seguida del elemento raíz `<html>`. Dentro de `<html>` se ubica primero `<head>` (con metadatos como `<meta charset=\"UTF-8\">` y `<title>`) y luego `<body>` (con el contenido visible como `<h1>`), cerrando cada bloque en orden inverso."
  },
  {
    id: 8,
    tema: "HTML",
    tipo: "boolean",
    pregunta:
      "El frontend se refiere a la parte invisible de una aplicación web, lo que los usuarios ven y con lo que interactúan.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [1],
    justificacion:
      "Falso. El enunciado presenta una contradicción conceptual: el Frontend es la capa **visible** (interfaz gráfica y experiencia de usuario en el cliente construida con HTML, CSS y JS). La parte **invisible** para el usuario final (lógica de negocio en el servidor, autenticación y acceso a bases de datos) corresponde al Backend."
  },
  {
    id: 9,
    tema: "JavaScript",
    tipo: "single",
    pregunta:
      'Complete la definición: "JavaScript es un _____ de _____ basado en ECMAScript que puede _____ tanto en el _____ como en el _____."',
    codigo: null,
    opciones: [
      "lenguaje / programación / ejecutarse / cliente / servidor",
      "framework / estilos / compilarse / navegador / host",
      "protocolo / red / transferirse / frontend / dominio"
    ],
    correctas: [0],
    justificacion:
      "JavaScript es un **lenguaje de programación** estandarizado bajo la especificación **ECMAScript** (ECMA-262) que actualmente puede **ejecutarse** tanto del lado del **cliente** (navegadores web) como del lado del **servidor** (entornos como Node.js o Deno)."
  },
  {
    id: 10,
    tema: "JavaScript",
    tipo: "boolean",
    pregunta:
      "JavaScript es un lenguaje de programación orientado a objetos basado en prototipos, dinámicamente tipado.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. En JavaScript la herencia entre objetos se construye mediante una cadena de **prototipos** (incluso la sintaxis `class` introducida en ES6 es azúcar sintáctico sobre prototipos), y su tipado es **dinámico** porque el tipo de dato se asocia al valor en tiempo de ejecución y no a la variable."
  },
  {
    id: 11,
    tema: "CSS/Bootstrap",
    tipo: "single",
    pregunta: '¿Cuál de los siguientes es un "selector de ID" correcto en CSS?',
    codigo: null,
    opciones: [
      "`section cabecera { ... }`",
      "`.cabecera { ... }`",
      "`#cabecera { ... }`",
      "`<cabecera> { ... }`"
    ],
    correctas: [2],
    justificacion:
      "En CSS, el símbolo numeral (`#`) selecciona al elemento único cuyo atributo `id` coincida con el identificador (`#cabecera` apunta a `id=\"cabecera\"`). El punto (`.`) corresponde a un selector de clase, y sin prefijo se interpreta como selector de etiqueta HTML."
  },
  {
    id: 12,
    tema: "HTML",
    tipo: "single",
    pregunta:
      "¿Qué atributo booleano de la etiqueta `<input>` se utiliza en HTML5 para que un campo sea obligatorio antes de enviar un formulario?",
    codigo: null,
    opciones: ["`required`", "`obligatory`", "`mustfill`"],
    correctas: [0],
    justificacion:
      "El atributo booleano estándar de HTML5 es `required` (por ejemplo, `<input type=\"email\" name=\"correo\" required>`). Impide el envío nativo del formulario si el campo está vacío y muestra un mensaje de validación del navegador."
  },
  {
    id: 13,
    tema: "CSS/Bootstrap",
    tipo: "single",
    pregunta: "Identifique la relación correcta entre los conceptos fundamentales de sintaxis en CSS:",
    codigo: null,
    opciones: [
      "Selector de ID (`#`, elemento único) / Bloque de declaración (`{}` con pares `propiedad: valor`) / Selector de clase (`.`, múltiples elementos)",
      "Selector de ID (`.`, múltiples elementos) / Bloque de declaración (`()` con argumentos) / Selector de clase (`#`, elemento único)",
      "Bloque de declaración (`[]` con atributos) / Selector de ID (`*`, selector universal) / Selector de clase (`:`, pseudoclase)"
    ],
    correctas: [0],
    justificacion:
      "En CSS: `#id` apunta a un elemento único en el documento; `.clase` puede reutilizarse en múltiples elementos; y el bloque de declaraciones se encierra entre llaves `{}` conteniendo una o más reglas `propiedad: valor;` separadas por punto y coma."
  },
  {
    id: 14,
    tema: "JavaScript",
    tipo: "single",
    pregunta:
      'Complete el enunciado: "La estandarización de JavaScript con _____ en todos los _____ nos permite crear innumerables tipos de _____ que pueden ejecutarse en cualquier _____ (tanto de escritorio como móvil)."',
    codigo: null,
    opciones: [
      "HTML5 / navegadores / aplicaciones web / plataforma",
      "CSS3 / servidores / bases de datos / consola",
      "PHP / sistemas / estilos / pantalla"
    ],
    correctas: [0],
    justificacion:
      "La convergencia del estándar **HTML5** junto con ECMAScript en todos los **navegadores** modernos posibilitó el desarrollo de **aplicaciones web** multiplataforma capaces de correr de manera uniforme en cualquier **plataforma** (escritorio o dispositivos móviles)."
  },
  {
    id: 15,
    tema: "DOM/jQuery/AJAX",
    tipo: "multiple",
    pregunta:
      "¿Cuál(es) de las siguientes opciones permite(n) obtener correctamente el `id` de un elemento del DOM en JavaScript?",
    codigo: '<div id="miElemento" class="miElemento">Contenido</div>',
    opciones: [
      '`document.getElementsByClassName("miElemento").id`',
      '`document.getElementById("#miElemento").id`',
      '`document.getElementById("miElemento").id`',
      '`getElementById("miElemento").getId()`',
      '`document.querySelector("#miElemento").getAttribute("id")`'
    ],
    correctas: [2, 4],
    justificacion:
      '`document.getElementById("miElemento")` recibe el nombre del ID **sin** `#` y retorna el nodo del DOM, permitiendo leer `.id`. Por su parte, `document.querySelector("#miElemento")` usa un selector CSS (con `#`) y `.getAttribute("id")` devuelve el valor del atributo. En cambio, `getElementsByClassName` retorna una colección `HTMLCollection` (no un nodo individual), y `getId()` no existe en la API estándar del DOM.'
  },
  {
    id: 16,
    tema: "JavaScript",
    tipo: "boolean",
    pregunta:
      "JavaScript es un lenguaje de tipado estático, lo que significa que debemos definir el tipo de dato al declarar una variable.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [1],
    justificacion:
      "Falso. JavaScript posee **tipado dinámico** (y débil): las variables se declaran con `let`, `const` o `var` sin especificar tipo de dato, y una variable declarada con `let` puede almacenar un número en un instante y una cadena de texto más adelante."
  },
  {
    id: 17,
    tema: "JavaScript",
    tipo: "single",
    pregunta:
      "¿Qué método avanzado en JavaScript crea un nuevo arreglo con todos los elementos que cumplan una condición específica definida en una función callback?",
    codigo: null,
    opciones: ["`filter`", "`map`", "`forEach`", "`reduce`", "`sort`"],
    correctas: [0],
    justificacion:
      "El método `Array.prototype.filter()` evalúa una función predicado (`true`/`false`) sobre cada elemento y retorna un **nuevo array** únicamente con los elementos que superan la condición, sin mutar el arreglo original. (`map` transforma todos los elementos, `forEach` solo itera sin retornar array, `reduce` acumula en un único valor y `sort` ordena)."
  },
  {
    id: 18,
    tema: "JavaScript",
    tipo: "single",
    pregunta:
      'Dado un array de números negativos y positivos (`numeros`), seleccione la sintaxis correcta para ordenarlos numéricamente de menor a mayor:',
    codigo: "const numeros = [25, -10, 0, 100, -3, 8];",
    opciones: [
      "`numeros.sort((a, b) => b - a);`",
      "`numeros.sort((a, b) => a - b);`",
      "`numeros.sort();`"
    ],
    correctas: [1],
    justificacion:
      "Por defecto, `numeros.sort()` convierte los elementos a cadenas UTF-16 y los ordena lexicográficamente (por ejemplo, `100` quedaría antes que `25`). Para ordenar numéricamente en forma **ascendente** (menor a mayor) se debe pasar la función de comparación `(a, b) => a - b` (mientras que `b - a` ordena de mayor a menor)."
  },

  // =========================================================================
  // B. PREGUNTAS NUEVAS DEL PROGRAMA Y TRABAJOS PRÁCTICOS (19 a 30)
  // =========================================================================
  {
    id: 19,
    tema: "HTML",
    tipo: "single",
    pregunta:
      "Al configurar el atributo `method` de un formulario HTML (`<form>`), ¿cuál es la diferencia fundamental entre los métodos HTTP `GET` y `POST`?",
    codigo: '<form action="procesar.php" method="POST">\n  <input type="password" name="clave" required>\n</form>',
    opciones: [
      "`GET` concatena los datos de forma visible en la URL como parámetros de consulta, mientras que `POST` envía los datos ocultos en el cuerpo (body) de la petición HTTP.",
      "`POST` concatena los datos de forma visible en la URL y tiene límite estricto de caracteres, mientras que `GET` es el método recomendado para enviar contraseñas y archivos.",
      "`GET` solo funciona con JavaScript activado y `POST` solo funciona en hojas de estilo CSS.",
      "No existe ninguna diferencia técnica; ambos envían los datos cifrados dentro de los encabezados CSS."
    ],
    correctas: [0],
    justificacion:
      "El método `GET` adjunta los pares `nombre=valor` en la URL (ej. `buscar.php?q=libro`), por lo que es ideal para búsquedas o consultas idempotentes pero nunca para información sensible. En cambio, `POST` viaja en el cuerpo (payload) de la petición HTTP, no queda expuesto en la barra de direcciones ni en el historial y permite enviar contraseñas o archivos de gran tamaño."
  },
  {
    id: 20,
    tema: "CSS/Bootstrap",
    tipo: "single",
    pregunta:
      "En el sistema de grillas (Grid System de 12 columnas) de Bootstrap, ¿cuál es la jerarquía estructural correcta de clases para maquetar contenido responsive?",
    codigo: null,
    opciones: [
      '`.container` (o `.container-fluid`) -> `.row` -> `.col-*` (por ejemplo, `.col-md-6`)',
      '`.row` -> `.container` -> `.col-*`',
      '`.col-12` -> `.row` -> `.container`',
      '`.grid` -> `.column` -> `.container-row`'
    ],
    correctas: [0],
    justificacion:
      "El Grid System de Bootstrap exige respetar estrictamente la jerarquía: primero un contenedor (`.container` de ancho fijo por breakpoint o `.container-fluid` del 100%) que centra y aplica padding horizontal; dentro de él filas `.row` (flexbox con márgenes compensados); y como hijos directos las columnas `.col-*` que suman hasta 12 unidades por fila."
  },
  {
    id: 21,
    tema: "CSS/Bootstrap",
    tipo: "boolean",
    pregunta:
      "Bootstrap es un framework CSS de código abierto basado en componentes y utilidades que permite desarrollar sitios web responsive (Mobile-First), pudiendo integrarse en un proyecto tanto mediante enlaces CDN como descargando sus archivos de forma local.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. Bootstrap provee un sistema de grillas Mobile-First, utilidades CSS y componentes preconstruidos (navbars, modales, cards, botones). Se puede incorporar rápidamente enlazando sus archivos CSS y JS desde una red CDN o alojando los paquetes compilados localmente en el proyecto."
  },
  {
    id: 22,
    tema: "Git",
    tipo: "multiple",
    pregunta:
      "Respecto a los comandos básicos de Git trabajados en la cátedra, seleccione todas las afirmaciones correctas:",
    codigo: null,
    opciones: [
      "`git init` inicializa un nuevo repositorio Git vacío creando el subdirectorio oculto `.git` en la carpeta actual.",
      "`git clone <url>` descarga una copia completa de un repositorio remoto existente junto con todo su historial.",
      "`git log` permite visualizar el historial cronológico de commits realizados (autor, fecha, hash y mensaje).",
      "`git restore <archivo>` permite descartar modificaciones no confirmadas en el directorio de trabajo y restaurar el archivo al último estado registrado.",
      "`git init` sube automáticamente los archivos locales al servidor de GitHub sin necesidad de hacer `commit` ni `push`."
    ],
    correctas: [0, 1, 2, 3],
    justificacion:
      "`git init` crea el repositorio local; `git clone` replica un repositorio remoto; `git log` inspecciona el historial de commits; y `git restore` revierte cambios locales de un archivo a su último estado confirmado (`HEAD`). La última opción es falsa porque `git init` actúa solo de forma local; para subir cambios se requiere `git add`, `git commit` y `git push`."
  },
  {
    id: 23,
    tema: "JavaScript",
    tipo: "single",
    pregunta:
      "Al validar el campo DNI de un formulario en JavaScript mediante la función global `isNaN(valor)`, ¿cómo se comporta dicha función y por qué es útil en la condición `if`?",
    codigo: 'const dni = document.getElementById("dni").value.trim();\nif (dni === "" || isNaN(dni)) {\n  alert("Por favor, ingrese un DNI numérico válido.");\n}',
    opciones: [
      'Devuelve `true` cuando el argumento **no** puede convertirse en un número válido ("Is Not-a-Number"), permitiendo detectar letras o caracteres inválidos en el DNI.',
      "Devuelve `true` únicamente cuando el valor ingresado es un número entero positivo válido.",
      "Convierte automáticamente cualquier texto alfabético en el número `0` sin retornar un valor booleano.",
      "Verifica si el campo `<input>` existe en la base de datos SQL del servidor."
    ],
    correctas: [0],
    justificacion:
      "`isNaN` significa literalmente *Is Not-a-Number* (¿No es un número?). Intenta convertir el valor a número y retorna `true` si el resultado es `NaN` (por ejemplo, `isNaN(\"40123abc\")` es `true`). Se combina con `dni === \"\"` porque una cadena vacía `\"\"` se convierte numéricamente en `0`, haciendo que `isNaN(\"\")` devuelva `false`."
  },
  {
    id: 24,
    tema: "DOM/jQuery/AJAX",
    tipo: "single",
    pregunta:
      "Al manipular el contenido de un nodo del DOM en JavaScript, ¿cuál es la diferencia clave entre `element.textContent` y `element.innerHTML`?",
    codigo: 'const caja = document.getElementById("mensaje");\ncaja.textContent = "<strong>Hola Mundo</strong>";\n// vs.\ncaja.innerHTML = "<strong>Hola Mundo</strong>";',
    opciones: [
      "`textContent` inserta o lee únicamente texto plano sin interpretar etiquetas HTML (más seguro frente a XSS), mientras que `innerHTML` analiza y renderiza las etiquetas HTML como nodos reales del DOM.",
      "`innerHTML` muestra las etiquetas como texto literal en pantalla y `textContent` compila estilos CSS.",
      "`textContent` solo sirve para leer valores de `<input>` y `innerHTML` solo funciona dentro de `<head>`.",
      "Ambas propiedades producen exactamente el mismo resultado en el navegador cuando el texto contiene etiquetas `<strong>`."
    ],
    correctas: [0],
    justificacion:
      "Con `textContent`, el navegador escapa cualquier carácter especial y muestra literalmente `<strong>Hola Mundo</strong>` como texto plano, previniendo ataques de inyección XSS cuando se muestran datos del usuario. Con `innerHTML`, el motor HTML parsea la cadena y crea el elemento `<strong>` mostrando **Hola Mundo** en negrita."
  },
  {
    id: 25,
    tema: "DOM/jQuery/AJAX",
    tipo: "boolean",
    pregunta:
      "En la librería jQuery, el método `.val()` se utiliza tanto para obtener como para establecer el valor de los campos de un formulario (`<input>`, `<select>`, `<textarea>`), mientras que `.fadeIn()` y `.fadeOut()` aplican efectos visuales de aparición y desaparición gradual.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. En jQuery, `$('#nombre').val()` sin argumentos actúa como *getter* devolviendo el valor actual del control de formulario, y `$('#nombre').val('Juan')` actúa como *setter* asignándole un nuevo valor. Asimismo, `.fadeIn()` y `.fadeOut()` animan progresivamente la opacidad del elemento hasta mostrarlo u ocultarlo (`display: none`)."
  },
  {
    id: 26,
    tema: "DOM/jQuery/AJAX",
    tipo: "multiple",
    pregunta:
      "Sobre el uso de selectores y manejo de carga del DOM en jQuery, seleccione todas las opciones correctas:",
    codigo: "$(document).ready(function () {\n  $('#btnEnviar').on('click', function () {\n    $('.alerta').fadeIn();\n  });\n});",
    opciones: [
      "`$(document).ready(function() { ... })` asegura que el código jQuery se ejecute recién cuando el árbol DOM haya terminado de construirse.",
      '`$("#btnEnviar")` selecciona el elemento único cuyo atributo `id` es `"btnEnviar"`.',
      '`$(".alerta")` selecciona todos los elementos del documento que posean la clase CSS `"alerta"`.',
      "`$(function() { ... })` es la sintaxis abreviada equivalente a `$(document).ready(function() { ... })`.",
      '`$(".btnEnviar")` selecciona únicamente elementos por su atributo `id`, mientras que `$("#alerta")` selecciona por etiqueta HTML.'
    ],
    correctas: [0, 1, 2, 3],
    justificacion:
      "jQuery reutiliza la sintaxis de selectores CSS: `#id` selecciona por atributo `id` y `.clase` selecciona todos los nodos con esa clase. Tanto `$(document).ready(fn)` como su forma abreviada `$(fn)` esperan el evento `DOMContentLoaded` para garantizar que los elementos existan antes de asignarles eventos."
  },
  {
    id: 27,
    tema: "DOM/jQuery/AJAX",
    tipo: "single",
    pregunta:
      "Al consumir una API REST pública en JavaScript moderno usando la API nativa `fetch()`, ¿cuál de los siguientes fragmentos realiza la petición y transforma correctamente la respuesta en un objeto/array JSON usable sin recargar la página?",
    codigo: null,
    opciones: [
      '`fetch("https://api.ejemplo.com/usuarios").then(response => response.json()).then(datos => console.log(datos));`',
      '`const datos = fetch("https://api.ejemplo.com/usuarios").toJSON();`',
      '`fetch.get("https://api.ejemplo.com/usuarios", { reload: true });`',
      '`JSON.parse(fetch("https://api.ejemplo.com/usuarios"));`'
    ],
    correctas: [0],
    justificacion:
      "`fetch(url)` trabaja de forma asincrónica retornando una `Promise` que resuelve en un objeto `Response`. Como el cuerpo llega como un flujo de datos (stream), es necesario invocar `response.json()` (que también devuelve una promesa) para encadenar un segundo `.then(datos => ...)` con los datos ya convertidos en objetos de JavaScript."
  },
  {
    id: 28,
    tema: "DOM/jQuery/AJAX",
    tipo: "boolean",
    pregunta:
      "AJAX (Asynchronous JavaScript and XML) es una técnica de desarrollo web que permite realizar peticiones HTTP asincrónicas al servidor en segundo plano y actualizar únicamente una sección específica de la página sin necesidad de recargarla por completo.",
    codigo: null,
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. Mediante AJAX (implementado tradicionalmente con `XMLHttpRequest`, `$.ajax()` en jQuery o modernamente con `fetch()` e intercambio de datos en formato JSON), el navegador se comunica con el servidor en segundo plano y actualiza dinámicamente el DOM mejorando la fluidez de la experiencia de usuario."
  },
  {
    id: 29,
    tema: "Backend/PHP",
    tipo: "single",
    pregunta:
      "En el desarrollo Backend con acceso a bases de datos relacionales, ¿qué significa el acrónimo **CRUD** y cuál es su correspondencia exacta con las sentencias del lenguaje SQL?",
    codigo: null,
    opciones: [
      "Create (`INSERT`), Read (`SELECT`), Update (`UPDATE`) y Delete (`DELETE`)",
      "Connect (`OPEN`), Run (`EXEC`), Upload (`PUSH`) y Drop (`DROP DATABASE`)",
      "Compile (`BUILD`), Render (`VIEW`), Undo (`ROLLBACK`) y Deploy (`COMMIT`)",
      "Class (`NEW`), Route (`GET`), Url (`POST`) y Dom (`ALTER`)"
    ],
    correctas: [0],
    justificacion:
      "**CRUD** resume las cuatro operaciones básicas de persistencia de datos: **C**reate (crear registros con `INSERT INTO`), **R**ead (consultar registros con `SELECT`), **U**pdate (modificar registros existentes con `UPDATE ... SET`) y **D**elete (eliminar registros con `DELETE FROM`)."
  },
  {
    id: 30,
    tema: "Backend/PHP",
    tipo: "boolean",
    pregunta:
      "PHP es un lenguaje de programación de código abierto ejecutado del lado del servidor (Backend), cuyas variables comienzan siempre con el símbolo `$` y requiere un entorno con servidor web e intérprete (como Apache en XAMPP o WAMP) para procesar el código y devolver HTML al cliente.",
    codigo: "<?php\n  $materia = 'Lenguajes III';\n  echo '<h1>Examen Final de ' . $materia . '</h1>';\n?>",
    opciones: ["Verdadero", "Falso"],
    correctas: [0],
    justificacion:
      "Verdadero. El navegador no entiende código PHP directamente: cuando el cliente solicita un archivo `.php`, el servidor web (ej. Apache dentro de XAMPP/WAMP/LAMP) invoca al intérprete PHP, ejecuta la lógica Backend (donde toda variable se prefija con `$`, como `$materia`) y envía al navegador únicamente la respuesta resultante (HTML, JSON, etc.)."
  }
];

// Exponer en el objeto global para acceso directo desde app.js sin requerir bundler
window.QUESTIONS = QUESTIONS;
