# -*- coding: utf-8 -*-
"""Session 10. Sources: the material document (session 10), the deck VC-S10 and the Rise lessons of the session.
The session has no home practice: the second page is the Demo Day page (story, route, checklist and feedback forms)."""
from rx import *

P_USO = '''Mejora el primer uso de la app. La meta es que una persona nueva [registre su primera solicitud] en menos de [3] minutos.

Si todavía no tiene registros, muestra en la pantalla de inicio una oración que diga qué logra aquí, un botón principal “[Registrar mi primera solicitud]” y un ejemplo ficticio que se pueda borrar.

Cuando complete esa acción, confirma con un mensaje breve y dile qué puede hacer después.

Guarda la fecha de la primera vez que cada persona completa esa acción, para poder contarla. No guardes ningún otro dato.

No cambies las demás pantallas ni los permisos.'''
P_OYENTE = '''Esta es la historia de mi producto en cinco líneas: [pégalas aquí].

Eres alguien que no me conoce y nunca vio el producto. No escribas ni corrijas nada.

Cuéntame con tus palabras para quién es, qué le costaba y qué cambió.

Después hazme tres preguntas sobre lo que no te quedó claro. Una a la vez, y espera mi respuesta.'''
P_PUBLICO = '''Este es el guion de mi demo de cinco minutos: [pega tus cinco líneas y tu ruta].

Eres un jurado exigente, pero justo.

Hazme las cinco preguntas más difíciles que podría hacer el público. Una a la vez, como en una presentación. Espera mi respuesta y dime cómo mejorarla.

Al final dime qué acortar para no pasarme de cinco minutos.'''

MAP = {'C1': 'Sesión 10 · La métrica en una oración (diapositivas 7 y 8)', 'C2': 'Sesión 10 · Dónde se ve la activación (diapositiva 9)',
       'C3': 'Sesión 10 · Seis decisiones para un buen primer uso (diapositivas 16 y 17)', 'C4': 'Sesión 10 · Un primer uso que lleva a la activación (diapositivas 18 y 19)',
       'C5': 'Sesión 10 · El juego: ¿y eso qué? (diapositiva 24)', 'C6': 'Sesión 10 · Dos aperturas y cinco líneas (diapositivas 22 y 23)',
       'C7': 'Sesión 10 · El asistente te escucha (diapositivas 25 y 26)', 'C8': 'Sesión 10 · La ruta de la demo (diapositiva 30)',
       'C9': 'Sesión 10 · Una demo en vivo que no se traba (diapositiva 31)', 'C10': 'Sesión 10 · Al lado de cada número, de dónde sale (diapositiva 28)',
       'C11': 'Sesión 10 · Práctica: tu ruta y un ensayo (diapositiva 34)', 'C12': 'Sesión 10 · Los cinco criterios (diapositiva 37)',
       'C13': 'Sesión 10 · Los tres papeles y la única frase (diapositiva 38)'}

MOMENTO = r'\b(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|ma[ñn]anas?|tardes?|noches?|mediod[ií]a|madrugada|\d{1,2}[:.h]\d{2}|a las? \w+|hora|semanas?|mes|d[ií]as?|hoy|ayer|recreo|almuerzo|turno|cierre|justo antes|antes de|cuando|mientras)' + Z
APP_FIRST = r'(hice|hicimos|constru[ií]|cre[eé]|desarroll[eé]|program[eé]|mi (app|aplicaci[oó]n|producto)|(es |tengo )?una (app|aplicaci[oó]n)|la app|la aplicaci[oó]n|esta (app|aplicaci[oó]n)|us[eé] )' + Z
USUARIOS = r'(los|las|nuestros|nuestras|mis|todos los|cualquier|muchos|un) usuari[oa]s?|usuari[oa]s|la gente|las personas|cualquier persona|todo el mundo'

