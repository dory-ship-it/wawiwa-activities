# -*- coding: utf-8 -*-
"""Session 1. Sources: the material document (session 1), the deck VC-S01 and the Rise lessons of the session."""
from rx import *

P_BRIEF = '''Quiero construir una app pequeña para mi propio uso. Mi idea en una oración: [pega tu oración].

Primero hazme cinco preguntas cortas, una por cada parte: usuario, pantallas, datos, lógica y sensación. Espera mis respuestas.

Después escribe un brief de máximo 120 palabras con cuatro oraciones: quién la usa, qué necesita lograr, qué pantallas tiene y qué campos guarda.

No agregues funciones que no te pedí. Si algo falta, márcalo como “por decidir”.

Termina el brief con: usa solo datos ficticios.'''
P_EJEMPLO = '''Construye un sistema interno de seguimiento de solicitudes para un equipo pequeño.

El usuario es un integrante del equipo que necesita un solo lugar que reúna todo lo que el equipo tiene que atender.

Crea una pantalla de inicio que muestre lo que vence y lo que está atrasado, una página con la lista de solicitudes y un formulario para agregar una solicitud.

Cada solicitud tiene asunto, categoría, fecha límite, prioridad y estado. Permite filtrar por categoría y por estado, y actualizar el estado.

Mantén un diseño limpio y tranquilo, que se pueda usar en computadora y en celular. Usa solo datos ficticios.'''

MAP = {'C1': 'Sesión 1 · La idea en una oración (diapositivas 21 y 22)', 'C2': 'Sesión 1 · Las cinco partes y el esqueleto del brief (diapositivas 23 y 24)',
       'C3': 'Sesión 1 · De tu oración a un brief (diapositivas 25 y 26)', 'C4': 'Sesión 1 · Enviar el brief y leer lo que llega (diapositivas 31 y 32)',
       'C5': 'Sesión 1 · Las cinco pruebas (diapositiva 33)', 'C6': 'Sesión 1 · Una buena mejora cambia una cosa clara (diapositiva 34)',
       'C7': 'Sesión 1 · Práctica: tu primera app (diapositiva 35)', 'C8': 'Sesión 1 · Tarea: el registro de una página (diapositiva 37)'}

