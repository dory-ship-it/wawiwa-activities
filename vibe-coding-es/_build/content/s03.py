# -*- coding: utf-8 -*-
"""Session 3. Sources: the material document (session 3), the deck VC-S03 and the Rise lessons of the session."""
from rx import *

P_CLIC = 'No cambies nada. Describe qué pasa cuando alguien presiona [botón]: en la pantalla, en el servidor y en la tabla.'
P1 = '''No construyas nada todavía. Primero propón el modelo de datos de mi producto.

Mi especificación y mis historias de usuario: [pégalas]. Mi borrador del mapa: [entidades, campos y relaciones].

Antes de proponer, hazme hasta tres preguntas, una por vez, sobre lo que no esté claro.

Si mi app ya tiene tablas, compáralas con mi borrador y muéstrame las diferencias.

Para cada entidad, haz una tabla con: campo, tipo, si es obligatorio, valor predeterminado y para qué se usa. Di a quién pertenece cada registro.

Indica cada relación, en qué campo vive el vínculo y qué se guarda como archivo.

Marca como “agregado por ti” lo que yo no pedí, y señala todo campo que quizá no haga falta.

Detente y espera mi aprobación.'''
P2 = '''Apruebo este modelo: [pega la versión corregida]. Antes de construir, escribe un plan de hasta diez líneas: qué vas a cambiar y qué no vas a tocar. Espera mi visto bueno.

Después créalo tal como está, sin agregar tablas ni campos, y conserva las pantallas que ya existen. Agrega ocho registros ficticios: al menos uno atrasado y uno con los campos opcionales vacíos.'''
P3 = '''Agrega una sola regla: cuando [momento], si [condición], entonces [resultado]. La persona ve: [mensaje o cambio en la pantalla].

Aplícala en el servidor, no solo en el formulario. No cambies nada más.

Al terminar, dime dónde corre la regla y cómo la compruebo.'''
P4 = '''Compara mi app con este mapa y estas reglas: [pega tu mapa y tus tres reglas].

Haz una lista de lo que no coincide: tablas o campos de más, tipos equivocados y nombres copiados en lugar de vínculos.

Recorre las acciones de mi app. ¿Qué revisiones ocurren solo en el navegador y deberían ocurrir en el servidor? Mira permisos, pagos, cálculos y quién ve qué.

No corrijas nada todavía.'''

MAP = {'C1': 'Sesión 3 · Así viaja un clic (diapositivas 6 y 7)', 'C2': 'Sesión 3 · Práctica: el viaje de un clic (diapositiva 9)', 'C3': 'Sesión 3 · Entidad, registro y campo (diapositiva 11)',
       'C4': 'Sesión 3 · Tipos de campo y ficha de campos (diapositivas 13 y 14)', 'C5': 'Sesión 3 · Relaciones y vínculos (diapositivas 15 y 17)', 'C6': 'Sesión 3 · Tabla o archivo (diapositiva 18)',
       'C7': 'Sesión 3 · De la especificación al mapa (diapositivas 19 y 20)', 'C8': 'Sesión 3 · Anatomía de una regla (diapositiva 25)', 'C9': 'Sesión 3 · Tres tipos de regla (diapositiva 26)',
       'C10': 'Sesión 3 · Dónde corre la regla (diapositiva 27)', 'C11': 'Sesión 3 · Revisar la propuesta (diapositivas 33 y 34)', 'C12': 'Sesión 3 · Construye y agrega una regla por ronda (diapositiva 35)',
       'C13': 'Sesión 3 · Así se comprueba una regla (diapositiva 37)', 'C14': 'Sesión 3 · Compara lo construido con tu mapa (diapositiva 40)', 'C15': 'Sesión 3 · Tarea (diapositiva 41)'}

W = '[\\wáéíóúñ]*'
SEIS = [['Pregunta', 'Si la respuesta es no'], ['1. ¿Cada historia de usuario tiene dónde guardarse?', 'Pide la entidad o el campo que falta.'], ['2. ¿Cada campo tiene el tipo correcto?', 'Corrige primero las fechas y las listas cerradas.'],
        ['3. ¿Las relaciones son vínculos y no nombres copiados?', 'Pide un vínculo con la otra entidad.'], ['4. ¿Entiendo para qué sirve cada campo agregado?', 'Quítalo. Puedes sumarlo después.'],
        ['5. ¿Está claro qué va como archivo?', 'Pide que la tabla guarde solo la referencia.'], ['6. ¿Guarda solo los datos personales que necesito?', 'Elimina los que sobran.']]
TIPOS_T = [['Tipo', 'Qué hace', 'En la app de solicitudes'], ['<b>Validar</b>', 'Impide guardar algo incompleto o imposible', 'No se guarda sin asunto'],
           ['<b>Calcular</b>', 'Obtiene un dato a partir de otros', 'Si pasó la fecha límite y no está Completada, se marca como atrasada'],
           ['<b>Controlar un cambio</b>', 'Decide qué ocurre al cambiar de estado', 'Al pasar a Completada, se anota la fecha de cierre']]