R_HISTORIA = [
    {'min_len': 200, 'msg': 'Faltan líneas. Son cinco: problema, persona, valor, demostración y decisiones. Escribe una oración para cada una.', 'review': 'C6', 'path': 'Completa las cinco líneas de tu historia.'},
    {'none': [r'^\W*(problema[^:\n]*:\s*)?' + APP_FIRST], 'msg': 'Tu historia empieza por la app. ¿Qué le pasaba a alguien antes de que existiera?', 'review': 'C6', 'path': 'Empieza la historia por el problema de una persona, no por la app.'},
    {'none': [r'(^|\n)\W*(2\W+)?persona[^:\n]*:\W*(' + USUARIOS + ')' + Z], 'msg': '“Los usuarios” no es una persona. ¿Quién, un martes cualquiera, a qué hora?', 'review': 'C6', 'path': 'Cambia “los usuarios” por una persona inventada.'},
    {'any': [MOMENTO], 'msg': 'Hay una persona, pero no un momento. ¿Qué día, a qué hora o en qué lugar se queda atascada?', 'review': 'C6', 'path': 'Agrega el momento en que la persona se queda atascada.'},
    {'any': [r'decisi[oó]n\w*[^:\n]*:[\s\S]*\b(sin|no|fuera|tampoco|l[ií]mite|solo|falta)' + Z, r'\b(dej(o|é|e|amos) fuera|qued(ó|o|a) fuera|todav[ií]a no|decid[ií] no|l[ií]mite)' + Z], 'msg': 'Las decisiones no dicen qué quedó fuera ni qué límite tiene. ¿Qué no hace hoy tu producto, y por qué?', 'review': 'C6', 'path': 'Agrega a las decisiones algo que quedó fuera y un límite.'},
]
R_RUTA = [
    {'any': lines(4), 'msg': 'La ruta tiene cuatro pasos, uno por línea. ¿Cuál falta para que la acción se vea de principio a fin?', 'review': 'C8', 'path': 'Escribe la ruta en cuatro pasos.'},
    {'any': [r'\d{1,2}[:.]\d{2}', r'\d+\s*(s|seg|segundos?|min|minutos?)' + Z], 'msg': 'Faltan los tiempos. ¿En qué segundo empieza cada paso?', 'review': 'C8', 'path': 'Agrega el tiempo de cada paso de la ruta.'},
    {'none': [r'(^|\n)\W*(\d\s*[.)]\s+)?(0?2[:.](0[1-9]|[1-5]\d)|0?[3-5][:.][0-5]\d)(?!\d)'], 'msg': 'La ruta pasa de dos minutos. ¿Qué momento muestra mejor el resultado, y qué puedes recortar?', 'review': 'C8', 'path': 'Recorta la ruta hasta que quepa en dos minutos.'},
    {'none': [r'\b(hago|haz|haces|hacemos|hacer|doy|das?|dar)\s+(un )?cli(c|ck)', r'\bcli(c|ck) (en|aqu[ií]|ac[aá])' + Z, r'\b(presiono|aprieto|pulso|toco) (el|en el|este) bot[oó]n' + Z], 'msg': 'Aquí dices dónde se hace clic. ¿Qué hace la persona en ese paso, y para qué?', 'review': 'C8', 'path': 'Cambia los clics por lo que hace la persona.'},
    {'any': [r'[“”"«»]', r'\bdigo' + Z, r'\|[^|\n]*\S[^|\n]*\|\s*\S'], 'msg': 'Está lo que haces y falta lo que dices. ¿Qué oración acompaña cada paso?', 'review': 'C8', 'path': 'Escribe qué dices en cada paso de la ruta.'},
]
R_RESPALDO = [
    {'any': [r'\b(v[ií]deos?|grabaci[oó]n|grab[eé]|capturas?|im[aá]genes|pantallazos|otr[oa] (equipo|computadora|compu|laptop|celular|dispositivo|tel[eé]fono)|(equipo|computadora|laptop) de mi pareja)' + Z], 'msg': 'Falta el respaldo. Si algo no responde en diez segundos, ¿qué vas a mostrar?', 'review': 'C9', 'path': 'Elige tu respaldo y déjalo listo.'},
    {'none': [r'\b(chatgpt|gemini|claude|copilot|el asistente|la ia|el chat)\s+(me |nos )?(lo )?(dijo|dio|calcul[oó]|estim[oó]|propuso|sugiri[oó]|invent[oó])' + Z], 'msg': 'Un asistente no conoce tu producto ni a quienes lo usan. ¿Puedes contar ese número, te lo dijo alguien o es una cuenta tuya?', 'review': 'C10', 'path': 'Cambia el número del asistente por uno con origen.'},
    {'any': [r'\d', r'\b(un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|veinte|treinta|cien|mitad|nadie|ningun[oa]|cero)\s+[a-záéíóúñ]+'], 'msg': 'Está el respaldo y falta el número. ¿Cuál vas a decir en tu demo?', 'review': 'C10', 'path': 'Elige un número para tu demo.'},
    {'any': [r'\b(cont(amos|[eé]|ado|ando)|dijeron|dijo|cont(ó|aron)|estim\w*|cre(o|emos)|calcul\w*)' + Z], 'msg': '¿De dónde sale ese número? Lo contamos, nos lo dijeron o lo estimamos.', 'review': 'C10', 'path': 'Di de dónde sale el número de tu demo.'},
]
OPINA = [r'\b(me|nos) (gust|encant|fascin|pareci)\w*', r'\b(muy (buen[oa]?|bien|bonit[oa]|lind[oa]|interesante|profesional)|excelente|genial|incre[ií]ble|espectacular|buen trabajo|buena (demo|presentaci[oó]n|idea|app)|felicitaciones)' + Z]
PUNTAJE = [r'\b\d{1,3}\s*/\s*(5|7|10|20|100)\b', r'\b(nota|puntaje|calificaci[oó]n)\s*:?\s*\d', r'\b\d+ puntos' + Z]
def r_ficha(n, falta):
    return [
        {'min_len': 90, 'msg': 'La ficha está empezada. ' + falta, 'review': 'C12', 'path': 'Completa la ficha con la evidencia de cada criterio.'},
        {'any': [r'(se (vio|vi[oó]|ve)[\s\S]*){%d}' % n], 'msg': 'Falta marcar ' + ('cada criterio' if n > 1 else 'el criterio') + ': se vio, se vio en parte o no se vio.', 'review': 'C12', 'path': 'Marca en la ficha si cada criterio se vio, se vio en parte o no se vio.'},
        {'none': PUNTAJE, 'msg': 'Esta ficha no lleva puntaje. ¿Qué viste que explique ese número?', 'review': 'C12', 'path': 'Cambia el puntaje por una oración con lo que viste.'},
        {'none': OPINA, 'msg': 'Eso es una opinión. ¿Qué pasó en la pantalla, o qué dijo la persona, para que pienses eso?', 'review': 'C13', 'path': 'Cambia la opinión de la ficha por algo que viste.'},
        {'any': [r'podr[ií]as? (probar|intentar)' + Z], 'msg': 'Falta la sugerencia. Escribe una sola, que quepa en un cambio y empiece con “podrías probar”.', 'review': 'C13', 'path': 'Agrega a la ficha una sugerencia que empiece con “podrías probar”.'},
    ]

PH_HISTORIA = 'Problema (30 s): …\nPersona (30 s): …\nValor (30 s): …\nDemostración (2 min 30 s): …\nDecisiones (1 min): …'
PH_RUTA = 'Tiempo | Qué hago | Qué digo\n0:00 | … | “…”\n0:30 | … | “…”\n1:00 | … | “…”\n1:30 | … | “…”'
PH_RESPALDO = 'Mi respaldo (video, capturas u otro equipo): …\nUn número de mi demo: …\nDe dónde sale (lo contamos, nos lo dijeron o lo estimamos): …'
CR = [None,
  ['<b>1. El problema se entiende</b>', 'En el primer minuto aparece una persona, un momento y lo que le cuesta hoy', '“Supe que Ana pierde la mañana buscando un pedido”'],
  ['<b>2. El producto funciona</b>', 'La acción principal se completa de principio a fin, en vivo o con el respaldo', '“Guardó la solicitud y apareció primera en la lista”'],
  ['<b>3. El valor se ve</b>', 'Muestra el resultado y nombra su métrica de activación', '“Dijo qué acción cuenta y en cuántos días”'],
  ['<b>4. Cuida los datos y los límites</b>', 'Usa datos ficticios, dice quién ve qué o qué no hace la IA, y de dónde sale cada número', '“Aclaró que los diez minutos son una estimación”'],
  ['<b>5. Respeta el tiempo y responde</b>', 'Termina en cinco minutos y dice con franqueza lo que todavía no sabe', '“Contestó: eso no lo probé todavía”']]
CR_H = ['Criterio', 'Se cumple cuando', 'Ejemplo de evidencia']

G_HISTORIA = '''
## La historia en cinco líneas (diapositivas 22 y 23)
Se cuenta lo que le pasa a la persona, no lo que es el producto. Problema (30 s): qué no funcionaba, en una oración. Persona (30 s): quién se queda atascado y cuándo. Valor (30 s): qué cambió en su día y con qué acción se mide. Demostración (2 min 30 s): un solo momento en que se ve que pasa. Decisiones (1 min): qué quedó fuera, qué límite tiene y qué sigue. La mitad del tiempo es el producto funcionando.
Débil: “Hice una app con base de datos, cuatro roles, filtros por estado y una función de IA”. Fuerte (ejemplo ficticio): “Lunes, 8:40. Ana abre cuatro chats para averiguar si alguien ya pidió arreglar la impresora”. “Los usuarios” no es una persona: hacen falta un nombre inventado y una hora o un lugar.

## El asistente como oyente (diapositiva 25)
El asistente dice para quién es, qué le costaba y qué cambió, y hace tres preguntas de a una. No escribe ni corrige. Si no entendió, el público tampoco va a entender: el estudiante corrige su línea, una sola.

## La ruta de la demo (diapositiva 30)
Cuatro pasos y dos minutos: tiempo, qué se hace, qué se dice. La columna de lo que se dice cuenta lo que hace la persona, nunca “hago clic aquí”. En la demostración quedan 30 segundos libres. Débil: recorrer todos los menús. Fuerte: un solo momento, de principio a fin, con el resultado a la vista; recargar la página al final demuestra que el dato quedó guardado.

## El respaldo (diapositiva 31)
Un video corto de la ruta, sin audio; cuatro o cinco capturas en orden; u otro equipo con el enlace abierto y la sesión iniciada. Si algo no responde en diez segundos, se pasa al respaldo con una oración: “les muestro la grabación de este mismo recorrido”. Nada se arregla en vivo.

## Números con origen (diapositiva 28)
Cada número lleva su origen: lo contamos (está en los datos), nos lo dijeron (en una prueba o una conversación) o lo estimamos (una cuenta propia, dicha en voz alta). Los tres valen. No vale presentar una estimación como un conteo ni pedirle un número a un asistente. Si los datos son de prueba, también se dice. El coach nunca propone un número.
'''