# rules used on both pages
R_ORACION = [
    {'min_len': 90, 'msg': 'La oración todavía está incompleta. Revisa las cuatro piezas: quién la usa, qué le cuesta hoy, qué hace con la app y para qué.', 'review': 'C1', 'path': 'Completa las cuatro piezas de la oración.'},
    {'none': CROWD, 'msg': 'Eso es una multitud. ¿Qué persona o grupo pequeño que tú conoces la usaría esta semana?', 'review': 'C1', 'path': 'Cambia la multitud por un usuario concreto.'},
    {'none': [r'\b(marketplace|red social|chat,? (con )?pagos|pagos,? (y )?mapas|como (uber|amazon|instagram|airbnb))' + Z], 'msg': 'Aquí hay varias apps juntas. ¿Cuál es la acción que tu usuario haría la primera semana?', 'review': 'C1', 'path': 'Deja una sola acción principal en tu oración.'},
    {'any': [r'\bpara (que|no|lograr|llegar|tener|saber|evitar|cumplir|terminar|organizar|ahorrar|recordar|entregar|devolver|encontrar|dejar|poder|perder|repartir|decidir|ver)' + Z, r'\bas[ií] ', r'resultado:?\s*\S+'], 'msg': 'Falta el resultado. Cuando la app funciona, ¿qué logra esa persona?', 'review': 'C1', 'path': 'Agrega para qué sirve: el resultado que logra tu usuario.'},
]
R_BRIEF = [
    {'min_len': 180, 'msg': 'El brief es muy corto. Lo que falte lo va a decidir la plataforma por ti. Revisa las cinco partes: usuario, interfaz, datos, lógica y sensación.', 'review': 'C2', 'path': 'Completa las cinco partes del brief.'},
    {'none': [r'\[[^\]]{3,60}\]'], 'msg': 'Quedó un espacio entre corchetes sin completar. Reemplázalo por tu texto antes de enviar.', 'review': 'C3', 'path': 'Completa los corchetes que quedaron en el brief.'},
    {'any': [r'\b(pantallas?|p[aá]ginas?|inicio|lista|formulario|vista|panel)' + Z], 'msg': '¿Qué pantallas ve tu usuario? El brief todavía no nombra ninguna.', 'review': 'C2', 'path': 'Nombra las pantallas en el brief, tres como máximo.'},
    {'any': [r'\b(campos?|guarda\w*|tiene (nombre|asunto|fecha|producto|t[ií]tulo|tema)|fecha|estado|categor[ií]a|registro|datos de|nombre de)' + Z], 'msg': '¿Qué datos hay que guardar? Nombra los campos que tiene cada registro.', 'review': 'C2', 'path': 'Agrega al brief los campos que se guardan.'},
    {'any': [r'\b(cuando|si |permite\w*|filtr\w*|orden\w*|marc\w*|avis\w*|actualiz\w*|calcul\w*|cambi\w*|muestr\w*|busc\w*)'], 'msg': '¿Qué pasa cuando alguien hace algo en la app? Falta la lógica.', 'review': 'C2', 'path': 'Agrega al brief qué hace la app cuando alguien actúa.'},
    {'any': [r'\b(dise[ñn]o|limpi[oa]|tranquil[oa]|r[aá]pid[oa]|formal|sencill[oa]|simple|colores|tono|sensaci[oó]n|c[aá]lid[oa]|alegre|celular|clar[oa]|sobri[oa])' + Z], 'msg': 'Falta la sensación. ¿Cómo debe sentirse la app: tranquila, rápida, formal?', 'review': 'C2', 'path': 'Agrega al brief cómo debe sentirse la app.'},
    {'any': [r'ficticio|inventad'], 'msg': 'Agrega la última línea del brief: usa solo datos ficticios.', 'review': 'C3', 'path': 'Termina el brief con: usa solo datos ficticios.'},
]
R_PEDIDO = [
    {'min_len': 40, 'msg': 'Muy corto. Di dónde pasa, qué quieres ver y cuándo.', 'review': 'C6', 'path': 'Escribe el pedido de mejora completo.'},
    {'none': OPINION + VAGUE, 'msg': 'Eso es una opinión y la plataforma no puede actuar sobre ella. ¿Qué verías en la pantalla si estuviera resuelto?', 'review': 'C6', 'path': 'Cambia la opinión por un comportamiento que se pueda ver.'},
    {'none': [r'\b(adem[aá]s|tambi[eé]n|aparte)' + Z], 'msg': 'Parece que hay dos cambios en un pedido. Si algo mejora o empeora, ¿cómo vas a saber cuál fue? Sepáralos.', 'review': 'C6', 'path': 'Deja un solo cambio por pedido y prueba después de cada uno.'},
]
R_PRUEBAS = [
    {'min_len': 120, 'msg': 'Faltan pruebas. Son cinco, y en cada una escribe qué pasó: funciona, falla o no probada.', 'review': 'C5', 'path': 'Anota el resultado de las cinco pruebas.'},
    {'any': lines(5), 'msg': 'Una línea por prueba, cinco líneas. La que no hiciste también se anota: “no probada”.', 'review': 'C5', 'path': 'Escribe una línea por cada una de las cinco pruebas.'},
    {'any': FAILED + [r'no probad'], 'msg': 'Todo funcionó a la primera. ¿Recargaste la página después de cambiar un estado? ¿Intentaste guardar con un campo vacío? Escribe qué viste.', 'review': 'C5', 'path': 'Vuelve a las pruebas buscando el camino que no funciona.'},
]