# ---- shared rules ----
SCREENS = r'(inicio|panel|dashboard|pantallas?|formulario|men[uú]|login|p[aá]gina( principal)?)' + Z
VERBS = r'(organizar|gestionar|administrar|registrar|ordenar|buscar|agregar|controlar|reservar|crear|planificar|pagar|vender|enviar|guardar)' + Z
R_ENT = [
    {'none': [r'entidad(es)?\s*\d?\s*[:=][^\n·|(;.]*\b' + SCREENS, r'\b' + SCREENS + r'\s*(:|→|->|=|·|\|)\s*(es una )?tabla'], 'msg': 'Una de tus entidades parece una pantalla. ¿Qué cosa guardas ahí?', 'review': 'C3', 'path': 'Cambia la entidad que es una pantalla por la cosa que se guarda.'},
    {'none': [r'entidad(es)?\s*\d?\s*[:=]([^\n·|(;.]*,)?\s*' + VERBS, r'(^|\n)\W*' + VERBS + r'[^\n:→=·|]{0,30}(:|→|->|=|·|\|)\s*(es una )?tabla'], 'msg': 'Una entidad es una cosa, no una acción. ¿Qué cosa es la que se organiza, se registra o se reserva?', 'review': 'C3', 'path': 'Nombra cada entidad con un sustantivo en singular.'},
]
R_FICHA = [
    {'min_len': 150, 'msg': 'La ficha está incompleta. Cada campo de tu entidad principal ocupa una línea, con sus decisiones.', 'review': 'C4', 'path': 'Completa la ficha de campos de tu entidad principal.'},
    {'none': [r'(fecha|entrega|vencimiento|hora)[^\n|·:,;]*[|·:,;]\s*texto' + Z], 'msg': 'Hay una fecha guardada como texto. ¿Vas a poder ordenarla o calcular un atraso?', 'review': 'C4', 'path': 'Cambia el tipo de las fechas que guardaste como texto.'},
    {'any': [r'\b(texto|n[uú]mero|fecha y hora|lista cerrada|s[ií] o no|v[ií]nculo|archivo)' + Z], 'msg': '¿De qué tipo es cada campo? El tipo es su primera regla.', 'review': 'C4', 'path': 'Escribe el tipo de cada campo.'},
    {'any': [r'obligatori', r'opcional', r'[|·,;:]\s*(s[ií]|no)\s*([|·,;:.]|$)'], 'msg': '¿Cuáles campos son obligatorios? Falta esa decisión en la ficha.', 'review': 'C4', 'path': 'Decide qué campos son obligatorios.'},
    {'any': [r'predeterminad', r'\bninguno', r'\bvac[ií][oa]', r'por defecto', r'(\|[^|\n]+){4,}', r'(·[^·\n]+){4,}'], 'msg': 'Falta el valor predeterminado. ¿Qué aparece en cada campo si la persona no elige nada?', 'review': 'C4', 'path': 'Escribe el valor predeterminado de cada campo.'},
]
R_REL = [
    {'any': [r'\bmuch[oa]s' + Z, r'uno a uno', r'muchos a muchos'], 'msg': 'Escribe la relación como una oración: un [A] tiene muchos [B], y cada [B] pertenece a un [A]. ¿Se cumple en los dos sentidos?', 'review': 'C5', 'path': 'Escribe cada relación como una oración.'},
    {'any': [r'v[ií]nculo', r'referencia'], 'msg': '¿En qué lado vive el vínculo? Escribe en cuál de las dos tablas se guarda.', 'review': 'C5', 'path': 'Marca de qué lado vive cada vínculo.'},
    {'none': [r'\bun[ao]? ([a-záéíóúñ]{4,}?)(s|es)? tiene much[\s\S]*v[ií]nculo[^\n]{0,12} (vive|est[aá]|va|queda) (en|del lado de)( el| la| los| las| tabla| lado| de)* \1', r'(copio|guardo|repito|se copia|se guarda|se repite) el nombre( d[^\n]{0,30})? (como|en) (un )?texto'], 'msg': 'Mira de qué lado está el vínculo. ¿Cuál de los dos registros se conecta con uno solo del otro?', 'review': 'C5', 'path': 'Revisa de qué lado vive el vínculo.'},
]
R_REGLAS = [
    {'min_len': 240, 'msg': 'Faltan reglas o piezas. Son tres reglas, y cada una lleva cuándo, si, entonces y qué ve la persona.', 'review': 'C8', 'path': 'Completa las tres reglas con sus cuatro piezas.'},
    {'none': [r'\[(momento|condici[oó]n|resultado|mensaje)[^\]]*\]'], 'msg': 'Quedó un espacio entre corchetes sin completar. Reemplázalo por tu regla.', 'review': 'C8', 'path': 'Completa los corchetes que quedaron en tus reglas.'},
    {'any': [r'(?:\b(cuando|al|cada)' + Z + r'[\s\S]*?(\bentonces|,\s*(no )?se)' + Z + r'[\s\S]*?){3}'], 'msg': 'A alguna regla le falta una pieza. Lee cada una: ¿dice cuándo pasa y qué pasa entonces?', 'review': 'C8', 'path': 'Revisa que las tres reglas digan cuándo y entonces.'},
    {'none': [r'entonces[^\n]*\b(funciona bien|se ve (bien|mejor)|queda (bien|mejor)|es m[aá]s f[aá]cil)' + Z], 'msg': 'Una buena regla se comprueba con sí o no. ¿Qué pasa exactamente en la tabla o en la pantalla?', 'review': 'C8', 'path': 'Escribe un resultado que se pueda comprobar con sí o no.'},
    {'any': [r'\b(persona|usuari[oa]|cliente|clienta|quien)' + Z + r'[^\n]{0,20}\b(ve|lee|recibe)' + Z, r'\bmensaje', r'\baparece', r'\bve' + Z + r'\s*:?\s*[“"]'], 'msg': '¿Qué ve la persona cuando la regla actúa? Sin mensaje, la app parece rota.', 'review': 'C8', 'path': 'Escribe qué ve la persona en cada regla.'},
    {'any': [r'^(?=[\s\S]*valid)(?=[\s\S]*calcul)(?=[\s\S]*(control|cambio))'], 'msg': 'Di de qué tipo es cada regla. Se necesita una que valide, una que calcule y una que controle un cambio: ¿cuál te falta?', 'review': 'C9', 'path': 'Escribe el tipo de cada regla y completa el que falte.'},
    {'any': [r'servidor'], 'msg': '¿Dónde corre cada regla? Piensa qué pasa si alguien se la salta usando otra pantalla.', 'review': 'C10', 'path': 'Escribe dónde corre cada regla.'},
]
R_RESULT = [
    {'any': [r'\bcre(ar|[eé]|aci[oó]n|ado|ando)' + Z], 'msg': '¿Qué pasó al crear un registro? Escribe el intento y el resultado.', 'review': 'C13', 'path': 'Prueba cada regla al crear un registro.'},
    {'any': [r'\bedit(ar|[eé]|aci[oó]n|ado|ando)' + Z], 'msg': '¿Y al editar un registro que ya existe? Es el camino donde más se rompe una regla.', 'review': 'C13', 'path': 'Prueba cada regla al editar un registro que ya existe.'},
    {'none': [r'(pas[oó]|crear|editar|resultado)\s*[:=·|]\s*(s[ií],? )?(todo )?(funciona( bien)?|bien|ok|perfecto|correcto)\s*[.;·|]?\s*(\n|$)'], 'msg': '“Funciona” no dice qué pasó. ¿Qué viste en la tabla después de intentarlo?', 'review': 'C13', 'path': 'Cambia “funciona” por lo que viste en la tabla.'},
]

# ---- example answers (fictional: a home bakery, from the material document) ----
OK_REGLAS = '''Regla 1 (validar): cuando alguien guarda un pedido, si la fecha de entrega ya pasó, entonces no se guarda. La persona ve: “Elige una fecha desde hoy”. Corre en el servidor.
Regla 2 (calcular): cuando se agrega un producto, si el pedido está abierto, entonces el total es la suma de sus productos. La persona ve: el total nuevo. Corre en el servidor.
Regla 3 (controlar un cambio): cuando alguien edita un pedido, si su estado es Entregado, entonces no se cambia. La persona ve: “Un pedido entregado ya no se edita”. Corre en el servidor.'''
OK_FICHA = '''Campo | Tipo | ¿Obligatorio? | Valor predeterminado | Pantalla
Fecha de entrega | Fecha | Sí | Ninguno | Lista y formulario
Estado | Lista cerrada: Recibido, En preparación, Entregado | Sí | Recibido | Lista
Cliente | Vínculo | Sí | Ninguno | Formulario
Nota | Texto | No | Vacía | Detalle'''
OK_REL = '''Un cliente tiene muchos pedidos, y cada pedido pertenece a un cliente.
El vínculo vive en Pedido.
A quién pertenece cada registro: cada pedido pertenece a la clienta que lo hizo.'''