PAGES = [
{'id': 'vc-s10-class-es', 'session': 10, 'kind': 'class', 'minutes': 38, 'h1': 'Práctica en clase: tu métrica, tu historia y tu ruta',
 'warn': 'Solo personas y datos ficticios. Los cambios de hoy quedan en borrador hasta después de la demo: presentas la versión estable de la sesión 9.',
 'coach_where': 'elige una métrica de activación, mejora el primer uso, escribe la historia de su producto en cinco líneas y prepara la ruta de una demo de cinco minutos',
 'coach_never': 'Nunca reescribas la historia, nunca propongas un número y nunca elijas la métrica por el estudiante: escucha, repite lo que entendiste y pregunta de a una.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · Etapa A: la métrica (6 min)'},
  {'id': 't1', 'h3': 'Tu métrica de activación', 'instr': 'Completa la oración: <b>una persona está activa cuando [acción] por primera vez en sus primeros [días]</b>. Pásala por las tres preguntas, con una línea de motivo en cada una. Después escribe dónde la vas a contar: qué tabla y qué fecha.',
   'aid': 'Elige una sola. El plazo depende del ritmo de tu producto: un día si se usa a diario, una semana si se usa cada semana.',
   'checks': ['¿Resuelve algo? Después de hacerla, la persona ya tiene algo que antes no tenía.', '¿La hace la persona? No es algo que la app hace sola.', '¿Se puede contar? Queda un registro en mis datos.'],
   'label': 'Mi métrica, las tres preguntas y dónde la cuento', 'rows': 8, 'ph': 'Una persona está activa cuando … por primera vez en sus primeros … días.\n¿Resuelve algo? …\n¿La hace la persona? …\n¿Se puede contar? …\nDónde la cuento (tabla y fecha): …'},
  {'stage': 'Práctica 1 · Etapa B: el primer uso (11 min)'},
  {'id': 't2', 'h3': 'Tu primer uso', 'instr': 'Entra con una <b>cuenta nueva</b> y cuenta los pasos hasta la activación. Envía el pedido a tu plataforma y mejora esa pantalla, <b>en borrador</b>. Tu pareja la usa en silencio y tú anotas dónde duda.',
   'aid': 'Si prefieres no tocar nada hoy, deja escrito el pedido y envíalo mañana.',
   'prompts': [('Prompt para copiar, para tu plataforma: un primer uso que lleva a la activación', P_USO)],
   'checks': ['Entré con una cuenta nueva, no con la mía', 'El cambio quedó en borrador', 'Guardé la métrica y dos capturas, antes y después'],
   'label': 'Pasos, primera pantalla y dudas', 'rows': 7, 'ph': 'Pasos hasta la activación, antes: …\nPasos hasta la activación, después: … (o “lo envío mañana”)\nTexto de la primera pantalla cuando no hay registros: “…”\nMi pareja dudó en: …'},
  {'stage': 'Práctica 2 · Etapa A: ¿y eso qué? (5 min)'},
  {'id': 't3', 'h3': 'Lo que hice, ¿y eso qué?', 'instr': 'Escribe dos oraciones técnicas sobre tu producto. Tu pareja pregunta <b>“¿y eso qué? ¿a quién le sirve?”</b> hasta llegar a una persona. Después cambia de papel con tu pareja y guarda la oración más fuerte.',
   'aid': 'Ejemplo: “Agregué permisos” → Nadie más ve lo que pediste.',
   'label': 'Dos cosas que hice y a quién le sirven', 'rows': 6, 'ph': '1. Lo que hice: …\n¿Y eso qué? ¿A quién le sirve? …\n2. Lo que hice: …\n¿Y eso qué? ¿A quién le sirve? …\nLa más fuerte: …'},
  {'stage': 'Práctica 2 · Etapa B: cinco líneas (7 min)'},
  {'id': 't4', 'h3': 'Mi historia en cinco líneas', 'instr': 'Elige una <b>persona inventada y un momento</b>: quién, dónde, cuándo. Escribe las cinco líneas, pégalas en el prompt 1 y lee qué entendió el asistente. Corrige una sola línea y guárdala en tu carpeta.',
   'table': [['Línea', 'Tiempo', 'Qué dices'], ['<b>Problema</b>', '30 s', 'Qué no funcionaba, en una oración'], ['<b>Persona</b>', '30 s', 'Quién se queda atascado y cuándo'], ['<b>Valor</b>', '30 s', 'Qué cambió en su día y con qué acción lo mides'], ['<b>Demostración</b>', '2 min 30 s', 'Un solo momento en que se ve que pasa'], ['<b>Decisiones</b>', '1 min', 'Qué dejaste fuera, qué límite tiene y qué sigue']],
   'prompts': [('Prompt 1 para copiar: el asistente te escucha y te dice qué entendió', P_OYENTE)],
   'label': 'Mis cinco líneas', 'rows': 9, 'ph': PH_HISTORIA},
  {'stage': 'Práctica 3 · Etapa A: la ruta (4 min)'},
  {'id': 't5', 'h3': 'Mi ruta', 'instr': 'Escribe <b>cuatro pasos con su tiempo</b>: qué haces y qué dices mientras tanto. Caben en dos minutos. Recórrela una vez con la cuenta ficticia.',
   'aid': 'Cuenta lo que hace la persona, no dónde haces clic.',
   'checks': ['La recorrí una vez con la cuenta ficticia'],
   'label': 'Mi ruta de cuatro pasos', 'rows': 7, 'ph': PH_RUTA},
  {'id': 't6', 'h3': 'Mi respaldo y mi número', 'instr': 'Elige un respaldo y déjalo listo: <b>video, capturas u otro equipo</b>. Después elige un solo número de tu demo y escribe de dónde sale.',
   'aid': 'Lo contamos: está en tus datos. Nos lo dijeron: lo escuchaste en una prueba o una conversación. Lo estimamos: es una cuenta tuya, y lo dices en voz alta.',
   'label': 'Mi respaldo, un número y su origen', 'rows': 5, 'ph': PH_RESPALDO},
  {'stage': 'Práctica 3 · Etapa B: el ensayo (5 min)'},
  {'id': 't7', 'h3': 'Qué entendió quien me escuchó', 'instr': 'Presenta tus <b>dos primeros minutos</b>. Tu pareja completa: “entendí que es para… y el problema es…”. Si no coincide, cambia la primera oración. Anota también qué había entendido el asistente y qué línea cambiaste.',
   'label': 'Qué entendió y qué línea cambié', 'rows': 6, 'ph': 'El asistente entendió que …\nMi pareja entendió que es para … y el problema es …\nLa línea que cambié: antes “…”, ahora “…”'},
  {'stage': 'Demo Day · Al terminar tu turno'},
  {'id': 't8', 'h3': 'La única frase que voy a cambiar', 'instr': 'Escríbela <b>antes de sentarte</b>. Si la dejas para después, se olvida.',
   'aid': 'Las fichas de las demos que escuchas están en la página “Demo Day: prepara tu demo y llena las fichas”.',
   'label': 'La única frase que voy a cambiar', 'rows': 3, 'ph': 'La frase que voy a cambiar: “…”'},
 ],
 'offline': {
  'first_line': {'t1': 'qué acción hace la persona, por primera vez y en cuántos días.', 't2': 'cuántos pasos diste con una cuenta nueva hasta la activación.', 't3': 'algo que hiciste en tu producto y a quién le sirve.', 't4': 'qué no funcionaba, en una oración.', 't5': 'el primer paso, con su tiempo y lo que dices.', 't6': 'qué vas a mostrar si algo no responde.', 't7': 'para quién dijo tu pareja que es el producto.', 't8': 'la frase de tu demo que vas a cambiar.'},
  'ok': {'t1': 'Es una acción de la persona, con plazo y con un lugar donde contarla. Una última prueba: ¿qué tiene esa persona después que antes no tenía?', 't2': 'Están los pasos y el texto de la primera pantalla. ¿Coinciden las dudas de tu pareja con el paso que más tarda?', 't3': 'Las dos respuestas llegan a alguien. Elige la que dirías sin explicar nada más.', 't4': 'Hay un problema, una persona con su momento y una decisión con lo que quedó fuera. Pégala en el prompt 1: ¿repite lo que querías decir?', 't5': 'Cuatro pasos, con tiempo y con palabras. Recórrela con cronómetro: ¿en qué segundo se ve el resultado?', 't6': 'Tienes respaldo y un número con origen. Dilo así en la demo, con su origen al lado.', 't7': 'Sabes qué entendió quien te escuchó y qué cambiaste. ¿Coincide con la primera oración de tu historia?', 't8': 'Una sola frase, escrita a tiempo. Ponla arriba de tu guion.'},
  'rules': {
   't1': [{'min_len': 100, 'msg': 'Faltan partes: la oración, una línea de motivo por cada pregunta y dónde la vas a contar.', 'review': 'C1', 'path': 'Completa la métrica, las tres preguntas y dónde la cuentas.'},
          {'none': [r'(activ[oa]s? cuando|acci[oó]n:?)\W*(ella |[eé]l )?(cre(a|e)|abr(e|a)|hace|completa) (una |su |la )?(cuenta|registro de cuenta)' + Z, r'(activ[oa]s? cuando|acci[oó]n:?)\W*(se registra|se inscribe|inicia sesi[oó]n|entra a la app|abre la app|visita)' + Z], 'msg': 'Abrir una cuenta o entrar todavía no resuelve nada. ¿Qué tiene esa persona después que antes no tenía?', 'review': 'C1', 'path': 'Cambia la métrica por una acción que resuelva algo.'},
          {'none': [r'(activ[oa]s? cuando|acci[oó]n:?)\W*((la|mi) (app|aplicaci[oó]n|plataforma)|el sistema|se (le )?(env[ií]a|manda)|le llega|recibe (un|el|su) (correo|aviso|mensaje|recordatorio))' + Z], 'msg': 'Eso lo hace la app sola. ¿Qué hace la persona?', 'review': 'C1', 'path': 'Cambia la métrica por algo que hace la persona.'},
          {'any': [r'\b(\d+|una?|primer[oa]?s?|dos|tres|cuatro|cinco|seis|siete|diez|quince|mism[oa])\s+(primer[oa]?s?\s+)?(d[ií]as?|semanas?|horas?|mes|minutos?)' + Z], 'msg': 'Falta el plazo. ¿En sus primeros cuántos días, según cada cuánto se usa tu producto?', 'review': 'C1', 'path': 'Agrega el plazo a tu métrica.'},
          {'any': [r'\btabla', r'd[oó]nde la (cuento|voy a contar)[^:\n]*:\s*[^\s….]', r'\b(fecha de|base de datos|columna|campo)' + Z], 'msg': '¿Dónde la vas a contar? Nombra la tabla y la fecha.', 'review': 'C2', 'path': 'Escribe en qué tabla y con qué fecha cuentas la activación.'}],
   't2': [{'min_len': 60, 'msg': 'Faltan partes: los pasos antes y después, y el texto de la primera pantalla cuando no hay registros.', 'review': 'C4', 'path': 'Completa los pasos y el texto de la primera pantalla.'},
          {'any': [r'\d[\s\S]*(\d|ma[ñn]ana|no (lo )?envi|pendiente|igual)', r'\b(uno|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b[\s\S]*\b(uno|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|ma[ñn]ana|pendiente)' + Z], 'msg': '¿Cuántos pasos hay hasta la activación, antes y después? Si todavía no enviaste el pedido, escríbelo.', 'review': 'C4', 'path': 'Cuenta los pasos hasta la activación, antes y después.'},
          {'any': [r'\b(registr(a|á|e|ar)|agreg(a|á|ue|ar)|cre(a|á|e|ar)|anot(a|á|e|ar)|empez(á|ar)|empie(za|ce)|comien(za|ce)|comenzar|public(a|á|ar)|tom(a|á|ar)|escrib(e|í|ir)|sub(e|í|ir)|elig(e|í|a)|elegir|busc(a|á|ar)|guard(a|á|ar)|pid(e|a)|pedir|prueb(a|e)|probar|a[ñn]ad(e|í|ir)|marc(a|á|ar)|carg(a|á|ar)|invit(a|á|ar)|reserv(a|á|ar)|planific(a|á|ar)|arm(a|á|ar)|inici(a|á|ar)|prest(a|á|ar)|complet(a|á|ar)|pon|poner|haz|hacer|sum(a|á|ar)|toc(a|á|ar)|orden(a|á|ar)|import(a|á|ar)|dibuj(a|á|ar)|program(a|á|ar)|calcul(a|á|ar))' + Z], 'msg': 'Ese texto dice que no hay nada. ¿Qué puede hacer la persona ahí para empezar?', 'review': 'C3', 'path': 'Agrega a la primera pantalla cómo empezar.'}],
   't3': [{'min_len': 80, 'msg': 'Son dos oraciones técnicas, y cada una con su “¿y eso qué?”.', 'review': 'C5', 'path': 'Completa las dos filas de “¿y eso qué?”.'},
          {'any': lines(2), 'msg': 'Hay una sola fila. ¿Qué otra cosa técnica hiciste?', 'review': 'C5', 'path': 'Agrega la segunda oración técnica.'},
          {'none': [r'(sirve\?|qu[eé]\?)\W*(es |para )?(que )?(sea |es |va |funciona )?(m[aá]s )(r[aá]pid|eficien|segur|profesional|modern|pr[aá]ctic|ordenad|f[aá]cil)[a-záéíóú]*\s*[.!]?\s*(\n|$)'], 'msg': 'Todavía habla de la app. ¿Y eso qué? ¿A quién le cambia algo, y qué?', 'review': 'C5', 'path': 'Repite “¿y eso qué?” hasta llegar a una persona.'},
          {'any': [r'\b(nadie|alguien|quien(es)?|personas?|vecin[oa]s?|client[ea]s?|estudiantes?|equipo|due[ñn][oa]s?|docentes?|coordinadora?|encargad[oa]s?|famil\w+|amig[oa]s?|compa[ñn]er[oa]s?|voluntari[oa]s?|pacientes?|ella|te|les?|ya no|no tien\w+|no pierd\w+|sab(e|es|en)|ves?|ven|encuentr\w+|pued(e|es|en)|recuerd\w+|entiend\w+|se enter\w+|abr(e|es|en)|lleg(a|as|an)|recib(e|es|en)|evit(a|as|an)|ahorr(a|as|an))' + Z], 'msg': 'La respuesta no llega a nadie. ¿Quién nota la diferencia y qué le pasa?', 'review': 'C5', 'path': 'Termina cada “¿y eso qué?” en algo que le pasa a alguien.'}],
   't4': R_HISTORIA, 't5': R_RUTA, 't6': R_RESPALDO,
   't7': [{'min_len': 60, 'msg': 'Escribe lo que repitió quien te escuchó, con sus palabras, y la línea que cambiaste.', 'review': 'C11', 'path': 'Anota qué entendió quien te escuchó.'},
          {'any': [r'\bpara\s+\S+', r'problema'], 'msg': '¿Para quién dijo que es, y cuál es el problema? Anota esas dos cosas.', 'review': 'C11', 'path': 'Anota para quién entendió que es y cuál es el problema.'},
          {'none': [r'\b(cambi[eé]|correg[ií]|reescrib[ií]) (casi )?(todo|toda|todas|las cinco|varias|muchas|(dos|tres|cuatro) (l[ií]neas|frases|oraciones))' + Z], 'msg': 'Cambiaste más de una línea. ¿Cuál era la que no se entendió? Deja ese cambio y prueba otra vez.', 'review': 'C7', 'path': 'Corrige una sola línea por vez.'},
          {'any': [r'\b(cambi\w*|correg\w*|correcci[oó]n|ahora|antes|en lugar|en vez|reemplac\w*|coincid\w*|igual|dej[eé]|la l[ií]nea)' + Z], 'msg': '¿Qué línea cambiaste? Si lo que repitió coincide con tu historia, escribe que coincide.', 'review': 'C7', 'path': 'Escribe qué línea cambiaste después de escuchar.'}],
   't8': [{'none': [r'\b(toda (la|mi) (demo|historia|presentaci[oó]n)|todo (el|mi) guion|varias (cosas|frases|l[ií]neas)|(dos|tres|cuatro) (frases|l[ií]neas|cosas))' + Z], 'msg': 'Es una sola. ¿Cuál es la frase que más confundió a quienes te escucharon?', 'review': 'C13', 'path': 'Elige una sola frase para cambiar.'},
          {'min_len': 25, 'msg': 'Copia la frase completa, como la dijiste en tu demo.', 'review': 'C13', 'path': 'Escribe completa la frase que vas a cambiar.'},
          {'none': [r'\b(hablar (m[aá]s )?(lento|despacio|fuerte|claro)|(estar )?(menos|m[aá]s) (nervios|tranquil|segur)[a-z]*|practicar m[aá]s|no ponerme nervios[oa])' + Z], 'msg': 'Eso es cómo hablaste. ¿Qué frase de tu guion vas a cambiar?', 'review': 'C13', 'path': 'Elige una frase del guion, no la forma de hablar.'}]},
  'all_pass': 'Tienes la métrica, la historia, la ruta, el respaldo y la frase que vas a cambiar. Guárdalos en la carpeta de tu producto con las dos capturas y las fichas.', 'all_pass_review': 'C13'},
 'grounding': '''# Material de referencia: Sesión 10, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: elegir una métrica de activación, mejorar el primer uso, escribir la historia del producto en cinco líneas y preparar la ruta de una demo de cinco minutos. Solo personas y datos ficticios.

## La métrica de activación (diapositivas 7 a 9)
La primera acción que da valor. Fórmula: una persona está activa cuando [acción] por primera vez en sus primeros [días]. Tres preguntas: ¿resuelve algo?, ¿la hace la persona?, ¿se puede contar? “Crear una cuenta” falla la primera. Un correo de bienvenida lo envía la app, no la persona. El plazo depende de cada cuánto se usa el producto y no tiene un valor correcto. La activación se cuenta en los propios datos: qué tabla y qué fecha.
Débil: “que usen la app”, “que se registren”, “que pidan mucho”. Fuerte (ejemplo ficticio): “Registra su primera solicitud en los primeros 2 días”. Una sola métrica: con cinco no se sabe cuál mejorar.

## El primer uso (diapositivas 16 a 19)
Se entra con una cuenta nueva: con la cuenta de quien construyó siempre hay datos. Se cuentan los pasos hasta la activación. Una pantalla sin registros dice qué va a aparecer ahí y cómo empezar. Débil: una lista vacía o “no hay datos”. Fuerte: “Todavía no hay solicitudes. Registra la primera: toma un minuto”. La pareja la usa en silencio y el estudiante anota dónde duda. El cambio queda en borrador: se presenta la versión estable de la sesión 9. Quien prefiere no tocar nada deja escrito el pedido y lo envía mañana.

## ¿Y eso qué? (diapositiva 24)
La pregunta se repite hasta llegar a una persona. “Agregué permisos”: nadie más ve lo que pediste. “Conecté una planilla”: la lista está al día sin copiar nada a mano. Débil: “es más rápido”, “es más seguro”, sin decir para quién.
''' + G_HISTORIA + '''
## El ensayo y la única frase (diapositivas 34 y 38)
Cada persona presenta sus dos primeros minutos. La pareja completa: “entendí que es para… y el problema es…”. Si no coincide, cambia la primera oración. Al terminar el turno, el estudiante escribe la única frase que va a cambiar: una frase del guion, no la forma de hablar.

## Fuera del alcance del coach
No elige la métrica, no propone números, no reescribe la historia ni la ruta, no compara plataformas ni da precios, no califica: la calificación la define cada institución. Repite lo que entendió, deja que el estudiante corrija y pregunta de a una.
''',
 'tests': {
  't1': {'good': ['Una persona está activa cuando publica su primera herramienta por primera vez en sus primeros 3 días.\n¿Resuelve algo? Sí, sus vecinos ya pueden pedírsela.\n¿La hace la persona? Sí, llena el formulario.\n¿Se puede contar? Sí, queda una fila.\nDónde la cuento: tabla Herramientas, fecha de creación.', 'Una persona está activa cuando toma un tema y marca un avance por primera vez en su primera semana. Resuelve algo porque ya sabe qué estudió, lo hace ella y no la app, y queda una fila en la tabla Avances con su fecha.'],
         'weak': [('Que usen la app', 'Faltan partes'), ('Una persona está activa cuando crea una cuenta por primera vez en sus primeros 2 días. Resuelve algo porque entra, la hace la persona y se puede contar en la tabla de usuarios.', 'antes no tenía'), ('Una persona está activa cuando recibe un correo de bienvenida en sus primeros 2 días. Le sirve porque sabe qué hacer. Se cuenta en la tabla de envíos con su fecha.', 'la app sola'), ('Una persona está activa cuando anota su primer pedido con la entrega. Resuelve algo porque no lo olvida, lo hace ella y queda una fila en la tabla Pedidos.', 'Falta el plazo')]},
  't2': {'good': ['Pasos hasta la activación, antes: 7\nDespués: 3\nTexto de la primera pantalla: “Todavía no hay herramientas. Publica la primera: toma un minuto.”\nMi pareja dudó en: el campo de categoría.', 'Antes: seis pasos. Después: lo envío mañana.\nTexto: “Aquí vas a ver tus pedidos. Anota el primero.”\nMi pareja dudó en el menú.'],
         'weak': [('Antes eran muchos', 'Faltan partes'), ('Pasos antes: 7. Pasos después: 4. Texto de la primera pantalla: “No hay datos disponibles”.', 'para empezar')]},
  't3': {'good': '1. Lo que hice: agregué permisos.\n¿Y eso qué? ¿A quién le sirve? Solo Diego ve quién tiene su taladro.\n2. Lo que hice: puse una fecha en cada préstamo.\n¿Y eso qué? ¿A quién le sirve? El vecino sabe cuándo tiene que devolverlo.',
         'weak': [('Agregué permisos y nadie ve nada de más', 'dos oraciones'), ('1. Lo que hice: conecté una planilla con la app.\n¿Y eso qué? ¿A quién le sirve? Es más rápido.\n2. Lo que hice: cambié la base de datos.\n¿Y eso qué? ¿A quién le sirve? Es más eficiente.', 'habla de la app')]},
  't4': {'good': 'Problema: las herramientas prestadas no vuelven.\nPersona: Diego, un sábado por la mañana, no recuerda a quién le prestó el taladro.\nValor: abre la app y ve quién lo tiene y desde cuándo.\nDemostración: busca el taladro, ve el nombre, pide la devolución.\nDecisiones: sin mapa de vecinos, para no mostrar direcciones; lo próximo, un aviso a los siete días.',
         'weak': [('Diego no sabe quién tiene su taladro', 'Faltan líneas'), ('Problema: hice una app con base de datos, cuatro roles y filtros por estado.\nPersona: Diego, un sábado por la mañana.\nValor: ve quién tiene el taladro y desde cuándo lo tiene.\nDemostración: busca el taladro y pide la devolución.\nDecisiones: sin mapa de vecinos.', 'empieza por la app'), ('Problema: las herramientas prestadas no vuelven.\nPersona: los usuarios que prestan herramientas en el barrio.\nValor: ven quién tiene cada herramienta y desde cuándo la tiene.\nDemostración: buscan una herramienta y piden la devolución.\nDecisiones: sin mapa de vecinos.', 'no es una persona'), ('Problema: las herramientas prestadas no vuelven.\nPersona: Diego, un sábado por la mañana, no recuerda a quién le prestó el taladro.\nValor: abre la app y ve quién lo tiene y desde cuándo.\nDemostración: busca el taladro, ve el nombre, pide la devolución.\nDecisiones: usé una base de datos y un diseño azul.', 'quedó fuera')]},
  't5': {'good': '0:00 | Diego abre la app en su celular | “Es sábado y Diego necesita su taladro.”\n0:30 | Busca “taladro” | “No recuerda a quién se lo prestó.”\n1:00 | Ve el nombre y la fecha | “Ahora lo sabe.”\n1:30 | Pide la devolución y recarga | “Ya no tiene que preguntar por el chat.”',
         'weak': [('Abro la app y muestro todo', 'cuatro pasos'), ('0:00 | Diego abre la app | “Es sábado.”\n1:00 | Busca el taladro | “No recuerda.”\n2:30 | Ve el nombre | “Ahora lo sabe.”\n4:00 | Pide la devolución | “Listo.”', 'pasa de dos minutos'), ('0:00 | Abro la app | “Hago clic aquí”\n0:30 | Busco | “Después hago clic en Buscar”\n1:00 | Abro la ficha | “Y aquí está”\n1:30 | Pido | “Listo”', 'dónde se hace clic')]},
  't6': {'good': 'Mi respaldo: capturas, cinco, en orden y guardadas en mi computadora.\nUn número de mi demo: tres vecinos perdieron algo este año.\nDe dónde sale: nos lo dijeron.',
         'weak': [('Si falla, lo arreglo en el momento', 'Falta el respaldo'), ('Mi respaldo: un video. Un número de mi demo: ahorra 30 minutos al día.', '¿De dónde sale ese número?'), ('Mi respaldo: un video. Un número: 40% de ahorro, el asistente me dijo.', 'no conoce tu producto')]},
  't7': {'good': ['El asistente entendió que es una app para prestar cosas.\nMi pareja entendió que es para vecinos y el problema es que nada vuelve.\nLa línea que cambié: antes “una app de préstamos”, ahora “Diego no recuerda a quién le prestó el taladro”.', 'Mi pareja entendió que es para quien presta sus herramientas y el problema es que no vuelven. Coincide con mi historia.'],
         'weak': [('Mi pareja entendió todo', 'con sus palabras'), ('Mi pareja entendió que es para vecinos y el problema es otro. Entonces reescribí todo desde el principio.', 'más de una línea')]},
  't8': {'good': 'La frase que voy a cambiar: “Es una plataforma de gestión de préstamos entre pares”.', 'weak': [('Voy a cambiar toda la historia de principio a fin', 'una sola'), ('Voy a hablar más lento la próxima vez que presente', 'cómo hablaste')]},
 }},

