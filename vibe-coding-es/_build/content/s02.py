# -*- coding: utf-8 -*-
"""Session 2. Sources: the material document (session 2), the deck VC-S02 and the Rise lessons of the session.
The text of the exercise "Un documento que nadie leyó" is copied from the picture on slide 34."""
from rx import *

P_ENTREVISTA = '''Tengo una idea para una app que resuelve este problema: [tu problema, en una oración]. No propongas soluciones todavía.

Hazme una sola pregunta a la vez, hasta que entiendas quién es la persona usuaria, qué le pasa y qué hace hoy para resolverlo.

Espera mi respuesta antes de pasar a la siguiente.

Después de cuatro preguntas, resume mi idea en tres líneas y dime qué sigue sin estar claro.'''
P_LEE = '''Lee completa esta especificación: [pega tu página]. No construyas nada todavía y no la reescribas.

Hazme una tabla: qué no está claro, qué falta y qué requisitos se contradicen, y en cuál de las ocho preguntas está cada cosa.

Marca los criterios que no se pueden responder con sí o no. No agregues funciones que no te pedí.

Hazme hasta cinco preguntas, primero las que impiden construir, y espera mis respuestas.

Yo actualizo la página. Recién entonces construimos, y solo lo imprescindible.'''
P_CONSTRUIR = '''Contexto. La usa la coordinadora de un equipo pequeño. Las solicitudes llegan por tres lados y no sabe cuál va primero.

Estructura. Una lista de solicitudes y un formulario. Cada solicitud guarda asunto, categoría, fecha límite, prioridad y estado. Al guardar, aparece en la lista, con lo atrasado primero.

Límites. No agregues avisos, usuarios, chat ni estadísticas. Si algo no está definido, pregúntame antes de construir. Usa solo datos ficticios.'''
P_CONTRARIA = '''Actúa como una persona escéptica. Esta es mi idea: [tu problema y tu propuesta de valor, en dos oraciones].

Dame tres razones concretas por las que nadie la usaría.

Para cada razón, propón una comprobación pequeña que yo pueda hacer esta semana para saber si tienes razón. Sin cifras ni estudios: solo lo que yo pueda ver o preguntar.

No me convenzas de nada. Yo decido qué cambio.'''

MAP = {'C1': 'Sesión 2 · Las cuatro señales y el arreglo casero (diapositivas 7 y 8)', 'C2': 'Sesión 2 · Preguntas de entrevista y guion de cinco preguntas (diapositivas 10 y 11)',
       'C3': 'Sesión 2 · Supuesto y hallazgo (diapositiva 12)', 'C4': 'Sesión 2 · Una persona, una hoja (diapositiva 14)',
       'C5': 'Sesión 2 · La IA en esta etapa y las cifras sin fuente (diapositivas 15 y 16)', 'C6': 'Sesión 2 · El problema y su fórmula de cuatro piezas (diapositivas 18 y 19)',
       'C7': 'Sesión 2 · Las ocho preguntas y el escenario principal (diapositivas 20 y 21)', 'C8': 'Sesión 2 · Deja que el asistente te entreviste (diapositiva 22)',
       'C9': 'Sesión 2 · El mínimo, las cuatro cajas y la prueba del recorte (diapositivas 26 a 28)', 'C10': 'Sesión 2 · Qué ve, qué hace y qué se guarda (diapositiva 29)',
       'C11': 'Sesión 2 · Historias de usuario (diapositiva 30)', 'C12': 'Sesión 2 · Criterios de aceptación (diapositiva 31)', 'C13': 'Sesión 2 · Casos límite (diapositiva 32)',
       'C14': 'Sesión 2 · Un documento que nadie leyó y el lápiz rojo (diapositivas 34 y 35)', 'C15': 'Sesión 2 · Que lea y pregunte antes de construir (diapositivas 36 y 37)',
       'C16': 'Sesión 2 · El ejemplo completo (diapositiva 33)', 'C17': 'Sesión 2 · Tarea (diapositiva 41)'}

LAPIZ = ['No quedó un saludo del chat', 'No quedó una plantilla sin completar, con corchetes', 'No hay frases que sirven para todo', 'El modelo no habla de sí mismo',
         'Ninguna parte contradice a otra', 'No hay números sin dato', 'No hay enlaces que nadie abrió', 'No quedó una oferta para seguir']
CINCO = ['¿Cuándo fue la última vez que te pasó?', 'Cuéntame paso a paso qué hiciste.', '¿Qué fue lo que más te costó?', '¿Con qué lo resuelves? ¿Qué le falta?', '¿Qué pasa si esto sigue igual?']

# ---- shared rules ----
WONT = r"(won[’'´]?t|no por ahora)"
RESTOS = {'none': [r'¡claro!', r'\baqu[ií] tienes (una|la|tu|el|un)' + Z, r'como (un )?modelo de lenguaje', r'\bespero que (te |esto )?(te )?(sirva|ayude)', r'\bsolo dime' + Z, r'\bsi quieres,? (tambi[eé]n )?(puedo|preparo|te preparo)' + Z, r'utm_source', r'\bde x a y' + Z],
          'msg': 'Quedó un resto del chat en tu texto. Léelo línea por línea: ¿qué frase no escribiste tú?', 'review': 'C14', 'path': 'Quita los restos del chat de tu texto.'}
CORCHETES = {'none': [r'\[[^\]]{3,60}\]'], 'msg': 'Quedó un espacio entre corchetes sin completar. Reemplázalo por tu texto.', 'review': 'C14', 'path': 'Completa los corchetes que quedaron sin llenar.'}
CIFRA = {'none': [r'\bseg[uú]n (un |una |los |las |varios |algunos )?(estudios?|encuestas?|estad[ií]sticas?|expertos)' + Z, r'los estudios (muestran|dicen)', r'\b\d{1,3}\s?% de (los|las|la gente)' + Z],
         'msg': 'Hay una cifra sin fuente. ¿Tienes el enlace y lo abriste? Si no, quita el número.', 'review': 'C5', 'path': 'Busca la fuente de la cifra o quítala.'}
OPINA = {'none': [r'\b(le|les|me) (gust[oó]|encant[oó]|pareci[oó] (una )?(muy )?(buena|genial|[uú]til|interesante)) (la|mi) (idea|app)' + Z, r'\bdijo que (s[ií] )?(la|lo) (usar[ií]a|descargar[ií]a|comprar[ií]a)' + Z, r'\busar[ií]a mi app' + Z, r'\b(qu[eé] |muy |gran )?buena idea' + Z],
         'msg': 'Eso es una opinión sobre tu idea. ¿Cuándo fue la última vez que le pasó, y qué hizo?', 'review': 'C2', 'path': 'Cambia las opiniones por algo que ya le pasó a la persona.'}