G_COMUN = '''
## La idea en una oración (diapositivas 21 y 22)
Cuatro piezas: una app para [quién la usa], que necesita [qué le cuesta hoy], y con ella puede [la acción principal], para lograr [el resultado]. La acción principal es una sola: si aparecen tres verbos, hay tres apps. Una red social o un marketplace con chat, pagos y mapas es demasiado para diez sesiones.
Respuesta débil: “una app de tareas” (no dice quién la usa ni para qué). Respuesta fuerte (ejemplo ficticio de la presentación): “Una app para una pastelería en casa que necesita ordenar los pedidos que recibe por mensaje, y con ella anota cada pedido y su fecha de entrega, para no olvidar ninguno”.

## Las cinco partes del brief (diapositivas 23 a 26)
Usuario: para quién es y qué le cuesta hoy. Interfaz: qué pantallas ve la gente. Datos: qué hay que guardar y en qué campos. Lógica: qué pasa cuando alguien hace algo. Sensación: cómo debe sentirse. Lo que falte, la plataforma lo decide. Máximo 120 palabras y tres pantallas. El asistente suele inventar requisitos: el estudiante quita lo que no pidió. En el brief de ejemplo quedaron abiertos a propósito los colores, el orden de la lista y los tipos de campo.

## Probar (diapositiva 33)
Cinco pruebas: agrega un registro y búscalo en la lista; cambia un estado y recarga la página; usa un filtro; mírala en tamaño de celular; deja vacío un campo obligatorio e intenta guardar. Una demo muestra el camino que funciona; una prueba busca el que no funciona. Mirar no es probar.

## Mejorar (diapositiva 34)
Un pedido describe un comportamiento, no una opinión, y pide un solo cambio. En lugar de “hazlo mejor”, “arregla el diseño” o “no funciona”: “En el inicio muestra primero lo atrasado y luego el resto por fecha”; “Si un campo obligatorio está vacío, no guardes e indica cuál falta”. Buen pedido para la pastelería: “Si falta la fecha de entrega, no guardes e indica que falta”.
'''