{'id': 'vc-s10-home-es', 'session': 10, 'kind': 'home', 'part': 'Demo Day', 'minutes': 56, 'minutes_text': 'antes de tu turno y mientras escuchas', 'h1': 'Demo Day: prepara tu demo y llena las fichas',
 'warn': 'Todo lo que se muestra es ficticio: nombres, mensajes, fechas y documentos. En las fichas escribe el producto y tu papel, nunca el nombre de quien presenta.',
 'coach_where': 'prepara su demo de cinco minutos y llena una ficha por cada demo que escucha',
 'coach_never': 'Nunca reescribas la historia ni la ruta, nunca propongas un número, nunca pongas una nota o un puntaje y nunca des por cierto algo que el estudiante no vio.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Prepara tu demo'},
  {'id': 't1', 'h3': 'Tu historia en cinco líneas', 'instr': 'Trae tus cinco líneas y pégalas en el prompt 1. El asistente es tu <b>oyente</b>: dice para quién es, qué le costaba y qué cambió. Si no entendió, corrige tu línea, no su respuesta.',
   'bring': ('vc-s10-class-es#t4', 'Traer mi historia de la práctica en clase'),
   'prompts': [('Prompt 1 para copiar: el asistente te escucha y te dice qué entendió', P_OYENTE)],
   'label': 'Mis cinco líneas', 'rows': 9, 'ph': PH_HISTORIA},
  {'id': 't2', 'h3': 'Tu ruta', 'instr': 'Trae tu ruta de <b>cuatro pasos y dos minutos</b>. Después copia tus cinco líneas y tu ruta, y pégalas en el prompt 2: el asistente es un <b>público difícil</b> y hace cinco preguntas, una a la vez.',
   'aid': '“Todavía no lo sé. Lo averiguaría así…” es una respuesta válida.',
   'bring': ('vc-s10-class-es#t5', 'Traer mi ruta de la práctica en clase'),
   'prompts': [('Prompt 2 para copiar: el asistente como público difícil', P_PUBLICO)],
   'assemble': (['t1', 't2'], 'Copiar mis cinco líneas y mi ruta'),
   'label': 'Mi ruta de cuatro pasos', 'rows': 7, 'ph': PH_RUTA},
  {'id': 't3', 'h3': 'Tu respaldo y la lista de preparación', 'instr': 'Revisa tu respaldo y marca las <b>ocho casillas</b> antes de tu turno. Si algo no responde en diez segundos, no lo arregles en vivo: di “les muestro la grabación de este mismo recorrido” y sigue.',
   'bring': ('vc-s10-class-es#t6', 'Traer mi respaldo y mi número de la práctica en clase'),
   'checks': ['Mi ruta está escrita y la recorrí hoy con cronómetro', 'Tengo una cuenta ficticia con la sesión ya iniciada', 'Los datos ficticios están preparados, sin personas reales', 'Guardé un video de la ruta en mi computadora', 'Tengo otra conexión lista: mi celular puede compartir internet', 'El zoom del navegador está en 150% y las notificaciones, apagadas', 'Si muestro dos roles, tengo dos ventanas: una normal y una de incógnito', 'Presento la versión estable de la sesión 9, sin cambios de último momento'],
   'aid': 'Si no tienes video, toma cuatro capturas de tu ruta, en orden: sirven igual y no necesitan conexión.',
   'label': 'Mi respaldo, un número y su origen', 'rows': 5, 'ph': PH_RESPALDO},
  {'stage': 'Mientras escuchas: una ficha por demo'},
  {'id': 't4', 'h3': 'Ficha del juez: criterios 1 y 5', 'instr': 'Elige un papel por demo y cámbialo en la siguiente. El juez empieza así: <b>“Entendí que es para… y el problema es…”</b>. En cada criterio escribe <b>se vio, se vio en parte o no se vio</b>, y una oración con lo que viste.',
   'aid': 'La ficha no lleva puntajes ni notas: la calificación la define cada institución. Si repites el papel, agrega otra ficha debajo.',
   'table': [CR_H, CR[1], CR[5]],
   'label': 'Mi ficha como juez', 'rows': 9, 'ph': 'Producto: …\nPapel: juez\nEntendí que es para … y el problema es …\nCriterio 1, el problema se entiende: se vio / se vio en parte / no se vio. Evidencia: …\nCriterio 5, respeta el tiempo y responde: se vio / se vio en parte / no se vio. Evidencia: …\nPodrías probar …'},
  {'id': 't5', 'h3': 'Ficha de la persona usuaria: criterios 2 y 3', 'instr': 'La persona usuaria empieza así: <b>“Yo la usaría si…”</b>. Escribe lo que viste en la pantalla, no si te gustó.',
   'aid': 'Una sola sugerencia, que quepa en un cambio y empiece con “podrías probar”.',
   'table': [CR_H, CR[2], CR[3]],
   'label': 'Mi ficha como persona usuaria', 'rows': 9, 'ph': 'Producto: …\nPapel: persona usuaria\nYo la usaría si …\nCriterio 2, el producto funciona: se vio / se vio en parte / no se vio. Evidencia: …\nCriterio 3, el valor se ve: se vio / se vio en parte / no se vio. Evidencia: …\nPodrías probar …'},
  {'id': 't6', 'h3': 'Ficha del revisor técnico: criterio 4', 'instr': 'El revisor técnico empieza así: <b>“¿Qué pasa si…?”</b>. Mira los datos, los permisos, los límites de la IA y el origen de cada número.',
   'aid': 'Habla del producto, no de la persona.',
   'table': [CR_H, CR[4]],
   'label': 'Mi ficha como revisor técnico', 'rows': 8, 'ph': 'Producto: …\nPapel: revisor técnico\n¿Qué pasa si …?\nCriterio 4, cuida los datos y los límites: se vio / se vio en parte / no se vio. Evidencia: …\nPodrías probar …'},
 ],
 'offline': {
  'first_line': {'t1': 'qué no funcionaba, en una oración.', 't2': 'el primer paso, con su tiempo y lo que dices.', 't3': 'qué vas a mostrar si algo no responde.', 't4': 'el producto que viste y para quién entendiste que es.', 't5': 'el producto que viste y cuándo lo usarías.', 't6': 'el producto que viste y una pregunta que empiece con “¿Qué pasa si…?”.'},
  'ok': {'t1': 'Hay un problema, una persona con su momento y una decisión con lo que quedó fuera. ¿El asistente lo repite sin errores?', 't2': 'Cuatro pasos, con tiempo y con palabras. ¿Cuál acortarías si te quedas sin tiempo?', 't3': 'Respaldo listo, número con origen y lista revisada. Deja la app abierta mientras presenta la persona anterior.', 't4': 'Dos criterios con lo que viste y una sugerencia. ¿La sugerencia cabe en un solo cambio?', 't5': 'Dos criterios con lo que viste y una sugerencia. ¿Quien presentó sabría en qué pantalla pasó?', 't6': 'El criterio tiene evidencia y hay una sugerencia. ¿Tu pregunta habla del producto y no de la persona?'},
  'rules': {'t1': R_HISTORIA, 't2': R_RUTA,
   't3': R_RESPALDO + [{'min_ticks': 7,   # 7, not 8: screenshots instead of a video are a valid backup
     'msg': 'Llevas {ticks} de 8 casillas. ¿Cuál falta antes de tu turno?', 'review': 'C9', 'path': 'Completa la lista de preparación.'}],
   't4': r_ficha(2, 'Faltan los criterios 1 y 5, cada uno con lo que viste.'), 't5': r_ficha(2, 'Faltan los criterios 2 y 3, cada uno con lo que viste.'), 't6': r_ficha(1, 'Falta el criterio 4, con lo que viste.')},
  'all_pass': 'Tu demo está preparada y tus fichas tienen evidencia. Guárdalas en la carpeta de tu producto y entrega cada una al terminar el turno.', 'all_pass_review': 'C13'},
 'grounding': '''# Material de referencia: Sesión 10, Demo Day
La presentación de la sesión y la guía del Demo Day son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: preparar una demo de cinco minutos, con dos de preguntas, y llenar una ficha por cada demo que se escucha. Aquí nadie compite. Solo personas y datos ficticios.
''' + G_HISTORIA + '''
## El asistente como público difícil (diapositiva 33)
Un jurado exigente pero justo: cinco preguntas de a una, un comentario a cada respuesta y, al final, qué acortar. “Todavía no lo sé. Lo averiguaría así…” es una respuesta válida.

## La lista de preparación (diapositiva 31)
Ocho casillas: ruta recorrida hoy con cronómetro, cuenta ficticia con la sesión iniciada, datos ficticios, video guardado en la computadora, otra conexión, zoom en 150% y notificaciones apagadas, dos ventanas si se muestran dos roles, versión estable de la sesión 9. Sin video, cuatro capturas en orden sirven igual.

## La ficha y sus cinco criterios (diapositiva 37)
En cada criterio: se vio, se vio en parte o no se vio, y una oración de evidencia.
1. El problema se entiende: en el primer minuto aparece una persona, un momento y lo que le cuesta hoy. 2. El producto funciona: la acción principal se completa de principio a fin, en vivo o con el respaldo. 3. El valor se ve: muestra el resultado y nombra su métrica de activación. 4. Cuida los datos y los límites: usa datos ficticios, dice quién ve qué o qué no hace la IA, y de dónde sale cada número. 5. Respeta el tiempo y responde: termina en cinco minutos y dice con franqueza lo que todavía no sabe.

## Los tres papeles (diapositiva 38)
Juez: “Entendí que es para… y el problema es…”, criterios 1 y 5. Persona usuaria: “Yo la usaría si…”, criterios 2 y 3. Revisor técnico: “¿Qué pasa si…?”, criterio 4. Se elige uno por demo y se cambia en la siguiente.
Evidencia débil: “me gustó mucho”. Evidencia fuerte: “no supe dónde tocar después de guardar”, “guardó la solicitud y apareció primera en la lista”. Una sola sugerencia, que quepa en un cambio y empiece con “podrías probar”. Se habla del producto, no de la persona.

## Fuera del alcance del coach
No vio la demo: no confirma si la evidencia es cierta, solo si describe algo visto. No pone puntajes ni notas: la calificación la define cada institución. No propone números, no reescribe la historia ni la ruta, no compara productos entre sí.
''',
 'tests': {
  't1': {'good': 'Problema: las herramientas prestadas no vuelven.\nPersona: Diego, un sábado por la mañana, no recuerda a quién le prestó el taladro.\nValor: abre la app y ve quién lo tiene y desde cuándo. Mido quién publica su primera herramienta.\nDemostración: busca el taladro, ve el nombre, pide la devolución.\nDecisiones: sin mapa de vecinos, para no mostrar direcciones; lo próximo, un aviso a los siete días.',
         'weak': [('Es para vecinos que prestan cosas', 'Faltan líneas'), ('Problema: las herramientas prestadas no vuelven a su lugar.\nPersona: Diego, que no recuerda a quién le prestó el taladro nuevo.\nValor: abre la app y ve quién lo tiene.\nDemostración: busca el taladro, ve el nombre, pide la devolución.\nDecisiones: sin mapa de vecinos, para no mostrar direcciones.', 'no un momento')]},
  't2': {'good': '0:00 | Diego abre la app en su celular | “Es sábado y Diego necesita su taladro.”\n0:30 | Busca “taladro” | “No recuerda a quién se lo prestó.”\n1:00 | Ve el nombre y la fecha | “Ahora lo sabe.”\n1:30 | Pide la devolución y recarga | “Ya no tiene que preguntar por el chat.”',
         'weak': [('Diego abre la app\nBusca el taladro\nVe el nombre de quien lo tiene\nPide la devolución', 'Faltan los tiempos'), ('0:00 Diego abre la app\n0:30 Busca el taladro\n1:00 Ve el nombre de quien lo tiene\n1:30 Pide la devolución', 'lo que dices')]},
  't3': {'good': 'Mi respaldo: un video de la ruta, guardado en mi computadora.\nUn número de mi demo: tres vecinos perdieron algo este año.\nDe dónde sale: nos lo dijeron.',
         'weak': [('Mi respaldo: capturas en orden, guardadas en mi computadora.', 'falta el número')]},
  't4': {'good': 'Producto: préstamo de herramientas\nPapel: juez\nEntendí que es para vecinos que prestan cosas y el problema es que no vuelven.\nCriterio 1: se vio. Evidencia: en el primer minuto apareció Diego buscando su taladro.\nCriterio 5: se vio en parte. Evidencia: terminó a los cinco minutos y medio.\nPodrías probar empezar por el sábado de Diego.',
         'weak': [('Producto: préstamo de herramientas. Bien.', 'criterios 1 y 5'), ('Producto: préstamo de herramientas. Papel: juez.\nCriterio 1: se vio. Evidencia: me gustó mucho cómo lo contó.\nCriterio 5: se vio. Evidencia: terminó a tiempo.\nPodrías probar una letra más grande.', 'opinión'), ('Producto: préstamo de herramientas. Papel: juez.\nCriterio 1: se vio, 9/10. Evidencia: apareció Diego con su taladro.\nCriterio 5: se vio, 8/10. Evidencia: terminó a tiempo.', 'no lleva puntaje')]},
  't5': {'good': 'Producto: pedidos de pastelería\nPapel: persona usuaria\nYo la usaría si me avisara el día antes.\nCriterio 2: se vio. Evidencia: guardó el pedido y apareció primero en la lista.\nCriterio 3: no se vio. Evidencia: no dijo qué acción cuenta.\nPodrías probar decir la métrica después de guardar.',
         'weak': [('Producto: pedidos de pastelería. Yo la usaría si avisara. Criterio 2: se vio. Guardó el pedido y apareció en la lista. Criterio 3: se vio. Dijo qué acción cuenta.', 'Falta la sugerencia')]},
  't6': {'good': 'Producto: turnos de voluntarios\nPapel: revisor técnico\n¿Qué pasa si dos personas toman el mismo turno?\nCriterio 4: se vio en parte. Evidencia: dijo quién ve cada turno, pero no de dónde salió el número de horas.\nPodrías probar decir si las horas las contaste o las estimaste.',
         'weak': [('Producto: turnos de voluntarios. Papel: revisor técnico. ¿Qué pasa si dos personas toman el mismo turno a la vez? Podrías probar un aviso.', 'Falta marcar')]},
 }},
]