G_COMUN = '''
## Datos: entidad, registro, campo y relación (diapositivas 11 a 20)
Entidad: el tipo de cosa que la app administra (Solicitud, Pedido, Turno), un sustantivo en singular. No es una pantalla (“Inicio”, “Panel”) ni una acción (“organizar”). Un sustantivo sin datos propios, como la categoría, suele ser un campo. Tres entidades como máximo.
Cada campo tiene tres decisiones: tipo (texto, número, fecha y hora, sí o no, lista cerrada, vínculo; un documento o imagen va como archivo), obligatorio y valor predeterminado. Una fecha guardada como texto se ve bien hasta que hay que ordenar o calcular un atraso. Un campo que no se usa en ninguna pantalla se quita. Una lista cerrada evita que convivan “listo”, “Listo” y “terminado”. Lo que se quiere filtrar va en la tabla; lo que se quiere abrir es un archivo, y la tabla guarda solo la referencia.
Relación en una oración: “un [A] tiene muchos [B], y cada [B] pertenece a un [A]”. El vínculo vive siempre del lado de “muchos”. Débil: copiar el nombre como texto. Fuerte: cada pedido apunta a un registro de Clientes. También se anota a quién pertenece cada registro; en la sesión 5 eso decide quién puede verlo.
Ejemplo ficticio de una pastelería en casa: entidades Cliente, Pedido y Producto. Pedido: fecha de entrega (fecha, obligatoria), estado (lista: Recibido, En preparación, Entregado; predeterminado Recibido), cliente (vínculo).

## Reglas (diapositivas 25 a 28)
Cuatro piezas: cuándo, si, entonces, qué ve la persona. Se comprueba con sí o no. Tres tipos: validar (impide guardar algo incompleto o imposible), calcular (obtiene un dato a partir de otros), controlar un cambio (decide qué ocurre al cambiar de estado). El formulario avisa, el servidor decide: toda regla que importa corre en el servidor. Si una regla anota un dato, ese dato necesita su campo. Al navegador se lo puede saltar quien use otra pantalla u otra herramienta: sirve para avisar, no para proteger.
Débil: “que valide bien la fecha”. Fuerte: “Cuando alguien guarda un pedido, si la fecha de entrega ya pasó, entonces no se guarda y aparece ‘Elige una fecha desde hoy’”.

## Comprobar (diapositiva 37)
Se escribe el intento antes de hacerlo. Cada regla se prueba por dos caminos: al crear y al editar un registro que ya existe. Se mira la tabla, además de la pantalla. Débil: “funciona”. Fuerte: “Al crear, se bloquea. Al editar, dejó guardar; lo pedí en el servidor y ahora se bloquea”. Si la plataforma programó una regla para correr una vez al día, el cambio no se ve al instante.
'''