FRASE = {'any': [r'[“"«][^”"»]{8,}[”"»]'], 'msg': 'Falta una frase textual, entre comillas. ¿Cuáles fueron sus palabras exactas?', 'review': 'C3', 'path': 'Agrega una frase textual, sin el nombre de la persona.'}
FUNC = r'(((mi|la|una|esta) app(?! de )|(mi|la|una) aplicaci[oó]n|(una|la|mi) pantalla|un bot[oó]n|una funci[oó]n|un filtro|un formulario|notificaciones)' + Z + r'|(falta|faltan|no tiene|no hay|no existe|necesita)( ninguna?| una?)? (app|aplicaci[oó]n|recordatorios?|avisos|notificaci[oó]n))'
R_PERSONA = [
    {'none': [r'(qui[eé]n( es)?|persona( usuaria)?)\W{1,5}(son |es )?(l[oa]s |tod[oa]s (l[oa]s )?|cualquier )?(estudiantes|negocios|empresas|clientes|usuarios|j[oó]venes|emprendedor(es|as)|profesor(es|as)|docentes|equipos|personas|mundo|gente)' + Z, r'(qui[eé]n( es)?|persona( usuaria)?)\W{1,5}[^\n]{0,20}(todo el mundo|cualquiera|toda la gente|cualquier persona)' + Z],
     'msg': 'Eso es un grupo. ¿Qué está haciendo esa persona justo antes de abrir la app?', 'review': 'C4', 'path': 'Cambia el grupo por una sola persona, en una situación concreta.'},
    FRASE,
    {'any': [r'\b(y )?por eso' + Z, r'\bas[ií] que' + Z, r'\by (pierde|termina|tiene que)' + Z], 'msg': 'Al problema le falta la última pieza: “y por eso…”. ¿Qué pierde esa persona?', 'review': 'C6', 'path': 'Completa la última pieza del problema: qué pierde la persona.'},
    {'none': [r'^(?![\s\S]*(reescrit|despu[eé]s de la revisi)[^\n:]*:[^\n]{30,})[\s\S]*(problema[^\n]{0,30}|\n\W*)cuando [^\n]{0,240}' + FUNC, r'(reescrit|despu[eé]s de la revisi)[^\n]{0,40}cuando [^\n]{0,240}' + FUNC, r'problema[^\n:]*:\s*(una app|le falta una app|no (hay|existe) una app)'],
     'msg': 'Tu problema nombra una función o una app. ¿Qué pasó la última vez, sin mencionar ninguna herramienta nueva?', 'review': 'C6', 'path': 'Reescribe el problema como una situación, sin funciones.'},
    {'none': [r'm[aá]s eficiente' + Z, r'm[aá]s productiv[oa]' + Z, r'mejorar la eficiencia'], 'msg': '“Ser más eficiente” no dice qué cambia. ¿Qué va a saber o a poder hacer esa persona que hoy no puede?', 'review': 'C7', 'path': 'Escribe qué cambia para la persona con algo que se pueda notar.'},
    {'none': [r'escenario\s*(principal\s*)?(n[uú]mero )?(2|3|dos|tres)' + Z, r'(segundo|tercer|otro) escenario', r'escenarios principales\s*:'], 'msg': 'Hay más de un escenario principal. Si los otros fueran imposibles, ¿cuál conservarías?', 'review': 'C7', 'path': 'Elige un solo escenario principal.'},
    {'any': [r'escenario[^\n]*([,;.→>/][^\n]+){3,}', r'escenario[^\n]*\n(\W*[^\n]+\n){3,}', r'escenario[\s\S]*\b5\s*[.):-]'], 'msg': 'El escenario va en cinco pasos, de principio a fin. ¿Qué ocurre primero y cómo termina el día de esa persona?', 'review': 'C7', 'path': 'Completa los cinco pasos del escenario principal.'},
]
R_CAJAS = [
    {'any': [WONT], 'msg': 'Falta la cuarta caja, “no por ahora”. ¿Qué decides no construir en esta versión, y por qué?', 'review': 'C9', 'path': 'Llena la caja “no por ahora”.'},
    {'none': [WONT + r'[^\n:]*:\s*(…|\.\.\.|nada|ningun[oa]|vac[ií]a|-)?\s*(\n|$)(?!\s*[-•*a-záéíóú¿])'], 'msg': '“No por ahora” está vacía. Si todo entra, no elegiste nada. ¿Qué dejas fuera, y por qué?', 'review': 'C9', 'path': 'Llena la caja “no por ahora”.'},
    {'any': [WONT + r'[\s\S]{0,400}(porque|\bya (usan?|hay|tienen?|existe)|nadie|no (hace|hacen) falta|no se cae|todav[ií]a|puede(n)? esperar|despu[eé]s|m[aá]s adelante|pr[oó]xima|sobra|alcanza|basta|raz[oó]n:|complic|primero|no aparece|no lo pid|cuesta|tarda|solo )'], 'msg': 'Cada “no por ahora” lleva una razón. ¿Por qué lo dejas fuera?', 'review': 'C9', 'path': 'Escribe una razón en cada “no por ahora”.'},
    {'none': [r'(must|imprescindible)[^\n]*([,;][^\n,;]+){5,}', r'(must|imprescindible)[^\n]*\n(\s*[-•*][^\n]+\n){6,}'], 'msg': 'Hay más de cinco imprescindibles. Haz la prueba del recorte: ¿cuáles aparecen en tu escenario de cinco pasos?', 'review': 'C9', 'path': 'Recorta los imprescindibles a los que aparecen en tu escenario.'},
]
R_VER = [
    {'any': [r'\b(pantallas?|p[aá]ginas?|la lista|una lista|formulario|un inicio|el inicio|vista|panel|calendario)' + Z], 'msg': '¿Qué ve la persona y qué hace ahí? Nombra las pantallas y las acciones, en orden.', 'review': 'C10', 'path': 'Nombra las pantallas y las acciones de tu primera versión.'},
    {'any': [r'(guarda[\wáéíóúñ]*|informaci[oó]n|datos|campos)[^\n]*(,| y )', r'(,| y )[^\n]*(guarda|datos|campos)', r'\n\W*7[^\n]*(,| y )', r'(guarda[\wáéíóúñ]*|informaci[oó]n|datos|campos)[^\n]*\n\W*[a-záéíóú]'], 'msg': '¿Qué información se guarda? Falta la lista de datos de cada registro.', 'review': 'C10', 'path': 'Escribe la lista de datos que se guardan.'},
]
CRIT_VAGO = {'none': [r'(?:^|\n)(?![^\n]*quiero)[^\n]*\b(sea|son|es|se vea|se ve|funcione|funciona|quede|cargue)n? (muy |m[aá]s |bien )?(f[aá]cil|r[aá]pid[oa]|clar[oa]|bonit[oa]|intuitiv[oa]|sencill[oa]|simple|agradable|amigable|modern[oa]|bien)' + Z, r'(?:^|\n)(?![^\n]*quiero)[^\n]*f[aá]cil de usar'],
             'msg': 'Un criterio es una opinión: dos personas podrían responder distinto. ¿Qué verías en la pantalla si se cumple?', 'review': 'C12', 'path': 'Cambia las opiniones de tus criterios por algo que se vea en la pantalla.'}
LIMITE = {'any': [r'(l[ií]mite[\s\S]*){2}', r'casos l[ií]mite'], 'msg': 'Marca dos criterios como caso límite. ¿Qué pasa cuando algo falta o sale mal?', 'review': 'C13', 'path': 'Marca dos criterios como caso límite.'}
TICKS = {'min_ticks': 8, 'msg': 'Lee tu página completa con el lápiz rojo. Marcaste {ticks} de 8 casillas: ¿cuál te falta revisar?', 'review': 'C14', 'path': 'Termina la lectura con el lápiz rojo: ocho casillas.'}

# ---- example answers (fictional: tools lent between neighbours, from the material document) ----
OK_PERSONA = '''1. Quién es: un vecino que presta sus herramientas en un edificio de veinte departamentos.
Qué quiere lograr: tener su taladro a mano cuando lo necesita.
Qué le frustra: no recordar a quién se lo dio.
Qué usa hoy: una lista pegada en la pared.
Frase textual: “No me molesta prestar. Me molesta tener que ir a preguntar puerta por puerta.”
2. Problema: Cuando un vecino presta una herramienta, a quien la prestó le pasa que no recuerda a quién se la dio, y por eso pregunta puerta por puerta o compra otra.
3. Qué debe cambiar: sabe en un minuto quién tiene cada herramienta.
4. Escenario principal: le piden el taladro, lo registra, lo ve en la lista, marca cuando vuelve y el sábado lo encuentra en su lugar.'''
OK_REVISADO = OK_PERSONA + '\nProblema después de la revisión de mi pareja: quedó igual, no subrayó ninguna función.'
OK_ALCANCE = '''5. El mínimo
Must, imprescindible: publicar una herramienta, marcar quién la tiene, ver las no devueltas.
Should, importante: fecha de devolución.
Could, deseable: foto de la herramienta.
Won’t, no por ahora: chat, porque ya usan otro; pagos, porque nadie cobra.
6. Qué ve y qué hace: abre la lista, agrega una herramienta en el formulario y marca quién la tiene.
7. Qué se guarda: nombre de la herramienta, quién la tiene, fecha de devolución y estado.'''
OK_CRITERIOS = '''Historias
Como vecino que presta, quiero ver qué no me han devuelto, para pedirlo antes de necesitarlo.
Como vecino que presta, quiero marcar quién la tiene, para no preguntar puerta por puerta.
Como vecino que pide, quiero ver qué está disponible, para no molestar a quien ya prestó la suya.
8. Criterios de sí o no
1. Una herramienta con fecha pasada aparece arriba y dice “Atrasada”.
2. Al guardar un préstamo, aparece en la lista sin recargar.
3. El estado nuevo sigue ahí después de recargar.
4. Sin nombre de herramienta no se guarda y se indica cuál es el campo que falta (caso límite).
5. Con la lista vacía aparece un mensaje que dice qué hacer (caso límite).'''