PAGES = [
{'id': 'vc-s01-class-es', 'session': 1, 'kind': 'class', 'minutes': 60, 'h1': 'Práctica en clase: tu oración, tu brief y tu primera app',
 'warn': 'Trabaja sobre la app que elegiste para ti, solo con datos ficticios: nombres, correos y teléfonos inventados. Hoy no se comparte ningún enlace fuera del grupo.',
 'coach_where': 'convierte una idea vaga en una oración, la oración en un brief y el brief en una primera versión probada',
 'coach_never': 'Nunca propongas una idea de app, una función ni una pantalla nueva, y nunca escribas la oración, el brief o el pedido.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · Etapa A: la oración (8 min)'},
  {'id': 't1', 'h3': 'Tu idea en una oración', 'instr': 'Completa la fórmula de cuatro piezas: <b>una app para</b> quién la usa, <b>que necesita</b> qué le cuesta hoy, <b>y con ella puede</b> la acción principal, <b>para lograr</b> el resultado. Léela a tu pareja sin explicar nada más. Si lo que repite no coincide, corrige la oración.',
   'aid': 'La acción principal es una sola. Si aparecen tres verbos, hay tres apps.',
   'label': 'Mi idea en una oración', 'rows': 6, 'ph': 'Quién la usa: …\nQué le cuesta hoy: …\nAcción principal: …\nResultado: …\nMi oración: Una app para … que necesita … y con ella puede … para lograr …'},
  {'stage': 'Práctica 1 · Etapa B: el brief (12 min)'},
  {'id': 't2', 'h3': 'Tu brief', 'instr': 'Usa el prompt para conversar con tu asistente. Después <b>quita todo lo que no pediste</b> y revisa que estén las cinco partes. Pega aquí la versión final, la que vas a enviar: máximo 120 palabras.',
   'prompts': [('Prompt para copiar: de tu oración a un brief', P_BRIEF), ('Prompt para copiar: el brief de ejemplo', P_EJEMPLO)],
   'checks': ['Usuario', 'Interfaz', 'Datos', 'Lógica', 'Sensación', 'Ninguna función que no pedí'],
   'label': 'Mi brief final (máximo 120 palabras)', 'rows': 9, 'ph': 'Quién la usa: …\nQué necesita lograr: …\nQué pantallas tiene: …\nQué campos guarda: …\nCómo debe sentirse: …\nUsa solo datos ficticios.'},
  {'stage': 'Práctica 2 · Etapa A: construir (15 min)'},
  {'id': 't3', 'h3': 'Lo que decidió la plataforma', 'instr': 'Pega tu brief, sin cambios. Lee lo que te dieron antes de tocar nada y <b>guarda una captura: es tu primera versión</b>. Después anota una cosa que decidió la plataforma y que tú no pediste.',
   'aid': 'Un campo, un color, un orden, una pantalla. Guarda la captura antes de cualquier cambio: después ya no se recupera tan fácil.',
   'checks': ['Guardé la captura de la primera versión'],
   'label': 'Una decisión que tomó la plataforma', 'rows': 4, 'ph': 'La plataforma decidió … y yo no lo había escrito en el brief.'},
  {'stage': 'Práctica 2 · Etapa B: probar (10 min)'},
  {'id': 't4', 'h3': 'Las cinco pruebas', 'instr': 'Haz las cinco pruebas y escribe el resultado de cada una: <b>funciona, falla o no probada</b>, y qué viste. Al final elige la falla que más molestaría a tu usuario.',
   'qs': ['Agrega un registro y búscalo en la lista.', 'Cambia un estado y recarga la página.', 'Usa un filtro.', 'Mírala en tamaño de celular: con el ícono de la vista previa o achicando la ventana.', 'Deja vacío un campo obligatorio e intenta guardar.'],
   'label': 'Resultado de las cinco pruebas', 'rows': 8, 'ph': '1. Registro nuevo: …\n2. Cambiar estado y recargar: …\n3. Filtro: …\n4. Celular: …\n5. Campo vacío: …\nLa falla que más molestaría a mi usuario: …'},
  {'stage': 'Práctica 2 · Etapa C: mejorar (15 min)'},
  {'id': 't5', 'h3': 'Tu pedido de mejora', 'instr': 'Pide <b>un solo cambio</b>, descrito como un comportamiento, y prueba otra vez. Escribe aquí el pedido con las palabras que usaste. Si hay tiempo, haz una segunda ronda y guarda una captura de la última versión.',
   'aid': 'En lugar de “arregla el diseño”: “En el inicio muestra primero lo atrasado y luego el resto por fecha”.',
   'label': 'El pedido, con mis palabras', 'rows': 4, 'ph': 'Si …, entonces …'},
 ],
 'offline': {
  'first_line': {'t1': 'quién usaría tu app y qué le cuesta hoy.', 't2': 'quién usa la app y qué necesita lograr.', 't3': 'algo que apareció en la app y no estaba en tu brief.', 't4': 'qué pasó cuando agregaste un registro.', 't5': 'qué quieres ver en la pantalla que hoy no ves.'},
  'ok': {'t1': 'Tu oración nombra a un usuario, una acción y un resultado. Léela a otra persona: ¿repite lo mismo con sus palabras?', 't2': 'Están las cinco partes. Lee el brief una vez más y quita cualquier función que no hayas pedido.', 't3': 'Bien anotado. ¿Qué tendrías que haber escrito en el brief para decidirlo tú?', 't4': 'Cinco resultados con lo que viste. Ahora elige una sola falla: la que más molestaría a tu usuario.', 't5': 'Es un solo comportamiento y se puede comprobar. Envíalo y repite la misma prueba.'},
  'rules': {'t1': R_ORACION, 't2': R_BRIEF,
   't3': [{'min_len': 35, 'msg': 'Una línea completa: qué decidió y en qué pantalla lo ves.', 'review': 'C4', 'path': 'Escribe completa la decisión que tomó la plataforma.'},
          {'none': [r'^\W*(nada|ninguna|no decidi[oó] nada)' + Z], 'msg': 'Siempre decide algo. Compara tu brief con la app: colores, orden de la lista, tipos de campo, una pantalla extra.', 'review': 'C4', 'path': 'Compara tu brief con la app y busca lo que no pediste.'}],
   't4': R_PRUEBAS, 't5': R_PEDIDO},
  'all_pass': 'Tienes la oración, el brief, las pruebas y un pedido claro. Guárdalos en la carpeta de tu producto con las dos capturas.', 'all_pass_review': 'C8'},
 'grounding': '''# Material de referencia: Sesión 1, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: pasar de una idea vaga a una oración, de la oración a un brief y del brief a una primera versión probada. Todo con datos ficticios.
''' + G_COMUN + '''
## Construir (diapositivas 31, 32 y 35)
El brief entra completo, en un solo mensaje, sin cambios. Lo que llega es una versión, no un producto. El estudiante lee antes de tocar, guarda una captura de la primera versión y anota una decisión que tomó la plataforma y que no estaba en el brief: un campo, un color, un orden, una pantalla.

## Errores típicos
Una idea enorme: pregunta por el usuario y la acción de la primera semana. Dos cambios en un pedido: pregunta cómo va a saber cuál funcionó. Mirar en lugar de probar: pregunta si recargó la página y si dejó un campo vacío.

## Fuera del alcance del coach
No propone ideas, funciones ni pantallas, no compara plataformas ni dice cuál es mejor, no da precios y no escribe la oración, el brief ni el pedido. Confirma lo que está y nombra lo que falta con una pregunta.
''',
 'tests': {
  't1': {'good': 'Una app para una pastelería en casa que necesita ordenar los pedidos que recibe por mensaje, y con ella anota cada pedido y su fecha de entrega, para no olvidar ninguno.',
         'weak': [('Una app de tareas para mí', 'incompleta'), ('Una app para todo el mundo que necesita comprar cosas y con ella puede comprar y vender, para lograr ahorrar tiempo cada semana.', 'multitud'), ('Una app para vecinos que necesitan de todo y con ella tienen un marketplace con chat, pagos y mapas para lograr vender más cosas en el barrio.', 'varias apps')]},
  't2': {'good': 'Construye una app de pedidos para quien atiende una pastelería en casa y necesita ver qué entrega cada día. Crea un inicio con los pedidos de hoy, una lista y un formulario. Cada pedido tiene producto, fecha de entrega y estado. Permite filtrar por estado y marca lo atrasado. Diseño limpio, que se use en celular. Usa solo datos ficticios.',
         'weak': [('Quiero una app de pedidos bonita', 'muy corto'), ('Construye una app para una pastelería que ordene los pedidos del día y los de mañana. Tiene una pantalla de inicio y una lista. Cada pedido tiene producto y fecha. Permite filtrar. Quiero que sea tranquila y limpia para usarla en la cocina todos los días.', 'última línea')]},
  't3': {'good': 'La plataforma decidió poner un campo de prioridad en el formulario y yo no lo había escrito.', 'weak': [('Los colores de la app', 'línea completa')]},
  't4': {'good': '1. Registro nuevo: funciona, aparece arriba.\n2. Cambiar estado y recargar: falla, vuelve a Pendiente.\n3. Filtro: funciona.\n4. Celular: la tabla se corta.\n5. Campo vacío: falla, guarda igual.\nLa peor: la 2.',
         'weak': [('Todo bien, la app funciona', 'Faltan pruebas'), ('1. Registro nuevo: funciona bien y aparece en la lista.\n2. Estado: funciona bien al recargar.\n3. Filtro: funciona bien.\n4. Celular: funciona bien, se ve toda.\n5. Campo obligatorio: funciona bien.', 'a la primera')]},
  't5': {'good': 'Si falta la fecha de entrega, no guardes e indica que falta.', 'weak': [('Haz que la pantalla de inicio se vea más bonita y moderna', 'opinión'), ('Si falta la fecha no guardes el pedido y además ordena la lista por hora de entrega.', 'dos cambios')]},
 }},