PAGES = [
{'id': 'vc-s03-class-es', 'session': 3, 'kind': 'class', 'minutes': 73, 'minutes_text': '73 minutos en tres prácticas', 'h1': 'Práctica en clase: tu mapa de datos y tus tres reglas',
 'warn': 'Usa solo datos ficticios: nombres, correos y registros inventados, también en las capturas. Nada confidencial.',
 'coach_where': 'convierte su especificación en un mapa de datos y tres reglas de negocio, los construye en su plataforma y los comprueba',
 'coach_never': 'Nunca escribas el mapa, la ficha ni las reglas por el estudiante: haz una sola pregunta por vez.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · El viaje de un clic: elegir (1 min), preguntar (4 min) y revisar (3 min)'},
  {'id': 't1', 'h3': 'El viaje de un clic en tu producto', 'instr': 'Elige la acción más importante de tu producto y el botón exacto que la dispara. Pide a tu plataforma, <b>sin construir</b>, que describa qué pasa, y pega la respuesta. Después dibuja las cinco paradas con <b>una palabra en cada flecha</b>: qué viaja.',
   'prompts': [('Prompt para copiar: calentamiento, el viaje de un clic', P_CLIC)],
   'aid': 'Usa el modo para conversar o planear, así la plataforma no cambia nada. Si la respuesta dice que nada se guarda en una tabla, anótalo: es un hallazgo y se resuelve en la última práctica.',
   'label': 'El viaje de mi clic', 'rows': 11, 'ph': 'Acción principal: …\nBotón que la dispara: …\nRespuesta de la plataforma: …\nPantalla → (…) → pedido → (…) → servidor → (…) → tabla → (…) → respuesta\nQué corre en el navegador: …\nQué tendría que revisar el servidor: …'},
  {'stage': 'Práctica 2 · Etapa A: entidades (8 min)'},
  {'id': 't2', 'h3': 'Tu especificación y tus historias, a la vista', 'instr': 'Trae tu especificación de la sesión 2, con sus historias de usuario. Léela y <b>marca los sustantivos</b>: de ahí salen tus entidades y tus campos.',
   'bring': ('vc-s02-class-es#t4,t6,t7', 'Traer mi especificación de la sesión 2'),
   'aid': 'Si la cambiaste en casa, pega aquí la versión final. Si no la tienes, usa tu brief de la sesión 1.',
   'label': 'Mi especificación y mis historias de usuario', 'rows': 8, 'ph': 'Pega aquí tu especificación …\nComo …, quiero …, para …'},
  {'id': 't3', 'h3': 'Tus entidades', 'instr': 'En cada sustantivo decide: <b>¿tabla propia o campo dentro de otra?</b> Elige máximo tres entidades y escribe un registro de ejemplo de cada una, con datos ficticios.',
   'aid': 'Un sustantivo sin datos propios suele ser un campo. En la app de solicitudes, “categoría” es un campo.',
   'label': 'Sustantivos, decisión y registros de ejemplo', 'rows': 10, 'ph': 'Sustantivo · tabla propia o campo de …\n… · …\n… · …\n… · …\nEntidad 1: … · registro de ejemplo: …\nEntidad 2: … · registro de ejemplo: …\nEntidad 3: … · registro de ejemplo: …'},
  {'stage': 'Práctica 2 · Etapa B: campos (12 min)'},
  {'id': 't4', 'h3': 'La ficha de tu entidad principal', 'instr': 'Una línea por campo. Decide el tipo, si es obligatorio y su valor predeterminado. Marca lo que va como archivo y <b>quita todo campo que no uses en una pantalla</b>.',
   'aid': 'Tipos: texto, número, fecha y hora, sí o no, lista cerrada, vínculo, archivo.',
   'label': 'Ficha de campos', 'rows': 9, 'ph': 'Entidad principal: …\nCampo | Tipo | ¿Obligatorio? | Valor predeterminado | Pantalla donde se usa\n… | … | … | … | …\n… | … | … | … | …\n… | … | … | … | …\n… | … | … | … | …'},
  {'stage': 'Práctica 2 · Etapa C: relaciones (5 min)'},
  {'id': 't5', 'h3': 'Relaciones y vínculos', 'instr': 'Escribe cada relación como una oración. Marca de qué lado vive el vínculo y <b>a quién pertenece cada registro</b>. Después lee el mapa a tu pareja.',
   'label': 'Relaciones de mi mapa', 'rows': 6, 'ph': 'Un … tiene muchos …, y cada … pertenece a un …\nEl vínculo vive en: …\nA quién pertenece cada registro: …'},
  {'stage': 'Práctica 3 · Etapa A: proponer (10 min)'},
  {'id': 't6', 'h3': 'La propuesta de la plataforma', 'instr': 'Pide la propuesta con el prompt 1 y responde sus preguntas. Pega aquí lo que propuso, revísalo con las seis preguntas y escribe <b>qué aceptaste, cambiaste o quitaste, y por qué</b>. No construyas antes de aprobar.',
   'prompts': [('Prompt 1 para copiar: pide el modelo de datos antes de construir', P1)], 'table': SEIS,
   'checks': ['Marqué en el historial la versión actual de mi app', 'Guardé la versión que apruebo'],
   'label': 'Propuesta, seis respuestas y mi decisión', 'rows': 12, 'ph': 'Propuesta de la plataforma: …\n1. Cada historia tiene dónde guardarse: sí o no\n2. Tipos correctos: sí o no\n3. Vínculos y no nombres copiados: sí o no\n4. Entiendo cada campo agregado: sí o no\n5. Claro qué va como archivo: sí o no\n6. Solo los datos personales necesarios: sí o no\nQué acepté, cambié o quité, y por qué: …'},
  {'stage': 'Práctica 3 · Etapa B: construir (15 min)'},
  {'id': 't7', 'h3': 'Tus tres reglas, en cuatro piezas', 'instr': 'Construye el modelo con el prompt 2, abre la tabla y busca un registro. Después agrega tus reglas con el prompt 3, <b>una por ronda</b>. Escribe aquí las tres, su tipo y dónde corre cada una.',
   'prompts': [('Prompt 2 para copiar: construye el modelo aprobado', P2), ('Prompt 3 para copiar: agrega una regla por ronda', P3)], 'table': TIPOS_T,
   'checks': ['Abrí la tabla y encontré un registro'],
   'aid': 'Con poco tiempo, basta una regla construida y dos escritas.',
   'label': 'Mis tres reglas', 'rows': 10, 'ph': 'Regla 1 (validar): cuando …, si …, entonces … La persona ve: “…”. Corre en: …\nRegla 2 (calcular): cuando …, si …, entonces … La persona ve: “…”. Corre en: …\nRegla 3 (controlar un cambio): cuando …, si …, entonces … La persona ve: “…”. Corre en: …'},
  {'stage': 'Práctica 3 · Etapa C: comprobar (15 min)'},
  {'id': 't8', 'h3': 'Intenta romper cada regla', 'instr': 'Escribe el intento antes de hacerlo. Prueba cada regla <b>al crear y al editar</b> un registro que ya existe, y anota qué pasó de verdad. Corrige una sola cosa y prueba otra vez.',
   'aid': 'Mira siempre la tabla, además de la pantalla.', 'checks': ['Guardé una captura de la tabla y mis tres reglas'],
   'label': 'Resultado de cada regla', 'rows': 11, 'ph': 'Regla 1. Al crear intenté: … Esperaba: … Pasó: …\nAl editar intenté: … Esperaba: … Pasó: …\nRegla 2. Al crear intenté: … Esperaba: … Pasó: …\nAl editar intenté: … Esperaba: … Pasó: …\nRegla 3. Al crear intenté: … Esperaba: … Pasó: …\nAl editar intenté: … Esperaba: … Pasó: …'},
 ],
 'offline': {
  'first_line': {'t1': 'la acción más importante de tu producto y su botón.', 't2': 'para quién es tu producto y qué problema tiene.', 't3': 'un sustantivo de tu especificación, y si es tabla o campo.', 't4': 'un campo, su tipo y si es obligatorio.', 't5': 'una relación entre dos de tus entidades, en una oración.', 't6': 'una entidad que propuso la plataforma.', 't7': 'una regla que empiece con “cuando”.', 't8': 'qué intentaste al crear un registro.'},
  'ok': {'t1': 'Cada flecha dice qué viaja y ya separaste el navegador del servidor. Si algo falla, ¿en cuál de las cinco paradas mirarías primero?', 't2': 'Está a la vista. Ahora léela buscando una sola cosa: los sustantivos.', 't3': 'Tus entidades son cosas y tienen un registro de ejemplo. ¿Alguna podría ser solo un campo de otra?',
         't4': 'Cada campo tiene sus decisiones. Recorre la ficha una vez más: ¿hay alguno que no uses en ninguna pantalla?', 't5': 'La relación se lee en los dos sentidos y el vínculo tiene su lugar. Lee el mapa a tu pareja.', 't6': 'Revisaste antes de aprobar y diste una razón. Guarda esa versión: es la que construyes.',
         't7': 'Tres reglas, una de cada tipo, con lo que ve la persona. Ahora escribe cómo intentarías romper cada una.', 't8': 'Probaste por los dos caminos y dices qué pasó. Si algo falló, corrige una sola cosa y repite el mismo intento.'},
  'rules': {
   't1': [{'min_len': 200, 'msg': 'Faltan partes: la acción y su botón, la respuesta de la plataforma, las cinco paradas, y qué corre en el navegador y en el servidor.', 'review': 'C2', 'path': 'Completa el viaje de tu clic.'},
          {'none': [r'\[bot[oó]n\]'], 'msg': 'Quedó un espacio entre corchetes. ¿Cuál es el botón exacto?', 'review': 'C2', 'path': 'Escribe el nombre exacto del botón.'},
          {'any': [r'^(?=[\s\S]*(pantalla|formulario))(?=[\s\S]*servidor)(?=[\s\S]*tabla)(?=[\s\S]*(respuesta|vuelve|regresa))'], 'msg': 'Son cinco paradas: pantalla, pedido, servidor, tabla y respuesta. ¿Cuál falta en tu dibujo?', 'review': 'C1', 'path': 'Completa las cinco paradas del viaje.'},
          {'none': [r'(→|->|>)\s*\(?\s*(los |unos )?(datos|informaci[oó]n|la informaci[oó]n)\s*\)?\s*(→|->|>|\n|$)'], 'msg': 'En una flecha dice solo “datos”, y eso no alcanza. ¿Qué viaja exactamente ahí?', 'review': 'C2', 'path': 'Escribe en cada flecha qué viaja.'},
          {'any': [r'navegador'], 'msg': '¿Qué parte corre en el navegador de la persona? Es lo que pasa antes de que algo viaje.', 'review': 'C1', 'path': 'Marca qué corre en el navegador.'}],
   't2': [{'min_len': 150, 'msg': 'Falta tu especificación completa, con sus historias de usuario. Tráela o pégala: sin ella no hay de dónde sacar los datos.', 'review': 'C7', 'path': 'Pega tu especificación con sus historias.'}],
   't3': [{'min_len': 130, 'msg': 'Faltan partes: los sustantivos con su decisión, y cada entidad con un registro de ejemplo.', 'review': 'C7', 'path': 'Completa la lista de sustantivos y tus entidades.'},
          {'any': [r'^(?=[\s\S]*(tabla|entidad))(?=[\s\S]*campo)'], 'msg': 'En cada sustantivo falta la decisión: ¿tabla propia o campo dentro de otra?', 'review': 'C7', 'path': 'Decide si cada sustantivo es tabla o campo.'}] + R_ENT +
         [{'none': [r'entidad\s*4' + Z, r'entidades\s*:[^\n]*(,[^\n,]+){3,}', r'cuatro entidades'], 'msg': 'Hay más de tres entidades, y para una primera versión es mucho. ¿Cuáles necesita tu escenario principal?', 'review': 'C7', 'path': 'Deja tres entidades como máximo.'},
          {'any': [r'ejemplo', r'registro'], 'msg': 'Falta un registro de ejemplo por entidad. ¿Cómo se vería una fila de esa tabla, con datos ficticios?', 'review': 'C3', 'path': 'Escribe un registro de ejemplo de cada entidad.'}],
   't4': R_FICHA + [{'any': [r'pantalla', r'\bla lista' + Z, r'formulario', r'detalle', r'inicio', r'se (usa|ve|muestra) en', r'(\|[^|\n]+){4,}'], 'msg': '¿En qué pantalla se usa cada campo? El que no aparece en ninguna se quita.', 'review': 'C4', 'path': 'Escribe en qué pantalla se usa cada campo.'}],
   't5': [{'min_len': 90, 'msg': 'Faltan partes: la relación en una oración, dónde vive el vínculo y a quién pertenece cada registro.', 'review': 'C5', 'path': 'Completa las relaciones de tu mapa.'}] + R_REL +
         [{'any': [r'a qui[eé]n', r'due[ñn][oa]', r'pertenece[n]? a (la|el|su|quien|cada|esa|ese)' + Z, r'\bes de (la|el|quien|su)' + Z], 'msg': '¿A quién pertenece cada registro? En la sesión 5 eso decide quién puede verlo.', 'review': 'C7', 'path': 'Anota a quién pertenece cada registro.'}],
   't6': [{'min_len': 220, 'msg': 'Faltan partes: lo que propuso la plataforma, las seis respuestas y tu decisión.', 'review': 'C11', 'path': 'Completa la revisión de la propuesta.'},
          {'none': [r'\b(acept[eé]|aprob[eé]) (todo|tal cual|sin cambios)' + Z + r'(?![^\n]*(porque|ya que|despu[eé]s de))'], 'msg': 'Aprobar sin leer es dejar que otro decida. Elige un campo agregado: ¿para qué sirve?', 'review': 'C11', 'path': 'Lee la propuesta campo por campo antes de aprobar.'},
          {'any': [r'(?:(?:^|[\s:·|(.,-])(?:s[ií]|no)(?=[\s·|).,;:]|$)[\s\S]*?){6}'], 'msg': 'Faltan respuestas. Son seis preguntas, y cada una se responde con sí o no, con tu mapa al lado.', 'review': 'C11', 'path': 'Responde las seis preguntas con sí o no.'},
          {'any': [r'\b(acept[eé]|cambi[eé]|quit[eé]|elimin[eé]|saqu[eé]|dej[eé]|agregu[eé]|ped[ií] que)' + Z], 'msg': '¿Qué aceptaste, cambiaste o quitaste de la propuesta?', 'review': 'C11', 'path': 'Escribe qué cambiaste de la propuesta.'},
          {'any': [r'\b(porque|para|ya que|as[ií]|no (lo|la|los|las) (uso|usamos|necesito|ped[ií])|no hace(n)? falta|sobra(n|ba|ban)?)' + Z], 'msg': 'Falta la razón. ¿Por qué lo quitaste o lo dejaste?', 'review': 'C11', 'path': 'Escribe por qué tomaste esa decisión.'}],
   't7': R_REGLAS,
   't8': [{'min_len': 220, 'msg': 'Faltan resultados. Por cada regla van el intento al crear, el intento al editar, lo esperado y lo que pasó.', 'review': 'C13', 'path': 'Completa los resultados de las tres reglas.'}] + R_RESULT +
         [{'any': [r'esper', r'deb[ií]a', r'deber[ií]a', r'ten[ií]a que'], 'msg': '¿Qué esperabas que pasara? Sin eso no se sabe si el resultado está bien.', 'review': 'C13', 'path': 'Escribe lo que esperabas en cada intento.'}]},
  'all_pass': 'Tienes el mapa, tres reglas y los resultados por dos caminos. Guarda todo en la carpeta de tu producto, con la captura de la tabla.', 'all_pass_review': 'C15'},
 'grounding': '''# Material de referencia: Sesión 3, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: convertir la especificación de la sesión 2 en un mapa de datos y tres reglas de negocio, construirlos en la plataforma y comprobarlos. Tres prácticas: 8, 25 y 40 minutos. Solo datos ficticios.

## El viaje de un clic (diapositivas 6, 7 y 9)
Cinco paradas: pantalla, pedido, servidor, tabla, respuesta. Cada flecha dice qué viaja. Débil: “datos”. Fuerte: “solicitud nueva”. La pantalla corre en el navegador de la persona; el servidor comprueba quién es y si puede, y la tabla guarda. Si la plataforma responde que nada se guarda en una tabla, es un hallazgo, no un error del estudiante.
''' + G_COMUN + '''
## De la especificación al mapa (diapositiva 19)
Se lee cuatro veces: sustantivos (entidades y campos), “un” y “varios” (relaciones), verbos (operaciones), “debe”, “no” y “si” (reglas).

## Revisar la propuesta (diapositivas 33 a 35)
Seis preguntas de sí o no: cada historia tiene dónde guardarse, tipos correctos, vínculos y no nombres copiados, se entiende cada campo agregado, qué va como archivo, solo los datos personales necesarios. Se aprueba después de leer y se dice qué se aceptó, cambió o quitó y por qué. Las reglas entran una por ronda: si entran tres juntas y algo falla, nadie sabe cuál fue.

## Fuera del alcance del coach
No escribe el mapa, la ficha ni las reglas, no enseña sintaxis de código, no compara plataformas ni da precios. Los permisos son de la sesión 5 y el diseño de la pantalla, de la sesión 4. Si aparece un dato que parece real, pide reemplazarlo antes de seguir.
''',
 'tests': {
  't1': {'good': ['Acción principal: guardar un pedido.\nBotón que la dispara: Guardar pedido.\nRespuesta de la plataforma: el formulario revisa los campos, envía el pedido, el servidor lo guarda en la tabla y la lista se actualiza.\nPantalla → (pedido nuevo) → pedido → (solicitud de guardar) → servidor → (fila nueva) → tabla → (pedido guardado) → respuesta\nQué corre en el navegador: el aviso de campo vacío.\nQué tendría que revisar el servidor: la fecha de entrega.'],
         'weak': [('El botón Guardar guarda el pedido', 'Faltan partes'), ('Acción principal: guardar un pedido.\nBotón: Guardar pedido.\nRespuesta: el formulario envía el pedido y el servidor lo guarda.\nPantalla → (datos) → pedido → (datos) → servidor → (fila) → tabla → (ok) → respuesta\nNavegador: el aviso. Servidor: la fecha.', 'no alcanza')]},
  't2': {'good': 'Para quién: quien atiende una pastelería en casa. Problema: los pedidos llegan por mensaje y se olvidan fechas. Como pastelera, quiero ver los pedidos de mañana, para saber qué preparar hoy.', 'weak': [('Una app de pedidos', 'Falta tu especificación')]},
  't3': {'good': ['Cliente · tabla propia\nPedido · tabla propia\nProducto · tabla propia\nEstado · campo de Pedido\nFecha de entrega · campo de Pedido\nEntidad 1: Cliente · registro de ejemplo: Carla P.\nEntidad 2: Pedido · registro de ejemplo: torta de manzana, viernes, Recibido\nEntidad 3: Producto · registro de ejemplo: torta de manzana'],
         'weak': [('Cliente, pedido y producto', 'Faltan partes'), ('Pedido · tabla propia\nEstado · campo de Pedido\nEntidad 1: Pedido · registro de ejemplo: torta, viernes\nEntidad 2: Panel de inicio · registro de ejemplo: los pedidos de hoy y de mañana', 'parece una pantalla'), ('Turno · tabla propia\nFecha · campo de Turno\nEntidad 1: organizar turnos · registro de ejemplo: turno del lunes por la mañana, con dos personas anotadas y una en espera', 'no una acción')]},
  't4': {'good': ['Entidad principal: Pedido\n' + OK_FICHA, 'Entidad principal: Pedido\nFecha de entrega: fecha, obligatoria, sin valor predeterminado, en la lista\nEstado: lista cerrada, obligatorio, predeterminado Recibido, en la lista\nCliente: vínculo, obligatorio, en el formulario'],
         'weak': [('Fecha, estado y cliente', 'incompleta'), ('Entidad principal: Pedido\n' + OK_FICHA.replace('| Fecha |', '| Texto |'), 'guardada como texto'), ('Pedido\nFecha de entrega, tipo fecha y hora, se usa en la pantalla de la lista\nEstado, tipo lista cerrada, se usa en la pantalla de la lista\nCliente, tipo vínculo, se usa en el formulario', 'obligatorios')]},
  't5': {'good': OK_REL, 'weak': [('Cliente y pedido se conectan', 'Faltan partes'), (OK_REL.replace('vive en Pedido', 'vive en Cliente'), 'de qué lado'), (OK_REL.replace('El vínculo vive en Pedido.\n', ''), 'qué lado vive')]},
  't6': {'good': 'Propuesta de la plataforma: Pedido con fecha, estado, cliente y un campo de prioridad agregado. Cliente con nombre y dirección.\n1. Historias: sí\n2. Tipos: no, la fecha era texto\n3. Vínculos: sí\n4. Campos agregados: no\n5. Archivos: sí\n6. Datos personales: no\nQuité prioridad porque no la uso en ninguna pantalla y cambié la fecha.',
         'weak': [('Propuso tres tablas y me sirven', 'Faltan partes'), ('Propuesta de la plataforma: Pedido con fecha, estado, cliente y un campo de prioridad agregado. Cliente con nombre y dirección. Producto con nombre y precio. También propuso una tabla de categorías. La leí rápido y acepté todo.', 'sin leer'), ('Propuesta de la plataforma: Pedido con fecha, estado, cliente y un campo de prioridad agregado. Cliente con nombre y dirección. Producto con nombre y precio. También propuso una tabla de categorías, y yo quité esa tabla de la propuesta.', 'seis preguntas')]},
  't7': {'good': OK_REGLAS, 'weak': [('Que la fecha sea válida', 'Faltan reglas'), (OK_REGLAS.replace('(calcular)', '(validar)'), 'de qué tipo'), (OK_REGLAS.replace(' Corre en el servidor.', ''), 'Dónde corre'), (OK_REGLAS.replace('entonces el total es', 'el total es'), 'falta una pieza')]},
  't8': {'good': 'Regla 1. Al crear intenté: una entrega de ayer. Esperaba: que no guardara. Pasó: se bloquea.\nAl editar intenté: cambiar la fecha a ayer. Esperaba: lo mismo. Pasó: dejó guardar; lo pedí en el servidor y ahora se bloquea.\nRegla 2. Al crear: el total suma bien dos productos. Al editar: quité uno y el total bajó.\nRegla 3. Al editar un pedido entregado: no cambia y sale el mensaje.',
         'weak': [('Las tres reglas funcionan', 'Faltan resultados'), ('Regla 1. Al crear intenté guardar con una entrega de ayer. Esperaba que no guardara. Pasó: se bloquea y sale el mensaje.\nRegla 2. Al crear un pedido con dos productos esperaba la suma. Pasó: el total aparece.\nRegla 3. Al crear un pedido entregado aparece en la lista.', 'al editar')]},
 }},