G_COMUN = '''
## El problema (diapositivas 6, 18 y 19)
Idea, problema, propuesta de valor y producto son cosas distintas. Un problema describe un momento en que algo sale mal, no una función. Fórmula de cuatro piezas: cuando [situación concreta], a esta persona [quién es], le pasa que [qué sale mal], y por eso [qué pierde]. La pieza que más queda en blanco es la última.
Débil: “una app para gestionar solicitudes”, “le falta una app”. Fuerte (ejemplo ficticio de la presentación): “Cuando llegan solicitudes por mensaje, por correo y de palabra, a la coordinadora de un equipo pequeño le pasa que no sabe cuál va primero, y por eso se entera de lo urgente cuando ya venció”.

## La persona usuaria (diapositiva 14)
Una sola persona central: quién es (situación y rol, sin nombre real), qué quiere lograr, qué le frustra, qué usa hoy y una frase textual. Débil: un grupo (“estudiantes”, “negocios”) o edad y gustos. Pregunta útil: ¿qué está haciendo esa persona justo antes de abrir la app?

## Las ocho preguntas (diapositivas 20, 21, 26 a 33)
1 Para quién. 2 Qué problema. 3 Qué debe cambiar. 4 Escenario principal, uno solo, en cinco pasos. 5 El mínimo: cuatro cajas, Must (imprescindible, sin eso el escenario no funciona), Should (importante), Could (deseable), Won’t (no por ahora, con una razón). 6 Qué ve y qué hace. 7 Qué información se guarda. 8 Cómo se comprueba.
Prueba del recorte: ¿se cae el escenario sin esto? Si todo está en la primera caja, no se eligió nada. “Ser más eficiente” no sirve como respuesta a la pregunta 3.
Historia de usuario: como, quiero, para. Si el “para” repite la acción, todavía no se sabe por qué importa.
Criterio: se responde con sí o no y dos personas responderían lo mismo. Débil: “que sea fácil”, “que se vea claro”. Fuerte: “Una solicitud con fecha pasada aparece arriba y dice ‘Atrasada’”. Casos límite: no hay datos, falta un campo, fecha pasada, se guarda dos veces.

## El lápiz rojo (diapositiva 35)
Ocho restos que delatan que nadie leyó: saludo del chat, plantilla sin completar, frase que sirve para todo, el modelo habla de sí mismo, contradicción, números sin dato, enlace que nadie abrió, oferta para seguir. Escribir con IA está bien; quien entrega responde por cada palabra. Una cifra sin fuente se quita, y un enlace hay que abrirlo (diapositiva 16).
'''