{'id': 'vc-s01-home-es', 'session': 1, 'kind': 'home', 'minutes': 75, 'minutes_text': 'entre 60 y 75 minutos', 'h1': 'Práctica en casa: el registro de tu primera versión',
 'warn': 'El entregable no es la app, es el registro: una página que cuenta qué pediste, qué recibiste y qué probaste. Solo datos ficticios, también en las capturas y en lo que pegas en un asistente.',
 'coach_where': 'cierra su primera versión y escribe un registro de una página',
 'coach_never': 'Nunca propongas funciones nuevas y nunca escribas el registro por el estudiante.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Lo que ya tienes'},
  {'id': 't1', 'h3': 'Tu oración y el brief que enviaste', 'instr': 'Copia tu idea en una oración y el brief <b>exactamente como lo enviaste</b>, aunque hoy lo escribirías distinto.',
   'bring': ('vc-s01-class-es#t1,t2', 'Traer mi oración y mi brief de la práctica en clase'),
   'label': 'Mi oración y el brief enviado', 'rows': 10, 'ph': 'Mi oración: …\n\nEl brief que envié: …'},
  {'stage': 'Termina una ronda más'},
  {'id': 't2', 'h3': 'Tus pedidos de mejora', 'instr': 'Elige la falla que más molestaría a tu usuario. Pide un solo cambio, descrito como un comportamiento. Escribe aquí <b>todos los pedidos que enviaste</b>, uno por línea y con las palabras que usaste.',
   'aid': 'Si se acabaron los créditos de tu plataforma, escribe el pedido igual e indica dónde te detuviste.',
   'label': 'Mis pedidos, uno por línea', 'rows': 5, 'ph': '1. …\n2. …\nMe detuve en: …'},
  {'id': 't3', 'h3': 'Las cinco pruebas, otra vez', 'instr': 'Repite las cinco pruebas con la última versión. Escribe qué pasó en cada una y <b>qué falló en el primer intento</b>, aunque ya esté corregido.',
   'qs': ['Agrega un registro y búscalo en la lista.', 'Cambia un estado y recarga la página.', 'Usa un filtro.', 'Mírala en tamaño de celular.', 'Deja vacío un campo obligatorio e intenta guardar.'],
   'label': 'Las cinco pruebas y lo que falló al principio', 'rows': 8, 'ph': '1. Registro nuevo: …\n2. Cambiar estado y recargar: …\n3. Filtro: …\n4. Celular: …\n5. Campo vacío: …\nFalló en el primer intento: …'},
  {'stage': 'Busca lo que no pediste'},
  {'id': 't4', 'h3': 'Una decisión de la plataforma', 'instr': 'Compara tu brief con la app. Anota una decisión que tomó la plataforma por su cuenta y responde: <b>¿qué tendrías que haber escrito en el brief para que no decidiera eso por ti?</b>',
   'checks': ['Guardé la captura de la primera versión, antes de cualquier cambio'],
   'label': 'Qué decidió la plataforma y qué escribiría hoy', 'rows': 5, 'ph': 'La plataforma decidió: …\nEn el brief yo tendría que haber escrito: …'},
  {'stage': 'Habla con una persona'},
  {'id': 't5', 'h3': 'Cinco minutos con alguien que podría usarla', 'instr': 'Habla cinco minutos con una persona que podría usar tu app. <b>No se la muestres todavía.</b> Pregunta cómo resuelve eso hoy y qué le cuesta. Anota sus palabras, sin su nombre.',
   'label': 'Lo que me contó, sin su nombre', 'rows': 7, 'ph': 'Quién es (un rol, no un nombre): …\nCómo lo resuelve hoy: …\nQué le cuesta: …\nUna frase suya: “…”'},
 ],
 'offline': {
  'first_line': {'t1': 'tu idea en una oración, con sus cuatro piezas.', 't2': 'el primer pedido que enviaste, con las palabras que usaste.', 't3': 'qué pasó cuando agregaste un registro.', 't4': 'algo que apareció en la app y no estaba en tu brief.', 't5': 'cómo resuelve hoy esa persona lo que hace tu app.'},
  'ok': {'t1': 'Está la oración y el brief completo. No lo corrijas: en la próxima sesión comparas esto con tu definición.', 't2': 'Pedidos claros, de un cambio cada uno. Guárdalos con las palabras exactas.', 't3': 'El registro muestra lo que falló y no solo lo que funcionó. Eso es lo que sirve.', 't4': 'Buena comparación. Esa línea que faltaba es el comienzo de tu definición.', 't5': 'Hablas de lo que la persona hace hoy. Trae estas notas: son el punto de partida de la sesión 2.'},
  'rules': {
   't1': [{'min_len': 240, 'msg': 'Falta el brief completo. Pégalo tal como lo enviaste, no un resumen.', 'review': 'C8', 'path': 'Copia el brief completo en el registro.'}] + R_ORACION[1:3],
   't2': R_PEDIDO[:2],
   't3': R_PRUEBAS,
   't4': [{'min_len': 80, 'msg': 'Falta la segunda parte: ¿qué tendrías que haber escrito en el brief para que no lo decidiera por ti?', 'review': 'C2', 'path': 'Escribe qué línea le faltó a tu brief.'}],
   't5': [{'min_len': 130, 'msg': 'Todavía es poco. Cuenta cómo resuelve hoy el problema y qué le cuesta, con sus palabras.', 'review': 'C8', 'path': 'Completa las notas de la conversación.'},
          {'none': [r'\b(le (gust[oó]|encant[oó]|pareci[oó] (buena|genial|[uú]til|interesante))|dijo que (la|lo) usar[ií]a|usar[ií]a mi app|me felicit[oó]|buena idea|gran idea)' + Z], 'msg': 'Eso dice si le gusta la app, y la opinión no ayuda todavía. ¿Qué hace hoy esa persona cuando le pasa?', 'review': 'C8', 'path': 'Cambia las opiniones por lo que la persona hace hoy.'},
          {'any': [r'\b(anota\w*|escrib\w*|usa\w*|manda\w*|busca\w*|pregunta\w*|llama\w*|revisa\w*|guarda\w*|copia\w*|planilla|excel|cuaderno|papel\w*|whatsapp|mensajes?|memoria|calendario|notas?|lista|hoy lo|resuelve)' + Z], 'msg': '¿Cómo lo resuelve hoy? Un cuaderno, mensajes, una planilla, la memoria: anota qué usa.', 'review': 'C8', 'path': 'Anota qué usa hoy la persona para resolverlo.'}]},
  'all_pass': 'Tu registro está completo. Júntalo con la captura de la primera versión en la carpeta de tu producto y tráelo a la próxima sesión.', 'all_pass_review': 'C8'},
 'grounding': '''# Material de referencia: Sesión 1, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: cerrar la primera versión y escribir el registro de una página. El entregable no es la app, es el registro (diapositiva 37): la oración, el brief exactamente como se envió, la captura de la primera versión, los pedidos con las palabras usadas, las cinco pruebas y lo que falló en el primer intento, una línea con lo que decidió la plataforma, y lo que contó una posible persona usuaria.
''' + G_COMUN + '''
## La conversación de cinco minutos (diapositiva 37)
Con alguien que podría usar la app, sin mostrársela. Se pregunta cómo resuelve eso hoy y qué le cuesta. Notas fuertes: lo que la persona hace hoy, con sus palabras. Notas débiles: si le gusta la app, si la usaría, si es buena idea. Se escribe un rol, no un nombre. Es el punto de partida de la sesión 2.

## Qué hace bueno un registro
Muestra lo que falló y no solo lo que funcionó. No corrige el brief después de enviado. Una prueba no hecha se anota como no probada. Si se acabaron los créditos, el pedido se escribe igual y se dice dónde se detuvo.

## Fuera del alcance del coach
No propone funciones, no juzga si la idea va a triunfar, no compara plataformas ni da precios, no escribe el registro. Confirma lo que está y nombra lo que falta con una pregunta.
''',
 'tests': {
  't1': {'good': 'Mi oración: Una app para una pastelería en casa que necesita ordenar los pedidos, y con ella anota cada pedido y su fecha, para no olvidar ninguno.\n\nEl brief que envié: Construye una app de pedidos. Crea un inicio con los pedidos de hoy, una lista y un formulario. Cada pedido tiene producto, fecha y estado. Usa solo datos ficticios.', 'weak': [('Una app para una pastelería que necesita ordenar pedidos.', 'Falta el brief')]},
  't2': {'good': '1. Si falta la fecha de entrega, no guardes e indica que falta.\n2. En el inicio muestra primero los pedidos de mañana.', 'weak': [('Le pedí que mejorara y que fuera más profesional todo el diseño', 'opinión')]},
  't3': {'good': '1. Registro nuevo: funciona.\n2. Estado y recargar: funciona ahora.\n3. Filtro: funciona.\n4. Celular: la tabla se corta.\n5. Campo vacío: ahora avisa.\nFalló en el primer intento: guardaba sin fecha.', 'weak': [('Probé todo y anduvo', 'Faltan pruebas')]},
  't4': {'good': 'La plataforma decidió ordenar la lista por fecha de creación. Yo tendría que haber escrito: ordena por fecha de entrega.', 'weak': [('Decidió el color verde', 'segunda parte')]},
  't5': {'good': 'Una vecina que hornea por encargo. Hoy anota los pedidos en un cuaderno y revisa los mensajes cada noche. Le cuesta acordarse de los cambios de fecha. “Siempre se me pasa uno”.', 'weak': [('Hablé con una amiga que hornea en su casa desde hace años, le expliqué la idea completa y dijo que la usaría todos los días porque es una muy buena idea.', 'opinión')]},
 }},
]