{'id': 'vc-s03-home-es', 'session': 3, 'kind': 'home', 'minutes': 60, 'h1': 'Práctica en casa: termina tu mapa y prueba tus reglas',
 'warn': 'Solo datos ficticios: nombres, correos, teléfonos y registros inventados. Nada que identifique a una persona real, tampoco en las capturas.',
 'coach_where': 'cierra el mapa de datos y las tres reglas de su producto, construidos en su plataforma y comprobados',
 'coach_never': 'Nunca escribas el mapa, la ficha ni las reglas por el estudiante: haz una sola pregunta por vez.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Termina las reglas que faltan'},
  {'id': 't1', 'h3': 'Tus tres reglas y dónde corre cada una', 'instr': 'Una regla de cada tipo. Construye las que faltan <b>una por ronda</b>, con el prompt 3 de la clase, y pide que se apliquen en el servidor y no solo en el formulario.',
   'prompts': [('Prompt 3 para copiar: agrega una regla por ronda', P3)], 'bring': ('vc-s03-class-es#t7', 'Traer mis reglas de la práctica en clase'),
   'label': 'Mis tres reglas, versión final', 'rows': 9, 'ph': 'Regla 1 (validar): cuando …, si …, entonces … La persona ve: “…”. Corre en: …\nRegla 2 (calcular): cuando …, si …, entonces … La persona ve: “…”. Corre en: …\nRegla 3 (controlar un cambio): cuando …, si …, entonces … La persona ve: “…”. Corre en: …'},
  {'stage': 'Carga ocho registros ficticios y prueba cada regla por dos caminos'},
  {'id': 't2', 'h3': 'Ocho registros y la tabla de resultados', 'instr': 'Completa ocho registros inventados. Incluye <b>uno con los campos opcionales vacíos</b> y, si usas fechas, uno atrasado. Después prueba cada regla al crear un registro y al editar uno que ya existe, y anota lo que esperabas y lo que pasó de verdad.',
   'checks': ['Mis ocho registros ficticios aparecen en la tabla, no solo en la pantalla'],
   'label': 'Mis registros y los resultados', 'rows': 10, 'ph': 'Mis ocho registros. El que tiene campos vacíos: … El atrasado: …\nRegla · al crear: esperaba y pasó · al editar: esperaba y pasó\n1. … · … · …\n2. … · … · …\n3. … · … · …'},
  {'stage': 'Compara lo construido con tu mapa'},
  {'id': 't3', 'h3': 'Lo que devolvió el prompt 4', 'instr': 'Usa el prompt 4 y lee la lista completa antes de cambiar algo. En cada punto decide: a veces el equivocado es el mapa y a veces es la tabla.',
   'prompts': [('Prompt 4 para copiar: compara lo construido con tu mapa', P4)],
   'label': 'La lista y qué decidí en cada punto', 'rows': 7, 'ph': 'Lo que no coincide · qué decidí\n1. … · …\n2. … · …\n3. … · …\nSi no encontró diferencias, cómo lo comprobé: …'},
  {'stage': 'Corrige y actualiza la ficha'},
  {'id': 't4', 'h3': 'Ficha de campos, al día', 'instr': 'Una corrección por ronda. Para cada campo de tu entidad principal, confirma <b>el tipo, si es obligatorio y su valor predeterminado</b>. Quita los que no se usan en ninguna pantalla.',
   'bring': ('vc-s03-class-es#t4', 'Traer mi ficha de la práctica en clase'),
   'label': 'Ficha de campos, versión final', 'rows': 8, 'ph': 'Entidad principal: …\nCampo | Tipo | ¿Obligatorio? | Valor predeterminado | Pantalla donde se usa\n… | … | … | … | …\n… | … | … | … | …\n… | … | … | … | …'},
  {'id': 't5', 'h3': 'El mapa final', 'instr': 'Entidades, campos y relaciones, <b>tal como quedaron en las tablas</b> de tu plataforma. Si tu plataforma guarda instrucciones del proyecto, pega ahí este mapa.',
   'bring': ('vc-s03-class-es#t3,t5', 'Traer mis entidades y relaciones de la práctica en clase'),
   'label': 'Mapa final', 'rows': 9, 'ph': 'Entidades y sus campos\n…: …, …, …\n…: …, …, …\nRelaciones\nUn … tiene muchos …, y cada … pertenece a un …\nEl vínculo vive en: …\nA quién pertenece cada registro: …'},
  {'stage': 'Guarda la evidencia'},
  {'id': 't6', 'h3': 'Una línea: qué quitaste y por qué', 'instr': 'Escribe qué quitaste de la propuesta de la plataforma <b>y por qué</b>. Después guarda en la carpeta de tu producto una página con el mapa, la ficha, las reglas y los resultados.',
   'checks': ['Guardé una captura de la pantalla que más uso, para la próxima sesión'],
   'label': 'Lo que quité de la propuesta', 'rows': 3, 'ph': 'Quité …, porque …',
   'assemble': (['t5', 't4', 't1', 't2', 't3', 't6'], 'Copiar mi página de evidencia')},
  {'stage': 'Para reflexionar'},
  {'id': 't7', 'h3': 'La regla que nadie escribió', 'instr': '¿Qué regla estaba cumpliendo tu producto <b>sin que la hubieras escrito</b>? ¿La dejaste, la cambiaste o la quitaste, y por qué?',
   'label': 'Mi reflexión', 'rows': 4, 'ph': 'Mi producto ya cumplía esta regla: …\nLa dejé, la cambié o la quité, porque …'},
 ],
 'offline': {
  'first_line': {'t1': 'una regla que empiece con “cuando”.', 't2': 'qué pasó al crear un registro que rompe tu primera regla.', 't3': 'lo primero que no coincide entre tu app y tu mapa.', 't4': 'un campo, su tipo y si es obligatorio.', 't5': 'una de tus tablas y sus campos.', 't6': 'un campo o una tabla que no pediste.', 't7': 'algo que tu app hacía sola, sin que lo pidieras.'},
  'ok': {'t1': 'Tres reglas, una de cada tipo, con lo que ve la persona y dónde corren.', 't2': 'Los resultados dicen qué pasó por los dos caminos. Si algo no coincidió con lo que esperabas, ya tienes la corrección siguiente.', 't3': 'Leíste la lista y decidiste punto por punto. Ahora haz una corrección por ronda.',
         't4': 'La ficha tiene sus decisiones. Compárala una vez con la tabla real: ¿coinciden los nombres y los tipos?', 't5': 'El mapa tiene entidades, relaciones y a quién pertenece cada registro. Ábrelo junto a tus tablas y confirma que dicen lo mismo.', 't6': 'Quitaste algo y diste la razón. Copia tu página de evidencia y guárdala con la captura.', 't7': 'Encontraste una regla que nadie había escrito y tomaste la decisión. Agrégala a tu lista si la dejaste.'},
  'rules': {
   't1': R_REGLAS,
   't2': [{'min_len': 200, 'msg': 'Faltan resultados. Por cada regla van lo que esperabas y lo que pasó, al crear y al editar.', 'review': 'C13', 'path': 'Completa la tabla de resultados.'}] + R_RESULT +
         [{'any': [r'vac[ií][oa]s?' + Z, r'sin (nota|completar|llenar)', r'opcional'], 'msg': '¿Cuál de tus ocho registros tiene los campos opcionales vacíos? Ese caso muestra si la pantalla aguanta un dato que falta.', 'review': 'C15', 'path': 'Agrega un registro con los campos opcionales vacíos.'}],
   't3': [{'min_len': 100, 'msg': 'Falta la lista que devolvió el prompt 4, o lo que decidiste en cada punto.', 'review': 'C14', 'path': 'Pega la lista del prompt 4 y decide en cada punto.'},
          {'none': [r'^\W*(todo (coincide|bien|est[aá] bien)|no (hay|encontr[oó]) (diferencias|nada))[^\n]{0,60}$'], 'msg': 'Si no hay diferencias, ¿cómo lo comprobaste? Di qué tabla abriste y qué comparaste.', 'review': 'C14', 'path': 'Escribe cómo comprobaste que no hay diferencias.'},
          {'any': [r'\b(decid' + W + r'|cambi' + W + r'|quit' + W + r'|correg' + W + r'|corrij' + W + r'|dej[eoé]' + W + r'|agreg' + W + r'|actualic' + W + r'|ajust' + W + r'|mapa|se queda|ped[ií]|compar' + W + r'|abr[ií])' + Z], 'msg': 'Está la lista, pero falta tu decisión. En cada punto, ¿se corrige el mapa o la tabla?', 'review': 'C14', 'path': 'Decide en cada punto si cambias el mapa o la tabla.'}],
   't4': R_FICHA,
   't5': [{'min_len': 180, 'msg': 'El mapa está incompleto. Van las entidades con sus campos, las relaciones y a quién pertenece cada registro.', 'review': 'C7', 'path': 'Completa el mapa final.'}] + R_ENT + R_REL +
         [{'any': [r'a qui[eé]n', r'due[ñn][oa]', r'pertenece[n]? a (la|el|su|quien|esa|ese)' + Z, r'\bes de (la|el|quien|su)' + Z], 'msg': '¿A quién pertenece cada registro? En la sesión 5 eso decide quién puede verlo.', 'review': 'C7', 'path': 'Anota a quién pertenece cada registro.'}],
   't6': [{'none': [r'^\W*(no quit[eé] nada|nada|ninguno|ninguna)\W*$'], 'msg': 'La plataforma casi siempre agrega algo. Mira la tabla: ¿qué campo no usas en ninguna pantalla?', 'review': 'C11', 'path': 'Busca en la tabla un campo que nadie pidió.'},
          {'any': [r'\b(porque|ya que|para (no|que|evitar)|no (lo|la|los|las) (uso|usamos|necesito|us[aá]bamos)|no hace falta|sobraba)' + Z], 'msg': 'Falta la razón. ¿Por qué lo quitaste?', 'review': 'C11', 'path': 'Escribe por qué lo quitaste.'}],
   't7': [{'min_len': 70, 'msg': '¿Qué regla era, y qué hiciste con ella? Faltan la regla o tu decisión.', 'review': 'C8', 'path': 'Completa la reflexión: la regla y tu decisión.'},
          {'any': [r'\b(dej[eé]|cambi[eé]|quit[eé]|dejarla|cambiarla|quitarla|mantuve|se queda|elimin[eé])' + Z], 'msg': '¿La dejaste, la cambiaste o la quitaste?', 'review': 'C8', 'path': 'Decide qué haces con la regla que nadie escribió.'},
          {'any': [r'\b(porque|ya que|para|as[ií]|pues)' + Z], 'msg': 'Falta el porqué. ¿Qué pasaría con tu usuario si la regla no estuviera?', 'review': 'C8', 'path': 'Escribe por qué tomaste esa decisión.'}]},
  'all_pass': 'Tu mapa y tus tres reglas están cerrados y comprobados. Guarda la página en la carpeta de tu producto y trae la captura de la pantalla que más usas.', 'all_pass_review': 'C15'},
 'grounding': '''# Material de referencia: Sesión 3, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: dejar listos el mapa de datos y las tres reglas, construidos en la plataforma y comprobados (diapositiva 41). 60 minutos. Solo datos ficticios.

## El orden del trabajo
Terminar las reglas, una por ronda. Cargar ocho registros ficticios: uno con los campos opcionales vacíos y, si hay fechas, uno atrasado. Probar cada regla al crear y al editar. Comparar lo construido con el mapa. Corregir una cosa por ronda y actualizar la ficha. Guardar la evidencia en una página, con una captura de la pantalla que más se usa.
''' + G_COMUN + '''
## Comparar con el prompt 4 (diapositiva 40)
La plataforma devuelve una lista de lo que no coincide y no corrige nada. El estudiante lee la lista completa y decide en cada punto si se corrige el mapa o la tabla. Débil: “todo coincide”. Fuerte: “Agregó prioridad. La quito de la tabla, porque no la uso en ninguna pantalla”. Si no hay diferencias, explica cómo lo comprobó.

## Una línea y una reflexión (diapositivas 23, 33 y 34)
Qué se quitó de la propuesta, con una razón. Qué regla cumplía el producto sin que nadie la hubiera escrito, y si se dejó, se cambió o se quitó. Si no escribiste una regla, algo la decidió por ti.

## Qué es una buena entrega
Reporta al menos una diferencia entre lo esperado y lo real, o explica cómo comprobó que no la hay. El mapa coincide con las tablas.

## Fuera del alcance del coach
No escribe el mapa, la ficha ni las reglas, no enseña código, no compara plataformas ni da precios. Los permisos son de la sesión 5 y el diseño, de la sesión 4.
''',
 'tests': {
  't1': {'good': OK_REGLAS, 'weak': [(OK_REGLAS.replace('La persona ve: ', '').replace('“Elige una fecha desde hoy”.', '').replace('el total nuevo.', '').replace('“Un pedido entregado ya no se edita”.', ''), 'Qué ve la persona')]},
  't2': {'good': 'El que tiene campos vacíos: el pedido sin nota. El atrasado: la torta del lunes.\n1. Al crear con fecha de ayer: esperaba que no guardara, se bloquea. Al editar: dejó guardar; lo pedí en el servidor y ahora se bloquea.\n2. Al crear con dos productos: suma. Al editar: quité uno y bajó.\n3. Al editar un entregado: no deja y sale el mensaje.',
         'weak': [('Cargué ocho y todo bien', 'Faltan resultados'), ('1. Al crear con fecha de ayer: esperaba que no guardara y se bloquea. Al editar: también se bloquea.\n2. Al crear con dos productos: suma los dos. Al editar: quité uno y el total bajó.\n3. Al editar un pedido entregado: no deja cambiarlo y sale el mensaje.', 'opcionales vacíos')]},
  't3': {'good': '1. La tabla Pedido tiene un campo prioridad que no está en el mapa · lo quité\n2. El nombre de la clienta está copiado como texto · pedí un vínculo', 'weak': [('Todo coincide', 'Falta la lista'), ('Todo coincide con el mapa.', 'Falta la lista'), ('1. La tabla Pedido tiene un campo de prioridad de más\n2. El nombre de la clienta aparece como texto\n3. La fecha tiene otro tipo', 'falta tu decisión')]},
  't4': {'good': 'Entidad principal: Pedido\n' + OK_FICHA, 'weak': [('Fecha y estado', 'incompleta')]},
  't5': {'good': 'Entidades: Cliente (nombre, dirección), Pedido (fecha de entrega, estado, nota), Producto (nombre, precio)\n' + OK_REL, 'weak': [('Cliente, Pedido y Producto', 'incompleto'), ('Entidades: Cliente (nombre, dirección), Pedido (fecha de entrega, estado, nota), Producto (nombre, precio)\n' + OK_REL.replace('vive en Pedido', 'vive en Cliente'), 'de qué lado')]},
  't6': {'good': 'Quité el campo prioridad, porque no lo uso en ninguna pantalla.', 'weak': [('Quité el campo prioridad', 'Falta la razón')]},
  't7': {'good': 'Mi producto ordenaba los pedidos por fecha de creación. La cambié, porque lo que importa es la fecha de entrega.', 'weak': [('Ordenaba los pedidos', 'Faltan la regla o tu decisión')]},
 }},
]