PAGES = [
{'id': 'vc-s02-class-es', 'session': 2, 'kind': 'class', 'minutes': 66, 'minutes_text': '66 minutos en cuatro prácticas y un ejercicio de 3', 'h1': 'Práctica en clase: tu especificación de una página',
 'warn': 'Trabaja siempre sobre tu producto y solo con datos ficticios. No anotes nombres, teléfonos ni datos privados de nadie: “una persona que estudia y trabaja” alcanza.',
 'coach_where': 'comprueba que su problema es real y lo convierte en una especificación de una página',
 'coach_never': 'Nunca reescribas la respuesta ni propongas funciones nuevas. Señala el hueco y haz una pregunta. En el ejercicio del documento nunca digas cuáles son los restos.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · Etapa A: anotar (4 min) · Etapa B: comparar (4 min)'},
  {'id': 't1', 'h3': 'Tres cosas que te molestaron esta semana', 'instr': 'Trabajo individual. Escribe tres cosas que te molestaron en el estudio, el trabajo o la casa y, junto a cada una, <b>qué arreglo casero usas hoy</b>. Después cuenta cuántas de las cuatro señales tiene cada una, haz la misma cuenta con tu idea inicial y decide.',
   'qs': ['<b>Se repite:</b> pasa todas las semanas, no una vez al año.', '<b>Duele:</b> cuesta tiempo, dinero o paciencia.', '<b>Ya hay un arreglo casero:</b> la gente intenta resolverlo por su cuenta.', '<b>Alguien pagaría:</b> con dinero, con tiempo o con atención.'],
   'aid': 'Es el último momento barato para cambiar de idea. Seguir con la tuya también es una decisión.',
   'label': 'Mis tres molestias, sus señales y mi decisión', 'rows': 9, 'ph': 'Molestia · arreglo casero de hoy · señales que tiene (se repite, duele, ya hay arreglo, alguien pagaría)\n1. … · … · …\n2. … · … · …\n3. … · … · …\nMi idea inicial · … · …\nDecisión (sigo, ajusto o cambio), en una línea: …'},
  {'stage': 'Práctica 2 · Etapa A: entrevistar (7 min) · Etapa B: separar (3 min)'},
  {'id': 't2', 'h3': 'Una entrevista corta', 'instr': 'En parejas, tres minutos y medio por persona. Pregunta sobre el problema de tu app <b>sin mostrarla ni describirla</b>, en este orden. Después marca cada nota como supuesto o hallazgo, elige la frase textual que más te sirve y encierra el supuesto más riesgoso.',
   'qs': CINCO, 'aid': 'Pide permiso y espera después de cada pregunta. Supuesto: lo que creemos. Hallazgo: lo que dijo la persona. El más riesgoso es el que, si es falso, te obliga a cambiar de idea.',
   'label': 'Mis notas, sin nombres', 'rows': 9, 'ph': '1. La última vez: … (supuesto o hallazgo)\n2. El recorrido: … (…)\n3. Lo difícil: … (…)\n4. Lo que usa hoy: … (…)\n5. La consecuencia: … (…)\nLa frase textual que más me sirve: “…”\nEl supuesto más riesgoso: …'},
  {'stage': 'Práctica 3 · Etapa A: responder (6 min)'},
  {'id': 't3', 'h3': 'El asistente te entrevista a ti', 'instr': 'Copia el prompt en tu asistente de chat. Responde <b>con lo que escuchaste, no con lo que supones</b>. Al final, pega el resumen en tres líneas y anota la pregunta que no supiste responder: esa es la que falta investigar.',
   'prompts': [('Prompt para copiar: deja que el asistente te entreviste a ti', P_ENTREVISTA)],
   'aid': 'Si propone una solución, recuérdale la primera línea. Sin cuenta o sin conexión, tu pareja hace de entrevistadora con las mismas reglas.',
   'label': 'El resumen y la pregunta que falta', 'rows': 6, 'ph': 'Resumen en tres líneas: …\nLa pregunta que no supe responder: …'},
  {'stage': 'Práctica 3 · Etapa B: escribir (6 min) · Etapa C: poner a prueba (3 min)'},
  {'id': 't4', 'h3': 'Persona, problema y escenario', 'instr': 'Escribe oraciones completas: si una cuesta escribirla, esa decisión todavía no está tomada. Después intercambia la hoja con tu pareja, sin explicar. Tu pareja subraya <b>toda función que aparezca en el problema</b> y tú reescribes esa parte como una situación.',
   'label': 'Mi especificación, preguntas 1 a 4', 'rows': 14, 'ph': '1. Persona. Quién es: …\nQué quiere lograr: …\nQué le frustra: …\nQué usa hoy: …\nFrase textual: “…”\n2. Problema: Cuando …, a … le pasa que …, y por eso …\n3. Qué debe cambiar para ella: …\n4. Escenario principal, en cinco pasos: … → … → … → … → …\nProblema después de la revisión de mi pareja: …'},
  {'stage': 'Ejercicio · Un documento que nadie leyó (3 min, en parejas)'},
  {'id': 't5', 'h3': '¿Qué no debería estar aquí?', 'instr': 'Es un documento ficticio, copiado de un chat y entregado sin leer. Toca <b>las líneas que no deberían estar</b> y después revisa. Hay ocho restos, y uno de ellos aparece en dos lugares: son nueve líneas.',
   'spot': {'label': 'Documento ficticio, línea por línea', 'lines': [
     ('¡Claro! Aquí tienes una versión profesional de tu especificación, lista para entregar:', '1. Saludo del chat. Nadie lo quitó antes de entregar.'),
     ('App de solicitudes', None),
     ('Especificación de [nombre de tu equipo], versión 1', '2. Plantilla sin completar: quedaron los corchetes.'),
     ('El problema', None),
     ('Una solución innovadora, de valor único para cada equipo.', '3. Frase que sirve para todo. No dice qué sale mal ni a quién.'),
     ('Como modelo de lenguaje no tengo acceso a los datos de tu equipo, pero se puede suponer que se pierden solicitudes.', '4. El modelo habla de sí mismo.'),
     ('Qué entra', None),
     ('Crear solicitudes y verlas en una lista.', None),
     ('Cambiar el estado de cada solicitud.', None),
     ('Enviar un correo automático al encargado.', '5. Se contradice con otra línea: una dice que envía correos y la otra que no. La plataforma elige una versión sin avisar.'),
     ('Resultado esperado', None),
     ('Bajar el tiempo de respuesta de X a Y minutos.', '6. Números sin dato: nadie midió nada.'),
     ('Límites', None),
     ('Esta versión no envía avisos ni correos.', '5, otra vez. Es la segunda mitad de la contradicción.'),
     ('Fuentes', None),
     ('guia-solicitudes.example/?utm_source=chatgpt.com', '7. Enlace que nadie abrió. La marca del final delata que se copió de un chat.'),
     ('Si quieres, también preparo una presentación. ¡Solo dime!', '8. Oferta para seguir la conversación.')]},
   'label': 'El resto que está en dos lugares, y qué daño hace', 'rows': 4, 'ph': 'Las dos líneas son: …\nSi nadie lo corrige: …'},
  {'stage': 'Práctica 4 · Etapa A: alcance (9 min)'},
  {'id': 't6', 'h3': 'Cuatro cajas, qué ve y qué se guarda', 'instr': 'Reparte tus funciones en las cuatro cajas y haz la prueba del recorte con cada imprescindible: <b>¿se cae el escenario sin esto?</b> Escribe una razón en cada “no por ahora”. Después anota qué ve la persona, qué hace y qué se guarda.',
   'table': [['Caja', 'Qué va aquí'], ['<b>Must:</b> imprescindible', 'Sin eso, el escenario principal no funciona.'], ['<b>Should:</b> importante', 'Importa, pero el producto funciona igual.'], ['<b>Could:</b> deseable', 'Si sobra tiempo.'], ['<b>Won’t:</b> no por ahora', 'Decides no hacerlo en esta versión, y dices por qué.']],
   'aid': 'Empieza por la cuarta caja. Si todo está en la primera, no elegiste nada.',
   'label': 'Mi especificación, preguntas 5 a 7', 'rows': 10, 'ph': '5. El mínimo\nMust, imprescindible: …\nShould, importante: …\nCould, deseable: …\nWon’t, no por ahora: …, porque …\n6. Qué ve y qué hace, en orden: …\n7. Qué se guarda: …'},
  {'stage': 'Práctica 4 · Etapa B: criterios (12 min)'},
  {'id': 't7', 'h3': 'Tres historias y cinco criterios', 'instr': 'Escribe tres historias de usuario, una por cada cosa imprescindible, y cinco criterios que se respondan <b>con sí o no</b>. Marca al menos dos como caso límite.',
   'qs': ['No hay datos: ¿qué ve alguien que abre la app por primera vez?', 'Falta un campo: ¿se guarda igual?', 'La fecha ya pasó: ¿qué cambia?', 'Se guarda dos veces: ¿crea un duplicado o avisa?'],
   'aid': 'En lugar de “que sea fácil”: “No se guarda sin asunto. Al guardar, aparece en la lista sin recargar”.',
   'label': 'Mis historias y la pregunta 8', 'rows': 12, 'ph': 'Como …, quiero …, para …\nComo …, quiero …, para …\nComo …, quiero …, para …\n8. Criterios de sí o no\n1. …\n2. …\n3. …\n4. … (caso límite)\n5. … (caso límite)'},
  {'stage': 'Práctica 4 · Etapa C: revisión (12 min)'},
  {'id': 't8', 'h3': 'Lápiz rojo y tres huecos', 'instr': 'Lee tu página completa con el lápiz rojo y marca cada casilla cuando lo hayas revisado. Copia tu especificación con el botón de abajo, úsala con el primer prompt y <b>resuelve los tres primeros huecos</b>. Corrige tu página arriba. Tu pareja marca los criterios que no se responden con sí o no.',
   'prompts': [('Prompt para copiar: que lea y pregunte antes de construir', P_LEE), ('Prompt para construir: contexto, estructura y límites (ejemplo de la clase)', P_CONSTRUIR)],
   'checks': LAPIZ, 'aid': 'El asistente pregunta, tú decides. Una sugerencia que es una función nueva no es un hueco: va a “no por ahora”.',
   'label': 'Tres huecos y mi decisión en cada uno', 'rows': 7, 'ph': 'Hueco · la pregunta · lo que decidí\n1. … · … · …\n2. … · … · …\n3. … · … · …',
   'assemble': (['t4', 't6', 't7'], 'Copiar mi especificación completa')},
 ],
 'offline': {
  'first_line': {'t1': 'una cosa que te molestó esta semana y cómo la resuelves hoy.', 't2': 'cuándo fue la última vez que le pasó a la persona.', 't3': 'el resumen que te entregó el asistente.', 't4': 'quién es la persona, con su situación y sin su nombre.', 't5': 'una de las dos líneas que dicen algo sobre lo mismo.', 't6': 'algo que decides no construir en esta versión.', 't7': 'una historia: como, quiero, para.', 't8': 'el primer hueco que encontró el asistente.'},
  'ok': {'t1': 'Comparaste tu idea con las cuatro señales y tomaste una decisión. ¿Qué señal pesó más?', 't2': 'Hay hechos, una frase textual y un supuesto por comprobar. Ese supuesto es parte de la tarea.', 't3': 'Tienes el resumen y la pregunta que falta. ¿A quién podrías hacérsela esta semana?',
         't4': 'Una persona, una situación y un solo escenario. Léelo otra vez: ¿alguien que no conoce tu idea lo entiende sin explicación?', 't5': 'Encontraste el que casi nadie ve. Ahora lee tu propia página con el mismo cuidado.', 't6': 'Las cuatro cajas tienen decisiones y “no por ahora” tiene razones. ¿Cada imprescindible aparece en tu escenario?',
         't7': 'Las historias dicen para qué y los criterios se responden con sí o no. Pide a tu pareja que los lea: ¿respondería lo mismo que tú?', 't8': 'Tres huecos con su decisión. Confirma que ya corregiste la página y copia tu especificación.'},
  'rules': {
   't1': [{'min_len': 120, 'msg': 'Faltan filas. Son tres molestias, y junto a cada una va su arreglo casero de hoy.', 'review': 'C1', 'path': 'Completa las tres molestias con su arreglo casero.'},
          {'none': [r'arreglo( casero)?( de hoy)?\s*[:·]?\s*(ninguno|no hay|nada)' + Z], 'msg': 'Casi siempre hay un arreglo: un cuaderno, una alarma, un chat. ¿Qué haces hoy cuando te pasa?', 'review': 'C1', 'path': 'Busca el arreglo casero que ya usas.'},
          {'any': [r'se repite', r'\brepite', r'\bduele', r'se[ñn]al', r'pagar[ií]a', r'\b[0-4] de (4|cuatro)'], 'msg': '¿Cuántas de las cuatro señales tiene cada molestia? Se repite, duele, ya hay arreglo casero, alguien pagaría.', 'review': 'C1', 'path': 'Cuenta las cuatro señales en cada fila.'},
          {'any': [r'\bidea'], 'msg': 'Haz la misma cuenta con tu idea inicial. ¿Cuántas señales tiene?', 'review': 'C1', 'path': 'Cuenta las señales de tu idea inicial.'},
          {'any': [r'\b(sigo|seguimos|seguir|ajust[\wáéíóúñ]*|cambi[\wáéíóúñ]*|me quedo|contin[uú][\wáéíóúñ]*)' + Z], 'msg': 'Falta la decisión, en una línea: ¿sigues con tu idea, la ajustas o la cambias?', 'review': 'C1', 'path': 'Escribe tu decisión en una línea.'}],
   't2': [{'min_len': 180, 'msg': 'Faltan respuestas. Son cinco: la última vez, el recorrido, lo difícil, lo que usa hoy y la consecuencia.', 'review': 'C2', 'path': 'Completa las cinco respuestas de la entrevista.'},
          OPINA,
          {'none': [r'hallazgo\s*[:.)-]*\s*(yo )?(creo|supongo|imagino|me parece|seguramente|probablemente)' + Z], 'msg': 'Ese hallazgo suena a supuesto. ¿Quién lo dijo y con qué palabras?', 'review': 'C3', 'path': 'Revisa qué notas son hallazgos de verdad.'},
          FRASE,
          {'any': [r'hallazgo', r'\(h\)'], 'msg': 'Marca cada nota: ¿es un supuesto tuyo o un hallazgo, algo que dijo la persona?', 'review': 'C3', 'path': 'Marca cada nota como supuesto o hallazgo.'},
          {'any': [r'riesgos', r'si es falso', r'obliga a cambiar'], 'msg': '¿Cuál es el supuesto más riesgoso: el que, si es falso, te obliga a cambiar de idea?', 'review': 'C3', 'path': 'Elige el supuesto más riesgoso.'}],
   't3': [{'min_len': 100, 'msg': 'Falta el resumen de tres líneas que entregó el asistente, o la pregunta que no supiste responder.', 'review': 'C8', 'path': 'Pega el resumen y la pregunta que quedó abierta.'},
          CIFRA,
          {'none': [r'(no supe( responder)?|pregunta[^\n]{0,30})\s*:\s*(ninguna|no hubo|nada|las supe todas)' + Z], 'msg': 'Mira el final de lo que respondió el asistente: ¿qué dijo que sigue sin estar claro?', 'review': 'C8', 'path': 'Busca la pregunta que sigue abierta.'},
          {'any': [r'\?', r'no supe', r'no s[eé]' + Z, r'sin (estar )?clar', r'pregunta'], 'msg': '¿Qué pregunta no supiste responder? Esa es la que falta investigar.', 'review': 'C8', 'path': 'Anota la pregunta que no supiste responder.'}],
   't4': [{'min_len': 260, 'msg': 'Faltan respuestas. Son cuatro: la persona, el problema, qué debe cambiar y el escenario.', 'review': 'C7', 'path': 'Completa las preguntas 1 a 4.'}, RESTOS, CORCHETES, CIFRA] + R_PERSONA +
         [{'any': [r'revisi[oó]n', r'reescrit', r'subray', r'mi pareja'], 'msg': '¿Qué subrayó tu pareja? Escribe cómo quedó el problema después de su revisión.', 'review': 'C6', 'path': 'Pasa la hoja a tu pareja y escribe el problema como quedó.'}],
   't5': [{'min_len': 50, 'msg': 'Escribe las dos líneas y qué daño hace ese resto si nadie lo corrige.', 'review': 'C14', 'path': 'Escribe las dos líneas y el daño que hacen.'},
          {'any': [r'correo', r'contradi', r'avisos?' + Z], 'msg': 'Compara dos secciones distintas del documento. ¿Cuáles dicen algo sobre lo mismo?', 'review': 'C14', 'path': 'Vuelve al documento y compara dos secciones.'},
          {'any': [r'\b(plataforma|constru[\wáéíóúñ]*|elig[\wáéíóúñ]*|eleg[\wáéíóúñ]*|decid[\wáéíóúñ]*|adivin[\wáéíóúñ]*|confu[\wáéíóúñ]*|invent[\wáéíóúñ]*|escog[\wáéíóúñ]*|no sabe|sin avisar|sin saber|una de las dos)' + Z], 'msg': '¿Qué daño hace? Piensa qué haría la plataforma con las dos versiones.', 'review': 'C14', 'path': 'Escribe qué haría la plataforma con ese resto.'}],
   't6': [{'min_len': 180, 'msg': 'Faltan partes. Son las cuatro cajas, qué ve y qué hace la persona, y qué se guarda.', 'review': 'C9', 'path': 'Completa las preguntas 5 a 7.'}, RESTOS] + R_CAJAS + R_VER,
   't7': [{'min_len': 240, 'msg': 'Todavía faltan partes. Son tres historias y cinco criterios.', 'review': 'C11', 'path': 'Completa las tres historias y los cinco criterios.'}, RESTOS,
          {'any': [r'(?:quiero[\s\S]*?\bpara' + Z + r'[\s\S]*?){3}'], 'msg': 'Las historias son tres, y cada una lleva sus tres piezas: como, quiero, para. ¿Cuál falta?', 'review': 'C11', 'path': 'Completa las tres historias con su “para”.'},
          {'none': [r'quiero (\w{4,7})[\wáéíóúñ]*[^\n]{0,80}\bpara (poder )?\1'], 'msg': 'Un “para” repite la acción. ¿Qué gana o qué decide la persona después?', 'review': 'C11', 'path': 'Escribe un “para” que diga qué gana la persona.'},
          CRIT_VAGO,
          {'any': lines(8), 'msg': 'Faltan criterios. Son cinco, uno por línea, y cada uno se responde con sí o no.', 'review': 'C12', 'path': 'Completa los cinco criterios.'},
          LIMITE],
   't8': [TICKS,
          {'min_len': 130, 'msg': 'Faltan huecos. Son tres, y en cada uno escribes la pregunta y lo que decidiste.', 'review': 'C15', 'path': 'Resuelve los tres primeros huecos.'},
          {'any': lines(3), 'msg': 'Escribe un hueco por línea, tres líneas. ¿Cuál es el que más impide construir?', 'review': 'C15', 'path': 'Escribe los tres huecos, uno por línea.'},
          {'any': [r'\b(decid[\wáéíóúñ]*|decisi[oó]n|qued[oóa][\wáéíóúñ]*|agregu[eé]|quit[eé]|cambi[eé]|correg[ií]|no por ahora|defin[ií]|escrib[ií]|en esta versi[oó]n|nadie|solo|va a|muestra[\wáéíóúñ]*|se (marca|muestra|guarda|avisa))' + Z], 'msg': 'Está el hueco, pero falta tu decisión. ¿Qué cambiaste en la página?', 'review': 'C15', 'path': 'Escribe qué decidiste en cada hueco.'}]},
  'all_pass': 'Tu especificación está completa. Guarda la página en la carpeta de tu producto: las sesiones 3 y 4 parten de ella.', 'all_pass_review': 'C17'},
 'grounding': '''# Material de referencia: Sesión 2, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: confirmar que el problema es real y salir con una especificación de una página. Cuatro prácticas: 8, 10, 15 y 33 minutos. Todo con datos ficticios.

## Las señales y el arreglo casero (diapositivas 7 a 9)
Cuatro señales: se repite, duele, ya hay un arreglo casero, alguien pagaría con dinero, tiempo o atención. “Qué buena idea” no es ninguna. Si el estudiante dice que no hay arreglo casero, casi siempre hay un cuaderno, una alarma o un chat. La misma cuenta se hace con la idea inicial, y la decisión (sigo, ajusto o cambio) cabe en una línea.

## La entrevista (diapositivas 10 a 13)
Cinco preguntas sobre lo que ya pasó: la última vez, el recorrido, lo difícil, lo que usa hoy, la consecuencia. No se muestra ni se explica la app. Débil: “dijo que la usaría”. Fuerte: “No me molesta prestar. Me molesta tener que ir a preguntar puerta por puerta” (ejemplo ficticio). Supuesto: lo que creemos. Hallazgo: lo que dijo la persona. El supuesto más riesgoso es el que, si es falso, obliga a cambiar de idea.
Con el asistente (diapositiva 22), lo que se busca es la pregunta que el estudiante no supo responder.
''' + G_COMUN + '''
## El ejercicio del documento (diapositiva 34)
El estudiante marca las líneas que no deberían estar y explica el resto que aparece en dos lugares. El coach nunca da la respuesta: pide comparar dos secciones y preguntar qué daño hace.

## La revisión (diapositivas 36 y 37)
El asistente lee y pregunta; el estudiante decide y actualiza la página. Se resuelven los tres primeros huecos. Una sugerencia que agrega una función no es un hueco: va a “no por ahora”.

## Fuera del alcance del coach
No reescribe respuestas, no propone funciones, no opina si la idea va a triunfar, no da cifras. Los tipos de campo y las relaciones son de la sesión 3.
''',
 'tests': {
  't1': {'good': ['1. Pierdo de vista a quién le presté el taladro · una lista pegada en la pared · se repite, duele y ya hay arreglo: 3 de 4\n2. Olvido comprar café · nota en el celular · se repite: 1\n3. Llego tarde al gimnasio · alarma · se repite, duele: 2\nMi idea inicial: 2 señales\nDecisión: cambio a la app de préstamos de herramientas.'],
         'weak': [('Me molesta el tráfico y el ruido', 'Faltan filas'), ('1. Tráfico, salgo antes de la casa todos los días. 2. Ruido de la calle, uso tapones para dormir. 3. Café, compro uno en la esquina cada mañana. Listo.', 'cuatro señales'), ('1. Tráfico, salgo antes: se repite. 2. Ruido, uso tapones: duele. 3. Café, compro uno: se repite. Mi idea inicial: la app de pedidos, que tiene tres señales.', 'Falta la decisión')]},
  't2': {'good': 'La última vez: hace dos semanas prestó una sierra (hallazgo)\nEl recorrido: tocó cuatro puertas (hallazgo)\nLo difícil: acordarse de a quién se la dio (hallazgo)\nLo que usa hoy: una lista en la pared (hallazgo)\nLa consecuencia: compró otra (hallazgo)\nFrase: “Me molesta tener que ir a preguntar puerta por puerta”\nSupuesto más riesgoso: los vecinos van a anotar cada préstamo.',
         'weak': [('Le pasa seguido y usa una lista', 'Faltan respuestas'), ('Le conté la app y dijo que la usaría todos los días. La última vez fue la semana pasada. Tocó cuatro puertas y compró otra. Usa una lista en la pared y no le alcanza, pero no pasa nada grave si sigue igual.', 'opinión'), ('La última vez fue hace dos semanas. Tocó cuatro puertas. Lo difícil fue acordarse. Usa una lista en la pared. Si sigue igual, compra otra. Hallazgo: creo que todos los vecinos pierden herramientas cada mes.', 'suena a supuesto')]},
  't3': {'good': 'Resumen: un vecino presta herramientas y no recuerda a quién. Hoy usa una lista en la pared. Pierde tiempo o compra otra.\nLa pregunta que no supe responder: ¿quién anota, el que presta o el que pide?', 'weak': [('Me hizo cuatro preguntas', 'Falta el resumen'), ('Un vecino presta herramientas y no recuerda a quién se las dio. Según estudios, el 68% de las personas pierde algo cada mes. ¿Quién anota?', 'cifra')]},
  't4': {'good': [OK_REVISADO, OK_PERSONA + '\nProblema reescrito: Cuando alguien presta una sierra, a ese vecino le pasa que se olvida de quién la tiene, y por eso compra otra.'],
         'weak': [('Vecinos que prestan cosas y las pierden', 'Faltan respuestas'), (OK_REVISADO.replace('un vecino que presta sus herramientas en un edificio de veinte departamentos.', 'los estudiantes'), 'es un grupo'), (OK_REVISADO.replace('le pasa que no recuerda a quién se la dio', 'le pasa que no hay una app para anotarlo').split('\nProblema después')[0], 'nombra una función'), (OK_REVISADO.replace('4. Escenario principal: le piden', '4. Escenario 1: agrega y busca. Escenario 2: le piden'), 'más de un escenario'), (OK_PERSONA, 'subrayó tu pareja'), ('¡Claro! Aquí tienes una versión: ' + OK_REVISADO, 'resto del chat')]},
  't5': {'good': '“Enviar un correo automático al encargado” y “Esta versión no envía avisos ni correos”. La plataforma va a elegir una de las dos sin avisar.', 'weak': [('El saludo del principio y la oferta del final, porque son del chat y no van.', 'dos secciones'), ('La línea del correo automático y la que dice que no hay correos.', 'Qué daño')]},
  't6': {'good': OK_ALCANCE, 'weak': [('Quiero publicar herramientas y chat', 'Faltan partes'), (OK_ALCANCE.replace('chat, porque ya usan otro; pagos, porque nadie cobra.', ''), 'está vacía'), (OK_ALCANCE.replace('chat, porque ya usan otro; pagos, porque nadie cobra.', 'chat y pagos'), 'lleva una razón'), (OK_ALCANCE.replace('ver las no devueltas.', 'ver las no devueltas, chat, pagos, avisos por correo.'), 'más de cinco')]},
  't7': {'good': OK_CRITERIOS, 'weak': [('Como vecino quiero ver mis herramientas para pedirlas', 'Todavía faltan'), (OK_CRITERIOS.replace('ver qué no me han devuelto, para pedirlo antes de necesitarlo.', 'filtrar la lista, para poder filtrar.'), 'repite la acción'), (OK_CRITERIOS.replace('El estado nuevo sigue ahí después de recargar.', 'Que sea fácil.'), 'es una opinión'), (OK_CRITERIOS.replace('(caso límite)', ''), 'caso límite')]},
  't8': {'good': '1. No dice quién puede borrar · ¿se elimina o se marca? · en esta versión nadie borra\n2. “Atrasada” no tiene plazo · ¿desde qué día? · desde el día siguiente a la fecha\n3. Lista vacía · ¿qué ve el primer día? · un mensaje y el botón para agregar', 'weak': [('Le faltaba decir quién borra', 'Faltan huecos')]},
 }},

{'id': 'vc-s02-home-es', 'session': 2, 'kind': 'home', 'minutes': 60, 'h1': 'Práctica en casa: termina la especificación y revisa tu primera versión',
 'warn': 'Solo datos ficticios. No escribas aquí ni pegues en un asistente nombres, teléfonos, correos ni mensajes reales de las personas con las que conversaste. Describe la situación: “una persona que estudia y trabaja” alcanza.',
 'coach_where': 'cierra su especificación de una página y la usa para revisar la app de la sesión 1',
 'coach_never': 'Nunca reescribas la especificación, no propongas funciones nuevas y no sugieras arreglar la app: hoy un “no” solo se anota.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Conversa con otra persona (10 min)'},
  {'id': 't1', 'h3': 'Una segunda conversación', 'instr': 'Busca a alguien que viva el problema y usa las cinco preguntas. <b>No muestres tu app ni la expliques.</b> Pide permiso y anota al menos una frase textual, sin nombres. Al final escribe qué cambió respecto de tu primera conversación.',
   'qs': CINCO, 'aid': 'Conviene hacerla primero: puede cambiar tu especificación.',
   'label': 'Mis notas de la segunda conversación', 'rows': 9, 'ph': '1. La última vez: …\n2. El recorrido: …\n3. Lo difícil: …\n4. Lo que usa hoy: …\n5. La consecuencia: …\nFrase textual: “…”\nQué cambió respecto de la primera conversación: …'},
  {'stage': 'Comprueba tu supuesto más riesgoso (10 min)'},
  {'id': 't2', 'h3': 'El supuesto, puesto a prueba', 'instr': 'Elige el supuesto que, si es falso, te obliga a cambiar de idea. Escribe cómo lo comprobaste, <b>qué encontraste</b> y qué cambia en tu especificación. Si no se te ocurre cómo, usa el prompt.',
   'prompts': [('Prompt para copiar: llévame la contraria', P_CONTRARIA)],
   'aid': 'El asistente te da ideas para comprobar. La comprobación la haces tú, con algo que pasó.',
   'label': 'Mi supuesto y lo que encontré', 'rows': 7, 'ph': 'Supuesto: …\nCómo lo comprobé: …\nQué encontré: …\nQué cambia en mi especificación: …'},
  {'stage': 'Completa la página (25 min)'},
  {'id': 't3', 'h3': 'Especificación final: para quién, qué problema y qué escenario', 'instr': 'Trae lo que escribiste en clase y ajústalo. Si algo de la conversación contradice tu especificación, <b>cámbiala</b>. Deja una sola versión del problema.',
   'bring': ('vc-s02-class-es#t4', 'Traer mis preguntas 1 a 4 de la práctica en clase'),
   'label': 'Preguntas 1 a 4, versión final', 'rows': 12, 'ph': '1. Para quién. Quién es: …\nQué quiere lograr: …\nQué le frustra: …\nQué usa hoy: …\nFrase textual: “…”\n2. Qué problema: Cuando …, a … le pasa que …, y por eso …\n3. Qué debe cambiar: …\n4. Escenario principal, en cinco pasos: … → … → … → … → …'},
  {'id': 't4', 'h3': 'Especificación final: alcance y criterios', 'instr': 'Ajusta las cuatro cajas, con una razón en cada “no por ahora”, y deja <b>cinco criterios de sí o no, con dos casos límite</b>. Después lee la página completa con el lápiz rojo y marca las ocho casillas.',
   'bring': ('vc-s02-class-es#t6,t7', 'Traer mis preguntas 5 a 8 de la práctica en clase'),
   'checks': LAPIZ,
   'label': 'Preguntas 5 a 8, versión final', 'rows': 16, 'ph': '5. El mínimo\nMust, imprescindible: …\nShould, importante: …\nCould, deseable: …\nWon’t, no por ahora: …, porque …\n6. Qué ve y qué hace: …\n7. Qué se guarda: …\n8. Criterios de sí o no\n1. …\n2. …\n3. …\n4. … (caso límite)\n5. … (caso límite)',
   'assemble': (['t3', 't4'], 'Copiar mi especificación completa')},
  {'stage': 'Revisa tu primera versión (15 min)'},
  {'id': 't5', 'h3': 'Los cinco criterios contra tu app', 'instr': 'Abre la app de la sesión 1 y recorre los cinco criterios. Escribe sí o no en cada uno, <b>y qué viste</b>. No agregues nada nuevo: un “no” es información para la próxima sesión.',
   'prompts': [('Solo si cambiaste de idea: modelo del prompt para construir una primera versión corta', P_CONSTRUIR)],
   'aid': 'Si cambiaste de idea en clase, construye antes una primera versión corta, con el modelo de contexto, estructura y límites.',
   'label': 'Criterio, sí o no, y qué vi', 'rows': 8, 'ph': 'Criterio · sí o no · qué vi\n1. … · … · …\n2. … · … · …\n3. … · … · …\n4. … · … · …\n5. … · … · …'},
  {'stage': 'Para reflexionar'},
  {'id': 't6', 'h3': 'Lo que decidió la plataforma', 'instr': '¿Qué decidió la plataforma en tu primera versión que <b>ahora decidirías de otra manera</b>? Escribe dos o tres oraciones y guárdalas junto a la especificación.',
   'label': 'Mi reflexión, en dos o tres oraciones', 'rows': 5, 'ph': 'La plataforma decidió …\nAhora yo decidiría …, porque …'},
 ],
 'offline': {
  'first_line': {'t1': 'cuándo fue la última vez que le pasó a esa persona.', 't2': 'el supuesto que, si es falso, te obliga a cambiar de idea.', 't3': 'quién es la persona, con su situación y sin su nombre.', 't4': 'lo que tu escenario no puede dejar de tener.', 't5': 'el primer criterio, sí o no, y qué viste en la pantalla.', 't6': 'algo que tu primera versión tiene y tú no pediste.'},
  'ok': {'t1': 'Hay hechos, una frase textual y una comparación con la primera conversación. ¿Algo de esto contradice tu especificación?', 't2': 'Lo comprobaste con algo que pasó y dices qué cambia. Llévalo ahora a tu página.', 't3': 'Está la persona, el problema como situación y un solo escenario. Que otra persona lo lea sin explicación.',
         't4': 'El alcance tiene razones y los criterios se pueden comprobar. Copia la página completa y guárdala en la carpeta de tu producto.', 't5': 'Cada fila dice qué viste, también los “no”. No los arregles todavía: guárdalos para la próxima sesión.', 't6': 'Buena comparación. Eso que ahora decides tú es lo que te da la especificación.'},
  'rules': {
   't1': [{'min_len': 200, 'msg': 'Faltan respuestas. Son cinco, más una frase textual y qué cambió respecto de la primera conversación.', 'review': 'C2', 'path': 'Completa las notas de la segunda conversación.'},
          OPINA, FRASE,
          {'any': [r'cambi[oóa]', r'\b(distint[oa]s?|igual|coincid[\wáéíóúñ]*|en cambio|contradi[\wáéíóúñ]*|confirm[\wáéíóúñ]*)' + Z, r'la (primera|otra) (persona|conversaci[oó]n)'], 'msg': '¿Qué cambió respecto de tu primera conversación? Si nada cambió, dilo así.', 'review': 'C3', 'path': 'Compara la segunda conversación con la primera.'}],
   't2': [{'min_len': 160, 'msg': 'Faltan partes. Son cuatro: el supuesto, cómo lo comprobaste, qué encontraste y qué cambia.', 'review': 'C3', 'path': 'Completa las cuatro partes del supuesto.'},
          {'none': [r'(chatgpt|gemini|claude|copilot|el asistente|la ia)[^\n]{0,40}(dijo|dice|respondi[oó]|confirm[oó]|asegur[oó]|encontr[oó])' + Z, r'\b(le )?pregunt[eé] a(l)? (chatgpt|gemini|claude|copilot|asistente|la ia)' + Z] + CIFRA['none'], 'msg': 'Una respuesta o una cifra del asistente no comprueba tu supuesto. ¿A quién le preguntaste o qué miraste tú?', 'review': 'C5', 'path': 'Comprueba el supuesto con algo que hayas visto o escuchado.'},
          OPINA,
          {'any': [r'\b(pregunt[\wáéíóúñ]*|habl[eé]|convers[\wáéíóúñ]*|mir[eé]|revis[eé]|observ[eé]|cont[eé]|prob[eé]|escuch[eé]|busqu[eé]|ped[ií]|vi|abr[ií]|le(s)? mostr[eé])' + Z], 'msg': '¿Cómo lo comprobaste? Escribe qué hiciste: a quién le preguntaste, qué miraste o qué contaste.', 'review': 'C3', 'path': 'Escribe cómo comprobaste el supuesto.'},
          {'any': [r'\b(cambi[\wáéíóúñ]*|quit[\wáéíóúñ]*|agreg[\wáéíóúñ]*|ajust[\wáéíóúñ]*|se mantiene|queda[\wáéíóúñ]*|pasa a|pas[oó] a|nada)' + Z], 'msg': '¿Qué cambia en tu especificación con lo que encontraste?', 'review': 'C17', 'path': 'Escribe qué cambia en tu especificación.'}],
   't3': [{'min_len': 260, 'msg': 'Faltan respuestas. Son cuatro: la persona, el problema, qué debe cambiar y el escenario.', 'review': 'C7', 'path': 'Completa las preguntas 1 a 4.'}, RESTOS, CORCHETES, CIFRA] + R_PERSONA,
   't4': [{'min_len': 380, 'msg': 'La página todavía está incompleta. Faltan partes entre las preguntas 5 y 8: cajas, pantallas, datos o criterios.', 'review': 'C16', 'path': 'Completa las preguntas 5 a 8.'}, RESTOS, CORCHETES] + R_CAJAS + R_VER + [CRIT_VAGO, LIMITE, TICKS],
   't5': [{'min_len': 160, 'msg': 'Faltan filas. Son cinco criterios, y en cada uno va sí o no y qué viste.', 'review': 'C12', 'path': 'Completa las cinco filas de la revisión.'},
          {'any': lines(5), 'msg': 'Una línea por criterio, cinco líneas. ¿Cuál falta?', 'review': 'C12', 'path': 'Escribe una línea por cada criterio.'},
          {'none': [r'\b(ya )?(lo |la )?(arregl[eé]|correg[ií]|solucion[eé]|repar[eé])' + Z], 'msg': 'Hoy un “no” se anota y no se arregla. ¿Qué viste antes de cambiarlo?', 'review': 'C17', 'path': 'Anota los “no” tal como los viste.'},
          {'any': [r'(^|[\s·:|,.;(-])no(?=[\s·:|,.;)-]|$)'], 'msg': 'Todo dio sí. ¿Probaste los dos casos límite y recargaste la página? Escribe qué viste.', 'review': 'C13', 'path': 'Prueba otra vez los casos límite y anota qué viste.'}],
   't6': [{'min_len': 110, 'msg': 'Falta la mitad: ¿qué decidió la plataforma y qué decidirías tú ahora?', 'review': 'C17', 'path': 'Escribe las dos o tres oraciones de la reflexión.'},
          {'any': [r'\b(ahora|hoy|decidir[ií]a|pondr[ií]a|har[ií]a|pedir[ií]a|escribir[ií]a|elegir[ií]a|preferir[ií]a|prefiero|dejar[ií]a|quitar[ií]a|cambiar[ií]a)' + Z], 'msg': '¿Y ahora qué decidirías de otra manera, y por qué?', 'review': 'C17', 'path': 'Escribe qué decidirías distinto ahora.'}]},
  'all_pass': 'Tu especificación está cerrada y tu primera versión, revisada. Guarda todo en la carpeta de tu producto y tráelo a la próxima sesión.', 'all_pass_review': 'C17'},
 'grounding': '''# Material de referencia: Sesión 2, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: cerrar la especificación de una página y usarla para revisar la app de la sesión 1 (diapositiva 41). 60 minutos. Todo con datos ficticios y sin nombres.

## La segunda conversación (diapositivas 10 y 11)
Con alguien que viva el problema, con las cinco preguntas y sin mostrar la app: la última vez, el recorrido, lo difícil, lo que usa hoy, la consecuencia. Débil: “le gustó”, “la usaría”. Fuerte: hechos y una frase textual. Al final, qué cambió respecto de la primera conversación.

## El supuesto más riesgoso (diapositivas 12, 15 y 16)
Es el que, si es falso, obliga a cambiar de idea. Se comprueba con algo que pasó: preguntar, mirar, contar. No lo comprueba una opinión, ni una cifra o una respuesta del asistente. El prompt “llévame la contraria” solo da ideas para comprobar. Después se dice qué cambia en la especificación.
''' + G_COMUN + '''
## La revisión de la primera versión (diapositiva 41)
Cinco filas: criterio, sí o no, y qué se vio. Débil: “sí, funciona”. Fuerte: “No. Guardé sin fecha y apareció igual en la lista”. Un “no” es información: se anota y no se arregla hoy, ni en la app ni en el texto. Quien cambió de idea construye antes una primera versión corta.

## Qué es una buena entrega
Al menos un “no” honesto en la revisión, un cambio concreto en la especificación que venga de la conversación o del supuesto, y una página que otra persona entienda sin explicación.

## Fuera del alcance del coach
No reescribe la especificación, no propone funciones, no sugiere cómo arreglar la app, no da cifras ni opina si la idea va a triunfar.
''',
 'tests': {
  't1': {'good': 'La última vez: el sábado pasado prestó una escalera.\nEl recorrido: preguntó en el chat del edificio y nadie respondió.\nLo difícil: acordarse de la fecha.\nLo que usa hoy: el chat, y se pierde entre otros mensajes.\nLa consecuencia: la pidió prestada a otro.\nFrase textual: “Ya ni pregunto, compro otra”.\nQué cambió: la primera persona usaba una lista y esta ya se rindió.',
         'weak': [('Hablé con otro vecino y le pasa lo mismo', 'Faltan respuestas'), ('Hablé con una vecina del segundo piso. Le expliqué la app completa y dijo que la usaría. La última vez que prestó algo fue en noviembre, y le devolvieron la escalera un mes después. Hoy pregunta en el chat del edificio.', 'opinión')]},
  't2': {'good': 'Supuesto: los vecinos van a anotar cada préstamo.\nCómo lo comprobé: les pregunté a tres vecinos qué hicieron la última vez que prestaron algo.\nQué encontré: dos no anotaron nada.\nQué cambia: anotar tiene que tomar segundos; quité dos campos del formulario.',
         'weak': [('Supuesto: los vecinos anotan', 'Faltan partes'), ('Supuesto: los vecinos van a anotar cada préstamo que hagan. Cómo lo comprobé: le pregunté a ChatGPT. Qué encontré: respondió que la mayoría sí anota. Qué cambia: nada, sigo igual con la idea.', 'no comprueba')]},
  't3': {'good': OK_PERSONA, 'weak': [(OK_PERSONA.replace('y por eso pregunta puerta por puerta o compra otra', 'siempre'), 'última pieza'), (OK_PERSONA.replace('sabe en un minuto quién tiene cada herramienta', 'ser más eficiente'), 'no dice qué cambia')]},
  't4': {'good': OK_ALCANCE + '\n' + OK_CRITERIOS, 'weak': [(OK_ALCANCE, 'caso límite'), ((OK_ALCANCE + '\n' + OK_CRITERIOS).replace('El estado nuevo sigue ahí después de recargar', 'La lista se ve bonita'), 'es una opinión')]},
  't5': {'good': '1. Lo atrasado aparece arriba · no · aparece por orden de creación\n2. Aparece sin recargar · sí · lo vi al guardar\n3. El estado se mantiene · no · volvió a Prestada al recargar\n4. Sin nombre no se guarda · no · guardó una fila en blanco\n5. Lista vacía con mensaje · sí · dice “Agrega la primera”',
         'weak': [('Revisé todo y funciona', 'Faltan filas'), ('1. Lo atrasado aparece arriba: sí, lo vi en la lista\n2. Aparece sin recargar: sí, al guardar\n3. El estado se mantiene: sí, después de recargar\n4. Campo vacío: sí, avisa cuál falta\n5. Lista vacía: sí, muestra un mensaje', 'Todo dio sí'), ('1. Lo atrasado aparece arriba: no, y ya lo arreglé con otro pedido\n2. Aparece sin recargar: sí, al guardar\n3. El estado se mantiene: sí, después de recargar\n4. Campo vacío: avisa\n5. Lista vacía: mensaje', 'se anota')]},
  't6': {'good': 'La plataforma decidió ordenar la lista por fecha de creación. Ahora yo pondría primero lo atrasado, porque es justo el momento en que algo sale mal.', 'weak': [('Decidió los colores', 'Falta la mitad')]},
 }},
]
