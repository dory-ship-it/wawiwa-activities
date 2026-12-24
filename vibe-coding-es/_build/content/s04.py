# -*- coding: utf-8 -*-
"""Session 4. Sources: the material document (session 4), the deck VC-S04 and the Rise lessons of the session."""
from rx import *

P_AJUSTA = '''Esta es una plantilla que quiero darle a mi plataforma de construcción: [pega la plantilla].

Mi app: [qué hace, para quién y con qué plataforma la construí].

Ajusta el prompt a mi app, sin agregar tareas. Si te falta información, pregúntame antes de escribirlo.'''
P_MAPA = '''Lista las pantallas que ya existen en mi app y las flechas entre ellas: desde dónde se llega y a dónde se puede ir. No cambies nada.

Esto es lo imprescindible de mi especificación: [pega tu primera caja]. Dime qué pantallas faltan para lograrlo y cuáles no hacen falta.

Marca las pantallas desde las que no se puede volver al inicio.'''
P_UX = '''Haz una auditoría de UX de la pantalla principal de mi app. No cambies nada todavía.

La usa [tu persona usuaria] para [su tarea principal, en una oración].

Busca problemas de jerarquía visual, acción principal, navegación, carga cognitiva, consistencia, retroalimentación, estados y microtextos.

Entrega una tabla con una fila por problema: cuál es y dónde está exactamente, por qué perjudica a la persona en una oración, gravedad (bloqueante, perjudicial o cosmético) y el cambio más pequeño que lo resolvería.

Ordena por gravedad. No toques nada que no te haya pedido revisar.

Detente y espera mi aprobación antes de hacer cualquier cambio.'''
P_CAMBIO = '''Corrige solo este hallazgo: [qué falla y dónde está].

Cuando [situación], la pantalla debe [lo que la persona ve]. Cuando [la situación contraria], debe [lo que ve en ese caso].

No cambies colores, tarjetas, menú ni otra pantalla. Usa los componentes que ya existen.

Cuando termines, dime en una línea qué cambiaste y cómo lo compruebo.'''
P_ENCUBIERTO = '''Actúa como [tu persona usuaria]. Abres esta app por primera vez y quieres [tu tarea principal]. Nadie te va a ayudar.

Te muestro las pantallas en orden: [adjunta tus capturas, con datos ficticios].

Cuéntame paso a paso qué harías: qué ves primero, dónde tocarías, dónde dudas y qué palabra no entiendes.

No propongas un diseño nuevo. Termina con una tabla: dónde te trabaste, gravedad y el cambio más pequeño.'''
P_ESTADOS = '''Haz una auditoría de estados de la pantalla principal y del formulario. No cambies nada todavía.

Arma una tabla con una fila por pantalla y una columna por estado: vacío, cargando, error, éxito, validación y confirmación.

En cada celda escribe “presente”, “falta” o “confuso”, y copia el texto exacto que ve la persona.

Para cada celda que diga “falta” o “confuso”, propón un mensaje: qué pasó, qué se conservó y qué hacer ahora.

Detente y espera mi aprobación.'''
P_CELULAR = '''Revisa la pantalla principal en ancho de celular (360 px) y en computadora. No cambies nada todavía.

Busca desplazamiento lateral, botones de menos de 24 px, texto con contraste menor a 4.5 a 1, avisos que dependen solo del color, botones con ícono sin nombre, campos sin etiqueta y elementos a los que no se llega con el teclado.

Entrega una tabla: qué falla, dónde, a quién afecta, gravedad y el cambio más pequeño.

Si algo no lo puedes comprobar por tu cuenta, dilo. No lo des por aprobado.

Detente y espera mi aprobación.'''
P_ESTILO = '''Propón un solo estilo para mi app: un color principal y uno secundario, un tipo de letra, los espacios y las cuatro variantes de botón (principal, secundario, peligro y discreto). No cambies nada todavía.

Usa colores con contraste de 4.5 a 1 o más entre el texto y el fondo.

Cuando lo apruebe, guárdalo como la guía de estilo del proyecto, aplícalo solo a la pantalla principal y espera. Úsalo en cada pantalla nueva.'''

MAP = {'C1': 'Sesión 4 · ¿Qué recuerdas de la pantalla? (diapositiva 5)', 'C2': 'Sesión 4 · Seis fallas que puedes buscar en cualquier pantalla (diapositivas 8 y 9)',
       'C3': 'Sesión 4 · Una tarea, de principio a fin, y el mapa de pantallas (diapositivas 13 y 14)', 'C4': 'Sesión 4 · Tres caminos y seis situaciones (diapositivas 15 y 16)',
       'C5': 'Sesión 4 · Las palabras pequeñas son la interfaz (diapositiva 24)', 'C6': 'Sesión 4 · Celular y cinco pruebas de un minuto (diapositivas 25 a 27)',
       'C7': 'Sesión 4 · Analizar, informar, modificar y la auditoría de UX (diapositivas 30 a 33)', 'C8': 'Sesión 4 · No se corrige todo: se eligen tres (diapositiva 34)',
       'C9': 'Sesión 4 · Un solo cambio, descrito como comportamiento (diapositiva 35)', 'C10': 'Sesión 4 · Otras auditorías (diapositivas 36 a 38)',
       'C11': 'Sesión 4 · Tarea: el registro (diapositivas 40 y 41)'}

FEO = [r'\b(fe[oa]s?|rar[oa]s?|bonit[oa]s?|lind[oa]s?|modern[oa]s?)' + Z, r'\bno me (gusta|convence)' + Z, r'\bse ve mal' + Z]
BONITO = [r'\b(bonit|lind|modern|atractiv)[oa]s?' + Z, r'\bm[aá]s profesional(es)?' + Z]
AFECTA = [r'\b(afect[a-záéíóúñü]*|perjudic[a-záéíóúñü]*|a qui[eé]n|quien(es)?|persona|usuari[oa]s?|le (cuesta|impide|molesta|pasa|sirve))' + Z]
GRAVEDAD = [r'\b(bloqueantes?|perjudicial(es)?|cosm[eé]tic[oa]s?)' + Z]
RAZON = [r'\b(porque|ya que|raz[oó]n|as[ií] que|para que|no impide|no estorba|pasa m[aá]s|puede esperar)' + Z]
VERBO = r'(cambia|muestra|pon|agrega|haz|quita|mueve|corrige|agranda|achica|pinta|ordena)'
R_PEDIDOS = [
    {'none': BONITO + VAGUE, 'msg': 'Hay un pedido que es una opinión. ¿Qué debería ver la persona en la pantalla cuando esté resuelto?', 'review': 'C9', 'path': 'Describe cada pedido como un comportamiento que se pueda ver.'},
    {'none': [r'pedido[^\n]*\b(adem[aá]s|tambi[eé]n|aparte)' + Z, r'\b' + VERBO + r'\b[^.\n]*\by ' + VERBO + r'\b'], 'msg': 'Un pedido parece tener dos cambios. Si la pantalla mejora, ¿cómo vas a saber cuál funcionó? Sepáralo.', 'review': 'C9', 'path': 'Deja un solo cambio por pedido y prueba después de cada uno.'},
    {'any': [r'\bno (cambies|toques|modifiques|muevas|agregues|alteres)' + Z, r'\bsin (cambiar|tocar|modificar)' + Z, r'\bdeja (igual|el resto|lo dem[aá]s)' + Z, r'\bcorrige solo' + Z], 'msg': 'Falta el límite. ¿Qué no debe tocar la plataforma con ese pedido?', 'review': 'C9', 'path': 'Agrega a cada pedido lo que no se debe cambiar.'},
    {'any': [r'\b(comprob[a-záéíóúñü]*|compru[eé]b[a-záéíóúñü]*|prob[eé]|verifiqu[a-záéíóúñü]*|revis[eé]|recorr[ií]|recarg[a-záéíóúñü]*|volv[ií] a (abrir|entrar|cargar))' + Z], 'msg': '¿Cómo comprobaste el cambio? Escribe qué hiciste en la app y qué viste.', 'review': 'C9', 'path': 'Anota cómo comprobaste cada cambio.'},
    {'any': [r'\b(funcion[a-záéíóúñü]*|empeor[a-záéíóúñü]*|deshi(ce|zo)|se deshizo|volv[ií] a la versi[oó]n|sin enviar[a-záéíóúñü]*|no (lo |se )?envi[a-záéíóúñü]*|sin cr[eé]ditos)' + Z], 'msg': 'Falta el resultado de cada pedido: ¿funcionó, empeoró o lo deshiciste?', 'review': 'C9', 'path': 'Escribe el resultado de cada pedido.'},
]

G_COMUN = '''
## Seis fallas con nombre (diapositivas 8 y 9)
Jerarquía: qué se ve primero y si es lo más importante. Acción principal: dónde está el botón que más se usa. Carga: qué se podría quitar sin que nadie lo extrañe. Consistencia: si lo mismo se ve y se llama igual en todas partes. Retroalimentación: si la app confirma lo que acaba de pasar. Estados: qué muestra cuando no hay datos o algo falla. Una falla con nombre se puede corregir; “es feo” o “algo no me convence”, no.
Falla débil: “el inicio se ve raro” (sin palabra, sin lugar, sin persona). Falla fuerte (ejemplo ficticio, pedidos de una pastelería en casa): “Jerarquía: el total de clientes ocupa la parte de arriba y los pedidos de mañana quedan abajo. Afecta a quien hornea, que abre la app con las manos ocupadas”.

## Elegir (diapositiva 34)
Bloqueante: no se puede terminar la tarea o se pierde información; va primero, siempre. Perjudicial: se puede terminar, pero confunde o cuesta; se elige la que pasa más seguido. Cosmético: se nota y no estorba; se anota para después. La trampa es elegir lo cosmético porque es fácil. Lo que no se corrige también se escribe, con la razón. Buena razón: “El ícono del menú es distinto en una pantalla. Es cosmético y no impide terminar la tarea”.

## Un solo cambio, descrito como comportamiento (diapositiva 35)
Cuatro partes: la falla, el comportamiento, el límite y la comprobación. Pedido fuerte: “Muestra primero los pedidos que se entregan mañana, ordenados por hora. No cambies colores ni otras pantallas. Dime cómo lo compruebo”. Pedido débil: “mejora el diseño”, o tres cambios juntos: si mejora, no se sabe cuál funcionó. Se comprueban los dos casos: el que falla y el contrario. Si empeora, se vuelve a la versión anterior antes de pedir otra cosa.
'''
G_FUERA = '''
## Fuera del alcance del coach
Pregunta y señala. No diseña la pantalla, no propone colores ni una distribución nueva, no elige los hallazgos por el estudiante y no escribe los pedidos ni los mensajes de la app. No compara plataformas. El registro de usuarios se ve en la sesión 5 y la bienvenida a personas nuevas (onboarding) en la sesión 10.
'''

PAGES = [
{'id': 'vc-s04-class-es', 'session': 4, 'kind': 'class', 'minutes': 62, 'h1': 'Práctica en clase: audita y corrige tu pantalla principal',
 'warn': 'Trabaja en pareja, sobre tu propia app y con datos ficticios también en las capturas. Las dos primeras prácticas producen hallazgos. Los cambios se hacen recién en la tercera.',
 'coach_where': 'prueba su pantalla principal con otra persona, dibuja el mapa de su app, la audita y la corrige con un cambio a la vez',
 'coach_never': 'Nunca diseñes la pantalla, nunca elijas los hallazgos por el estudiante y nunca escribas el pedido o el mensaje.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · Etapa A: probar (4 min)'},
  {'id': 't1', 'h3': 'Cinco segundos con tu pantalla', 'instr': 'Muestra tu pantalla principal cinco segundos y tápala. Haz las tres preguntas a tu pareja y anota sus respuestas <b>sin explicar ni defender</b>. Después cambien de lugar.',
   'qs': ['¿Qué viste primero?', '¿Para qué sirve la app?', '¿Dónde tocarías para empezar?'],
   'label': 'Las tres respuestas de mi pareja', 'rows': 5, 'ph': 'Vio primero: …\nCree que sirve para: …\nPara empezar tocaría: …'},
  {'stage': 'Práctica 1 · Etapa B: nombrar (4 min)'},
  {'id': 't2', 'h3': 'Dos fallas con nombre', 'instr': 'Repasa las seis palabras con los casos de la diapositiva 9. Después nombra <b>dos fallas de tu propia app</b>: la palabra, el lugar exacto y a quién le afecta. Guarda la lista: la vas a comparar con la auditoría.',
   'aid': 'Las seis palabras: jerarquía, acción principal, carga, consistencia, retroalimentación, estados. La palabra “feo” no está en la lista.',
   'quiz': {'options': ['Jerarquía', 'Acción principal', 'Carga', 'Consistencia', 'Retroalimentación', 'Estados'],
     'items': [('Lo que vence hoy aparece al final, en letra chica', 'Jerarquía', 'Lo más importante no es lo que se ve primero.'),
               ('Tres botones azules del mismo tamaño en una pantalla', 'Acción principal', 'No se sabe cuál es el botón que más se usa.'),
               ('Quince campos obligatorios para registrarse', 'Carga', 'Se arregla quitando campos, no cambiándolos de lugar.'),
               ('“Guardar” es verde en una pantalla y rojo en otra', 'Consistencia', 'Lo mismo se ve distinto en dos lugares.'),
               ('Guardas, y la pantalla se queda igual', 'Retroalimentación', 'La app no confirma lo que acaba de pasar.'),
               ('El primer día, la app muestra una pantalla en blanco', 'Estados', 'Falta decidir qué se ve cuando todavía no hay datos.')]},
   'label': 'Dos fallas de mi pantalla', 'rows': 6, 'ph': 'Falla 1\nPalabra: …\nDónde está: …\nA quién afecta: …\n\nFalla 2\nPalabra: …\nDónde está: …\nA quién afecta: …'},
  {'stage': 'Práctica 2 · Etapa A: dibujar (9 min)'},
  {'id': 't3', 'h3': 'Tu mapa y tu flujo principal', 'instr': 'Pide a tu plataforma la lista de pantallas, sin cambios. Dibuja el mapa en papel, con una caja por pantalla y sus flechas, y pásalo aquí en texto. Marca cada pantalla: <b>en el flujo principal, por decidir o no se puede volver</b>. Luego tu pareja recorre el flujo sin ayuda: anota dónde dudó.',
   'aid': 'Una pantalla que no aparece en el flujo ni entre lo imprescindible de tu especificación queda por decidir. No la construyas todavía.',
   'prompts': [('Prompt para copiar: mapa de pantallas', P_MAPA), ('Antes de empezar: ajusta un prompt a tu app (en un asistente de chat)', P_AJUSTA)],
   'label': 'Mapa, cinco pasos y la duda de mi pareja', 'rows': 13, 'ph': 'Pantalla | A dónde lleva | Marca\nInicio | … | en el flujo principal\n… | … | por decidir\n… | … | no se puede volver\n\nFlujo principal, cada paso con un verbo:\n1. Abre …\n2. Toca …\n3. Escribe …\n4. Guarda …\n5. Encuentra …\nMi pareja dudó en el paso: …'},
  {'stage': 'Práctica 2 · Etapa B: romperlo (7 min)'},
  {'id': 't4', 'h3': 'Tres situaciones en las que algo no sale bien', 'instr': 'Elige tres de las seis situaciones y <b>provócalas en tu app</b>. En cada una escribe qué pasó de verdad, qué se conservó y qué debería ver la persona. No corrijas nada todavía.',
   'qs': ['Todavía no hay datos.', 'Falta un campo obligatorio.', 'Se cae la conexión al guardar.', 'La persona vuelve atrás a la mitad.', 'El registro ya existe.', 'Se guardó bien: ¿a dónde llega?'],
   'aid': 'Para simular una caída de conexión basta con apagar el wifi un momento. Un buen mensaje dice qué pasó, qué se conservó y qué hacer ahora.',
   'label': 'Tres situaciones, probadas en mi app', 'rows': 12, 'ph': 'Situación 1: …\nQué pasó: …\nQué se conservó: …\nQué debería ver la persona: “…”\n\nSituación 2: …\n\nSituación 3: …'},
  {'stage': 'Práctica 3 · Etapa A: auditar (12 min)'},
  {'id': 't5', 'h3': 'El informe, sin editar', 'instr': 'Guarda la captura del antes, si aún no la tienes. Usa el prompt de auditoría de UX y <b>cambia solo los corchetes</b>: la persona y la tarea salen de tu especificación. Pega aquí esa línea y el informe completo, tal como llegó.',
   'aid': 'Si tu plataforma tiene un modo para conversar sin construir, actívalo. Sin créditos o sin cuenta: haz la auditoría con una captura en un asistente de chat.',
   'prompts': [('Prompt para copiar: auditoría de UX, completa', P_UX), ('Si terminas antes: la IA como usuario encubierto (en un asistente de chat que acepte imágenes)', P_ENCUBIERTO), ('Si terminas antes: auditoría de estados', P_ESTADOS), ('Si terminas antes: auditoría de celular y accesibilidad', P_CELULAR)],
   'checks': ['Guardé la captura del antes'],
   'label': 'Persona, tarea e informe sin editar', 'rows': 12, 'ph': 'La usa … para …\n\nInforme:\nFalla y dónde está | Por qué perjudica | Gravedad | Cambio más pequeño\n… | … | … | …'},
  {'id': 't6', 'h3': 'Lo que el informe no vio y los tres que eliges', 'instr': 'Compara el informe con tu lista de la práctica 1. Agrega los hallazgos de ustedes que faltaban. Después elige <b>tres</b>, con la gravedad de cada uno, a quién afecta y por qué ese.',
   'aid': 'Bloqueante va primero, siempre. Entre los perjudiciales, elige el que pasa más seguido.',
   'after': ('t5', 120, 'Primero pega el informe de la auditoría en la tarjeta anterior.'),
   'label': 'Hallazgos propios y los tres elegidos', 'rows': 10, 'ph': 'El informe no vio: …\n\nElijo:\n1. Hallazgo y a quién afecta: … Gravedad: … Por qué este: …\n2. …\n3. …'},
  {'stage': 'Práctica 3 · Etapa B: corregir (18 min)'},
  {'id': 't7', 'h3': 'Tres pedidos, uno por ronda', 'instr': 'Pide <b>un solo cambio por ronda</b> y recorre el flujo completo después de cada uno. Si algo empeora, vuelve a la versión anterior. Escribe el pedido exacto, qué comprobaste y el resultado: funcionó, empeoró o se deshizo.',
   'aid': 'Dos correcciones comprobadas valen más que tres sin probar. Sin créditos: escribe los tres pedidos y anota “sin enviar”.',
   'prompts': [('Prompt para copiar: un solo cambio, descrito como comportamiento', P_CAMBIO), ('Prompt para copiar: un solo estilo para toda la app', P_ESTILO)],
   'label': 'Mis tres pedidos', 'rows': 12, 'ph': 'Pedido 1: Corrige solo … Cuando …, la pantalla debe … No cambies …\nQué comprobé: …\nResultado: …\n\nPedido 2: …\n\nPedido 3: …'},
  {'stage': 'Práctica 3 · Etapa C: comprobar (8 min)'},
  {'id': 't8', 'h3': 'Celular, zoom, teclado y lo que queda', 'instr': 'Haz las tres pruebas y anota <b>sí o no, y qué viste</b>. Repite los cinco segundos con otra persona y guarda la captura del después. Termina con lo que decidiste no corregir y la razón.',
   'aid': 'Achicar la ventana sirve para una primera revisión. La prueba final es en un celular real.',
   'checks': ['Abrí la app en un celular', 'Repetí los cinco segundos con otra persona', 'Guardé la captura del después'],
   'label': 'Pruebas finales y lo que no corregí', 'rows': 8, 'ph': 'Celular: sí / no. Vi que …\nZoom a 200%: sí / no. Vi que …\nTeclado (Tab y Enter): sí / no. Vi que …\nNo corregí: … porque …'},
 ],
 'offline': {
  'first_line': {'t1': 'qué vio primero tu pareja.', 't2': 'una de las seis palabras y el lugar exacto de la falla.', 't3': 'una pantalla y a dónde lleva.', 't4': 'una situación que provocaste y qué pasó de verdad.', 't5': 'quién usa la app y para qué tarea.', 't6': 'un hallazgo de ustedes que el informe no vio.', 't7': 'el primer pedido, con las palabras que usaste.', 't8': 'qué viste cuando abriste la app en un celular.'},
  'ok': {'t1': 'Tres respuestas, tal como las dijo tu pareja. ¿Coinciden con lo que tú querías que se viera primero?', 't2': 'Cada falla tiene palabra, lugar y persona. Guárdalas para compararlas con el informe.', 't3': 'Está el mapa, el flujo en cinco pasos y la duda de tu pareja. Mira las pantallas que no están en el flujo: ¿para qué está cada una?', 't4': 'Tres situaciones probadas de verdad. Lee en voz alta cada mensaje: ¿la persona sabe qué hacer ahora?', 't5': 'El informe está completo y nadie tocó la app todavía. Ahora compáralo con tu propia lista.', 't6': 'Tres hallazgos con gravedad y razón. Pide el primero y deja los otros dos para después.', 't7': 'Cada pedido tiene un cambio, un límite, una comprobación y un resultado. Guárdalos con las palabras exactas.', 't8': 'Probaste en tres condiciones y dejaste escrita la razón de lo que no corregiste. Eso es priorizar.'},
  'rules': {
   't1': [{'min_len': 50, 'msg': 'Faltan respuestas. Son tres: qué vio primero, para qué sirve la app y dónde tocaría.', 'review': 'C1', 'path': 'Anota las tres respuestas de tu pareja.'},
          {'none': [r'\b(le expliqu[eé]|tuve que explicar[a-záéíóúñü]*|le dije (que|d[oó]nde)|le aclar[eé])' + Z], 'msg': 'Si le explicas, dejas de probar la pantalla. ¿Qué responde otra persona si no le dices nada?', 'review': 'C1', 'path': 'Repite los cinco segundos sin explicar nada.'},
          {'any': [r'\bprimero' + Z, r'\b(vio|recuerda|recordó|record[oó])' + Z], 'msg': '¿Qué fue lo primero que vio tu pareja? Escríbelo con sus palabras.', 'review': 'C1', 'path': 'Anota qué vio primero tu pareja.'},
          {'any': [r'\b(toc[a-záéíóúñü]+|apret[a-záéíóúñü]+|presion[a-záéíóúñü]+|bot[oó]n|clic|empez[a-záéíóúñü]+|no sab[ií]a|no supo)' + Z], 'msg': 'Falta la tercera respuesta: ¿dónde tocaría para empezar?', 'review': 'C1', 'path': 'Anota dónde tocaría tu pareja para empezar.'}],
   't2': [{'min_len': 90, 'msg': 'Faltan datos. Cada falla lleva tres cosas: la palabra, el lugar exacto y a quién le afecta.', 'review': 'C2', 'path': 'Completa las dos fallas con palabra, lugar y persona.'},
          {'none': FEO, 'msg': 'Eso es una opinión. ¿Cuál de las seis palabras la nombra, y en qué parte exacta de la pantalla está?', 'review': 'C2', 'path': 'Cambia la opinión por una de las seis palabras y el lugar exacto.'},
          {'any': [r'\b(jerarqu[ií]a|acci[oó]n principal|carga|consistencia|retroalimentaci[oó]n|estados?)' + Z], 'msg': 'La descripción está, falta el nombre. ¿Cuál de las seis palabras es?', 'review': 'C2', 'path': 'Ponle a cada falla una de las seis palabras.'},
          {'any': AFECTA, 'msg': '¿A quién le afecta? Una falla sin persona no se puede priorizar.', 'review': 'C2', 'path': 'Escribe a quién le afecta cada falla.'}],
   't3': [{'min_len': 160, 'msg': 'El mapa está incompleto. Escribe una línea por pantalla, a dónde lleva y su marca, y después los cinco pasos.', 'review': 'C3', 'path': 'Completa el mapa: pantallas, flechas y marcas.'},
          {'any': [r'\b(en el flujo|flujo principal|por decidir)' + Z], 'msg': 'Las pantallas no tienen marca. ¿Cuáles están en el flujo principal y cuáles quedan por decidir?', 'review': 'C3', 'path': 'Marca cada pantalla del mapa.'},
          {'any': [r'(^|\n)\s*(paso\s*)?5\s*[.):\-]', r'(→|->)[^\n]*(→|->)[^\n]*(→|->)[^\n]*(→|->)', r'\bquinto' + Z], 'msg': 'El flujo principal va en cinco pasos, cada uno con un verbo. ¿Cuál falta?', 'review': 'C3', 'path': 'Escribe el flujo principal en cinco pasos con verbo.'},
          {'any': [r'\b(dud[a-záéíóúñü]+|se detuvo|se trab[a-záéíóúñü]+|se perdi[oó]|se confundi[oó])' + Z], 'msg': '¿En qué paso dudó tu pareja? Si no dudó, escríbelo también.', 'review': 'C3', 'path': 'Anota en qué paso dudó tu pareja.'}],
   't4': [{'min_len': 170, 'msg': 'Faltan situaciones. Son tres, y en cada una van qué pasó, qué se conservó y qué debería ver la persona.', 'review': 'C4', 'path': 'Completa las tres situaciones.'},
          {'none': [r'(ver|decir|mostrar|persona|mensaje)[^\n]{0,30}[“"\'](error( \d+)?|sin datos|entrada no v[aá]lida|algo sali[oó] mal|ocurri[oó] un error|error al guardar)\s*[.!]?\s*[”"\']'], 'msg': 'Ese mensaje no ayuda a la persona. ¿Qué pasó, qué se conservó y qué puede hacer ahora?', 'review': 'C5', 'path': 'Reescribe el mensaje: qué pasó, qué se conservó y qué hacer ahora.'},
          {'any': [r'\b(conserv[a-záéíóúñü]*|se guard[a-záéíóúñü]*|no se guard[a-záéíóúñü]*|guardad[oa]s?|borrador|se perdi[oó]|se borr[a-záéíóúñü]*|qued[oó] (igual|escrito)|sigue (ah[ií]|escrito))' + Z], 'msg': '¿Qué se conservó de lo que la persona había escrito? Escríbelo aunque la respuesta sea “nada”.', 'review': 'C4', 'path': 'Anota qué se conservó en cada situación.'},
          {'any': [r'\b(deber[ií]a|deber[ií]an|tendr[ií]a que|debe) (ver|decir|mostrar|leer|aparecer|llegar|avisar)' + Z, r'[“"][^”"]{12,}[”"]'], 'msg': 'Falta lo que debería ver la persona. ¿Qué texto leería en la pantalla?', 'review': 'C5', 'path': 'Escribe qué debería ver la persona en cada situación.'}],
   't5': [{'min_len': 260, 'msg': 'Parece un resumen. El informe se pega completo y sin editar: muestra si tu prompt tenía un alcance claro.', 'review': 'C7', 'path': 'Pega el informe completo, sin resumir.'},
          {'none': [r'\[(tu|su) [^\]]{3,60}\]'], 'msg': 'Quedó un corchete sin completar. ¿Quién usa la app y cuál es su tarea principal?', 'review': 'C7', 'path': 'Completa los corchetes del prompt y pide el informe otra vez.'},
          {'none': [r'(?<!\bno )(?<!\bno he )(?<!\bni )\b(corregí|cambié|actualicé|apliqué|modifiqué|(ya )?he (corregido|cambiado|actualizado|aplicado|modificado))' + Z], 'msg': 'Parece que la plataforma ya cambió algo. La primera pasada solo informa. ¿Puedes volver a la versión anterior y pedir el informe sin cambios?', 'review': 'C7', 'path': 'Vuelve a la versión anterior y pide el informe sin cambios.'},
          {'any': GRAVEDAD, 'msg': 'El informe no trae la gravedad, y sin ella todo parece urgente. ¿Copiaste el prompt completo?', 'review': 'C7', 'path': 'Pide el informe con la gravedad de cada hallazgo.'},
          {'any': [r'\bla usa' + Z, r'\b(persona usuaria|usuari[oa]|tarea)' + Z], 'msg': 'Falta la primera línea: quién usa la app y para qué tarea.', 'review': 'C7', 'path': 'Agrega la persona y la tarea que pusiste en el prompt.'}],
   't6': [{'min_len': 170, 'msg': 'Faltan partes: lo que el informe no vio y tres elegidos, cada uno con su gravedad y su razón.', 'review': 'C8', 'path': 'Completa los hallazgos propios y los tres elegidos.'},
          {'none': FEO, 'msg': 'Un hallazgo sigue siendo una opinión. ¿Qué falla, y en qué parte exacta de la pantalla?', 'review': 'C2', 'path': 'Describe el hallazgo con su palabra y su lugar.'},
          {'any': GRAVEDAD, 'msg': '¿Qué gravedad tiene cada uno: bloqueante, perjudicial o cosmético?', 'review': 'C8', 'path': 'Agrega la gravedad de cada hallazgo elegido.'},
          {'none': [r'^(?![\s\S]*(bloqueante|perjudicial))[\s\S]*cosm[eé]tic'], 'msg': 'Los que elegiste son cosméticos. ¿Hay alguno bloqueante o perjudicial en el informe? Si lo hay, ¿por qué no va primero?', 'review': 'C8', 'path': 'Revisa si hay un hallazgo más grave que los elegidos.'},
          {'any': AFECTA, 'msg': '¿A quién le afecta lo que elegiste?', 'review': 'C2', 'path': 'Escribe a quién afecta cada hallazgo.'},
          {'any': RAZON + [r'\bpor qu[eé] (este|ese|esta|lo)' + Z], 'msg': 'Falta la razón. ¿Por qué estos tres y no los otros?', 'review': 'C8', 'path': 'Escribe por qué elegiste esos tres.'}],
   't7': [{'min_len': 150, 'msg': 'Faltan datos. Cada fila lleva el pedido exacto, qué comprobaste y el resultado.', 'review': 'C9', 'path': 'Completa las filas de tus pedidos.'}] + R_PEDIDOS,
   't8': [{'min_len': 110, 'msg': 'Faltan pruebas. Son tres: celular, zoom a 200% y teclado. En cada una, sí o no y qué viste.', 'review': 'C6', 'path': 'Haz las tres pruebas y anota qué viste.'},
          {'any': [r'\bcelular' + Z, r'\btel[eé]fono' + Z], 'msg': 'Falta la prueba en un celular. ¿Qué viste al usar la app con el pulgar?', 'review': 'C6', 'path': 'Abre la app en un celular real.'},
          {'none': [r'^(?![\s\S]*(celular real|(mi|su|un|del|el) (celular|tel[eé]fono)))[\s\S]*(achiqu|achic|reduj|vista previa|ventana)'], 'msg': 'Eso es una primera revisión. ¿Qué pasa cuando la abres en un celular real?', 'review': 'C6', 'path': 'Abre la app en un celular real.'},
          {'any': [r'\bzoom' + Z, r'200\s*%'], 'msg': 'Falta el zoom a 200%. ¿Algo se corta o se superpone?', 'review': 'C6', 'path': 'Prueba la pantalla con zoom a 200%.'},
          {'any': [r'\b(teclado|tab|tabulador)' + Z], 'msg': 'Falta la prueba del teclado. Con Tab y Enter, ¿llegas a todo y se ve dónde estás?', 'review': 'C6', 'path': 'Recorre la pantalla solo con el teclado.'},
          {'any': [r'\b(no (lo |la |se )?(correg[a-záéíóúñü]*|corrig[a-záéíóúñü]*|arregl[a-záéíóúñü]*|cambi[a-záéíóúñü]*|atend[a-záéíóúñü]*)|sin corregir|pendientes?|queda para|dej[eé] para)' + Z], 'msg': '¿Qué decidiste no corregir? También se escribe.', 'review': 'C8', 'path': 'Escribe qué no corregiste.'},
          {'any': RAZON + GRAVEDAD, 'msg': 'Falta la razón. ¿Por qué eso puede esperar?', 'review': 'C8', 'path': 'Escribe la razón de lo que no corregiste.'}]},
  'all_pass': 'Tienes el mapa, el informe sin editar, tres pedidos comprobados y la razón de lo que no corregiste. Guárdalos en la carpeta de tu producto con las dos capturas.', 'all_pass_review': 'C11'},
 'grounding': '''# Material de referencia: Sesión 4, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: que el estudiante tenga su mapa de pantallas con el flujo principal, y su pantalla principal auditada y corregida, con antes y después. Tres prácticas en parejas, de 8, 16 y 38 minutos, sobre su propia app. Las dos primeras producen hallazgos, no cambios.

## Cinco segundos (diapositivas 4, 5 y 10)
Se muestra la pantalla cinco segundos, se tapa y se hacen tres preguntas: qué viste primero, para qué sirve la app, dónde tocarías para empezar. Se anota sin explicar ni defender: el estudiante no va a estar al lado de cada usuario.
''' + G_COMUN + '''
## Mapa y flujo principal (diapositivas 13, 14 y 17)
Una caja por pantalla y sus flechas, con tres marcas: en el flujo principal, por decidir, no se puede volver. El flujo tiene cinco pasos con verbo. En la app de solicitudes: abre la app, toca “Nueva solicitud”, escribe asunto y fecha, guarda y ve la confirmación, la encuentra en la lista. El mapa muestra pantallas que nadie usa y pantallas de las que no se puede volver. Si una pantalla no está en el flujo ni entre lo imprescindible, la pregunta es para qué está.

## Romper el flujo (diapositivas 15, 16 y 24)
Seis situaciones: no hay datos, falta un campo obligatorio, se cae la conexión al guardar, la persona vuelve atrás a la mitad, el registro ya existe, se guardó bien. En cada una, tres respuestas: qué ve la persona, qué se guardó y qué sigue. No poder responder es un hallazgo. Mensaje débil: “Error 500”, “Sin datos”, “Entrada no válida”. Mensaje fuerte: “No pudimos guardar. Tu texto quedó en borrador; inténtalo de nuevo”.

## Auditar (diapositivas 29 a 33)
Analizar, informar, modificar, siempre en ese orden. El prompt delimita, prohíbe cambiar, pide una tabla, pide la gravedad, pide lo mínimo y se detiene. El estudiante cambia solo los corchetes y pega el informe sin editar. Después agrega lo que la pareja encontró y el informe no vio: la plataforma no conoce a su persona usuaria.

## Comprobar (diapositivas 25, 27 y 39)
Celular: una columna, sin desplazarse de lado, se acierta al primer toque. Zoom a 200%: nada se corta ni se superpone. Teclado: con Tab y Enter se llega a todo y se ve dónde se está. Achicar la ventana es una primera revisión; la prueba final es en un celular real.

## Errores típicos
Corregir durante el diagnóstico. Tres cambios en un pedido. Dar por probado el celular sin abrir la app en uno.
''' + G_FUERA,
 'tests': {
  't1': {'good': 'Vio primero: el total de clientes.\nCree que sirve para: anotar pedidos de comida.\nPara empezar tocaría: el botón de arriba.',
         'weak': [('Le gustó mucho', 'Faltan respuestas'), ('Vio primero el título. Después le expliqué que la app sirve para pedidos y que tocara el botón.', 'dejas de probar')]},
  't2': {'good': ['Jerarquía: el total de clientes ocupa la parte de arriba y los pedidos de mañana quedan abajo. Afecta a quien hornea, que abre la app con las manos ocupadas.\nEstados: si no hay pedidos, la lista queda en blanco. Afecta a quien la abre el primer día.', '1. Retroalimentación, en el formulario: guardas y no pasa nada. El vecino que presta la herramienta no sabe si quedó y le cuesta tiempo.\n2. Carga: el formulario pide nueve datos para un préstamo.'],
         'weak': [('El inicio se ve feo y los botones están raros. Le molesta a cualquiera que abra la pantalla por la mañana.', 'opinión'), ('Lo que se entrega mañana queda abajo de todo, en letra chica, y arriba hay un total que nadie mira.', 'seis palabras'), ('Jerarquía: los pedidos de mañana quedan abajo de todo. Consistencia: el botón Guardar cambia de color en la segunda pantalla.', 'sin persona')]},
  't3': {'good': 'Inicio | lleva a Nuevo pedido y a Lista | en el flujo principal\nNuevo pedido | lleva a Lista | en el flujo principal\nLista | lleva a Inicio | en el flujo principal\nEstadísticas | sin flecha de vuelta | por decidir\n\n1. Abre la app\n2. Toca Nuevo pedido\n3. Escribe producto y fecha\n4. Guarda y ve la confirmación\n5. Lo encuentra en la lista\nMi pareja dudó en el paso 4.',
         'weak': [('Inicio, Nuevo pedido, Lista y Estadísticas', 'incompleto'), ('Inicio lleva a Nuevo pedido y a Lista, están en el flujo principal. Estadísticas queda por decidir porque no está en lo imprescindible. Desde todas las pantallas se vuelve al inicio con el menú.', 'cinco pasos')]},
  't4': {'good': 'Situación 1: no hay datos.\nQué pasó: pantalla en blanco.\nQué se conservó: nada que conservar.\nDebería ver: “Aún no hay pedidos. Agrega el primero.”\n\nSituación 2: falta la fecha.\nQué pasó: guardó igual.\nDebería ver: “Falta la fecha de entrega.”\n\nSituación 3: se cayó la conexión.\nQué pasó: el texto se perdió.\nDebería ver: “No pudimos guardar. Tu texto quedó en borrador; inténtalo de nuevo.”',
         'weak': [('Apagué el wifi y no guardó', 'Faltan situaciones'), ('Situación 1: se cayó la conexión al guardar.\nQué pasó: el texto se perdió.\nQué se conservó: nada.\nDebería ver: “Error al guardar”.\nSituación 2: falta la fecha, guardó igual.\nSituación 3: no hay datos, pantalla en blanco.', 'no ayuda a la persona')]},
  't5': {'good': 'La usa quien hornea en casa para ver qué entrega mañana.\n\nInforme:\nLos pedidos de mañana están al final de la lista | No sabe por dónde empezar | Perjudicial | Mostrarlos primero\nAl guardar no aparece ninguna confirmación | Guarda dos veces | Perjudicial | Mostrar “Pedido guardado”\nEl ícono del menú cambia en una pantalla | Se nota, no estorba | Cosmético | Usar el mismo\nNo cambié nada. Espero tu aprobación.',
         'weak': [('El informe dice que hay que ordenar mejor la lista', 'resumen'), ('La usa quien hornea en casa para ver qué entrega mañana.\nInforme: los pedidos de mañana están al final de la lista, gravedad perjudicial. Ya he corregido el orden y actualicé los colores de las tarjetas para que se distingan. El menú tiene un ícono distinto en una pantalla, gravedad cosmético.', 'ya cambió algo')]},
  't6': {'good': 'El informe no vio: con las manos ocupadas no se acierta al botón.\n\nElijo:\n1. Al recargar se pierde el estado. Bloqueante. Afecta a quien hornea, porque cree que guardó.\n2. Los pedidos de mañana quedan abajo. Perjudicial. Pasa cada mañana.\n3. No hay confirmación al guardar. Perjudicial, porque guarda dos veces.',
         'weak': [('Elijo:\n1. El ícono del menú, cosmético.\n2. El color de la tarjeta, cosmético.\n3. La frase de bienvenida, cosmético. Los tres le molestan a la persona usuaria y son fáciles de arreglar, porque llevan poco tiempo.', 'son cosméticos'), ('El informe no vio el botón chico.\nElijo el orden de la lista, la confirmación al guardar y el título del inicio. Los tres le afectan a quien hornea y abre la app por la mañana, porque pasan todos los días.', 'gravedad')]},
  't7': {'good': ['1) Le pedí: si no hay préstamos, muestra “Aún no hay préstamos. Agrega el primero”. No toques el menú. Lo probé borrando los de ejemplo y lo vi. Funcionó.\n2) Le pedí: el botón Guardar debe decir “Guardar préstamo”. No cambies nada más. Lo revisé en dos pantallas. Empeoró, se ve raro en el celular, volví a la versión anterior.', 'Pedido 1: Muestra primero los pedidos que se entregan mañana, ordenados por hora. No cambies colores ni otras pantallas. Dime cómo lo compruebo.\nComprobé: abrí el inicio con y sin pedidos para mañana.\nResultado: funcionó.', 'Pedido 1: Corrige solo este hallazgo: al guardar no hay confirmación. Cuando se guarda, la pantalla debe decir “Pedido guardado”. No cambies el menú.\nQué comprobé: no se comprobó.\nResultado: sin enviar, no tenía créditos.'],
         'weak': [('Pedido 1: Muestra primero los pedidos de mañana y además agranda el botón. No cambies los colores. Comprobé abriendo el inicio dos veces. Resultado: funcionó bien en las dos.', 'dos cambios'), ('Pedido 1: Muestra primero los pedidos que se entregan mañana, ordenados por hora de entrega.\nComprobé: abrí el inicio con pedidos para mañana y los vi arriba.\nResultado: funcionó.', 'límite'), ('Pedido 1: Muestra primero los pedidos que se entregan mañana, ordenados por hora. No cambies colores ni otras pantallas de la app.\nResultado: funcionó, quedó en la primera versión.', 'comprobaste')]},
  't8': {'good': 'Celular: sí, lo abrí en mi celular. La lista entra sin moverse de lado.\nZoom a 200%: no, el título se corta.\nTeclado: sí, llego a todo.\nNo corregí el ícono del menú: es cosmético y no impide terminar la tarea.',
         'weak': [('Celular: sí, achiqué la ventana y se ve toda la lista.\nZoom a 200%: sí, nada se corta.\nTeclado: sí, llego a todo.\nNo corregí el ícono porque es cosmético.', 'primera revisión'), ('Celular: sí, en mi celular la lista entra completa.\nZoom a 200%: no, el título se corta en dos líneas.\nTeclado: sí, llego a todos los botones.', 'no corregir')]},
 }},

{'id': 'vc-s04-home-es', 'session': 4, 'kind': 'home', 'minutes': 60, 'h1': 'Práctica en casa: termina tu pantalla principal y deja el registro',
 'warn': 'Solo datos ficticios, también en las capturas. Antes de guardar una imagen revisa que no aparezcan nombres, correos, teléfonos ni enlaces privados.',
 'coach_where': 'cierra sus correcciones, prueba la pantalla con una persona que no conoce la app y escribe qué cambió y por qué',
 'coach_never': 'Nunca diseñes la pantalla, nunca elijas por el estudiante qué corregir y nunca escribas el registro.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Paso 1: cierra lo pendiente (15 min)'},
  {'id': 't1', 'h3': 'Las correcciones que faltaban', 'instr': 'Termina las tres correcciones que elegiste en clase. <b>Un pedido por cambio</b>, y recorre el flujo completo después de cada uno. Escribe el pedido con las palabras que usaste, qué comprobaste y el resultado.',
   'aid': 'Necesitas créditos en tu plataforma para una o dos rondas. Si se acabaron, escribe el pedido igual y anota “sin enviar”.',
   'bring': ('vc-s04-class-es#t7', 'Traer mis pedidos de la práctica en clase'),
   'prompts': [('Prompt para copiar: un solo cambio, descrito como comportamiento', P_CAMBIO)],
   'checks': ['Guardé la captura del después'],
   'label': 'Mis tres pedidos, cerrados', 'rows': 12, 'ph': 'Pedido 1: …\nQué comprobé: …\nResultado (funcionó, empeoró, se deshizo): …\n\nPedido 2: …\n\nPedido 3: …'},
  {'stage': 'Paso 2: una auditoría más (15 min)'},
  {'id': 't2', 'h3': 'Otra mirada sobre la misma app', 'instr': 'Elige una: <b>estados, celular y accesibilidad, o la IA como usuario encubierto</b>. Pega el informe sin editar. De ese informe corrige un solo hallazgo y escribe cuál.',
   'prompts': [('Prompt para copiar: auditoría de estados', P_ESTADOS), ('Prompt para copiar: auditoría de celular y accesibilidad', P_CELULAR), ('Prompt para copiar: la IA como usuario encubierto (en un asistente de chat que acepte imágenes)', P_ENCUBIERTO)],
   'label': 'Cuál elegí, el informe y lo que corregí', 'rows': 11, 'ph': 'Auditoría elegida: …\n\nInforme, sin editar:\n…\n\nEl hallazgo que corregí: …'},
  {'stage': 'Paso 3: prueba con otra persona (10 min)'},
  {'id': 't3', 'h3': 'Alguien que no conoce tu app', 'instr': 'Dale una tarea a alguien que no conoce tu app, por ejemplo “registra una solicitud para el viernes”, y <b>no expliques nada más</b>. Anota dónde se detuvo y qué dijo, sin su nombre.',
   'label': 'La tarea, dónde se detuvo y qué dijo', 'rows': 6, 'ph': 'Le pedí: “…”\nSe detuvo en: …\nDijo: “…”'},
  {'stage': 'Paso 4: escribe el registro (20 min)'},
  {'id': 't4', 'h3': 'Una corrección en cuatro oraciones', 'instr': 'Elige una corrección que <b>decidiste tú y no la plataforma</b>. Escribe cuatro oraciones: cuál era la falla, a quién le afectaba, qué cambiaste y por qué es mejor.',
   'aid': '“Por qué es mejor” dice qué puede hacer ahora la persona que antes no podía.',
   'label': 'Mis cuatro oraciones', 'rows': 7, 'ph': 'La falla era: …\nLe afectaba a: …\nCambié: …\nEs mejor porque ahora la persona …'},
  {'id': 't5', 'h3': 'Lo que falta mejorar', 'instr': 'Haz una lista de lo que no corregiste, <b>en orden de importancia y con la razón</b>. Después revisa que todo lo que entregas esté en la carpeta de tu producto.',
   'checks': ['El mapa de pantallas, con el flujo principal, un camino alternativo y uno de error', 'Las capturas del antes y del después', 'El informe de auditoría como lo entregó la plataforma, sin editar', 'Los tres pedidos, con las palabras que usé', 'Una auditoría más y un cambio que salió de ella', 'Dónde se detuvo la persona que probó mi app'],
   'label': 'Lo que falta, en orden y con la razón', 'rows': 6, 'ph': '1. … porque …\n2. … porque …\n3. … porque …'},
  {'stage': 'Para reflexionar'},
  {'id': 't6', 'h3': 'Lo que nadie había visto', 'instr': '¿Qué encontró la otra persona que ni tú ni el informe habían visto? Escribe dos o tres oraciones sobre qué dice eso de tu app.',
   'label': 'Mi reflexión', 'rows': 5, 'ph': 'Encontró que … Ni el informe ni yo lo habíamos visto. Eso dice que mi app …',
   'assemble': (['t1', 't2', 't3', 't4', 't5', 't6'], 'Copiar mi registro completo')},
 ],
 'offline': {
  'first_line': {'t1': 'el pedido que te faltaba, con las palabras que usaste.', 't2': 'qué auditoría elegiste.', 't3': 'la tarea que le diste a la otra persona.', 't4': 'cuál era la falla y dónde estaba.', 't5': 'lo más importante que falta mejorar.', 't6': 'algo que vio la otra persona y tú no.'},
  'ok': {'t1': 'Un cambio, un límite, una comprobación y un resultado por pedido. Guárdalos con las palabras exactas.', 't2': 'El informe está completo y corregiste un solo hallazgo. ¿Recorriste el flujo entero después del cambio?', 't3': 'Anotaste la tarea, el lugar donde se detuvo y sus palabras. Ese punto es el primer candidato para tu lista.', 't4': 'Se entiende qué fallaba, a quién le afectaba, qué cambió y qué puede hacer ahora esa persona.', 't5': 'Una lista en orden y con razones. Eso separa priorizar de olvidar.', 't6': 'Buena observación. Llévala a la lista de lo que falta mejorar.'},
  'rules': {
   't1': [{'min_len': 150, 'msg': 'Faltan datos. Cada fila lleva el pedido exacto, qué comprobaste y el resultado.', 'review': 'C9', 'path': 'Completa las filas de tus pedidos.'}] + R_PEDIDOS,
   't2': [{'min_len': 230, 'msg': 'El informe parece resumido. Pégalo tal como llegó: después sirve para ver si el prompt tenía un alcance claro.', 'review': 'C10', 'path': 'Pega el segundo informe completo, sin resumir.'},
          {'any': [r'\b(estados|celular|accesibilidad|encubiert[oa])' + Z], 'msg': '¿Cuál de las tres auditorías elegiste?', 'review': 'C10', 'path': 'Escribe qué auditoría elegiste.'},
          {'any': [r'\b(correg[ií][a-záéíóúñü]*|cambi[eé]|ped[ií]|arregl[eé]|sin enviar)' + Z], 'msg': 'Falta la última parte: ¿qué hallazgo de este informe corregiste?', 'review': 'C10', 'path': 'Corrige un hallazgo del segundo informe y anótalo.'}],
   't3': [{'min_len': 80, 'msg': 'Todavía es poco. Van tres cosas: la tarea que le diste, dónde se detuvo y qué dijo.', 'review': 'C11', 'path': 'Completa las notas de la prueba con otra persona.'},
          {'none': [r'\b(le (gust[oó]|encant[oó]|pareci[oó] (buena|genial|[uú]til|linda|bonita))|dijo que (la|lo) usar[ií]a|buena idea)' + Z], 'msg': 'Eso dice si le gustó, y hoy buscas otra cosa. ¿En qué paso se detuvo mientras hacía la tarea?', 'review': 'C11', 'path': 'Cambia la opinión por el paso donde se detuvo.'},
          {'none': [r'\b(le expliqu[eé]|tuve que explicar[a-záéíóúñü]*|le ayud[eé]|le dije d[oó]nde)' + Z], 'msg': 'Con ayuda, la prueba ya no dice cómo se usa la app. ¿Dónde se habría detenido si no le dices nada?', 'review': 'C11', 'path': 'Repite la prueba sin explicar nada.'},
          {'any': [r'\b(se detuvo|dud[a-záéíóúñü]+|se trab[a-záéíóúñü]+|se qued[oó]|se perdi[oó]|se confundi[oó]|no (encontr[a-záéíóúñü]*|supo|vio|entendi[a-záéíóúñü]*)|volvi[oó] atr[aá]s|busc[oó]|termin[oó])' + Z], 'msg': '¿Dónde se detuvo? Nombra la pantalla o el paso.', 'review': 'C11', 'path': 'Anota dónde se detuvo la persona.'}],
   't4': [{'min_len': 130, 'msg': 'Faltan partes. Son cuatro oraciones: la falla, a quién le afectaba, qué cambiaste y por qué es mejor.', 'review': 'C11', 'path': 'Completa las cuatro oraciones.'},
          {'none': [r'\bse ve (mucho )?(mejor|m[aá]s)' + Z, r'\bqued[oó] (mucho )?(mejor|m[aá]s)' + Z, r'\bm[aá]s (bonit|lind|modern|limpi|profesional|agradable)[a-záéíóúñü]*'], 'msg': '“Se ve mejor” no explica el cambio. ¿Qué puede hacer ahora la persona que antes no podía?', 'review': 'C11', 'path': 'Explica por qué es mejor con algo que la persona ahora puede hacer.'},
          {'any': AFECTA + [r'\bafectaba' + Z], 'msg': 'Falta a quién le afectaba esa falla.', 'review': 'C11', 'path': 'Escribe a quién le afectaba la falla.'},
          {'any': [r'\b(es mejor|mejor porque|porque (ahora|sabe|puede|ya)|ahora (sabe|puede|ve|encuentra|termina|la persona|quien)|ya no)' + Z], 'msg': 'Falta la cuarta oración: ¿por qué es mejor?', 'review': 'C11', 'path': 'Escribe por qué es mejor.'}],
   't5': [{'min_len': 60, 'msg': 'La lista es muy corta. ¿Qué dejaste sin corregir en clase y qué encontró la otra persona?', 'review': 'C8', 'path': 'Completa la lista de lo que falta mejorar.'},
          {'any': RAZON + GRAVEDAD, 'msg': 'Falta la razón. ¿Por qué lo primero va primero?', 'review': 'C8', 'path': 'Agrega la razón a cada punto de la lista.'}],
   't6': [{'min_len': 90, 'msg': 'Escribe dos o tres oraciones: qué encontró y qué dice eso de tu app.', 'review': 'C11', 'path': 'Completa la reflexión.'},
          {'none': [r'^\W*(nada|no encontr[oó] nada|ninguna)' + Z], 'msg': 'Vuelve a tus notas. ¿Hubo un momento en que leyó dos veces, buscó un botón o preguntó algo?', 'review': 'C11', 'path': 'Revisa tus notas y busca el momento en que dudó.'}]},
  'all_pass': 'Tu registro está completo. Guárdalo en la carpeta de tu producto con el mapa y las dos capturas, y tráelo a la próxima sesión.', 'all_pass_review': 'C11'},
 'grounding': '''# Material de referencia: Sesión 4, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: cerrar las tres correcciones, comprobar la pantalla con una persona que no conoce la app y dejar escrito qué cambió y por qué. 60 minutos. El entregable es una página en la carpeta del producto (diapositiva 41).
''' + G_COMUN + '''
## Una auditoría más (diapositivas 36 a 38)
Se elige una de tres. Estados: vacío, cargando, error, éxito, validación y confirmación, en la pantalla principal y el formulario. Celular y accesibilidad: desplazamiento lateral, botones de menos de 24 px, contraste menor a 4.5 a 1, avisos que dependen solo del color, íconos sin nombre, campos sin etiqueta, teclado. Usuario encubierto: la IA recorre la tarea con capturas y dice dónde duda; encuentra lo obvio antes de pedirle tiempo a una persona real, y no la reemplaza.
El informe se pega sin editar porque muestra si el prompt tenía un alcance claro. De ese informe se corrige un solo hallazgo. Respuesta débil: un resumen de dos líneas. Respuesta fuerte: la tabla completa y el hallazgo elegido.

## La prueba con otra persona (diapositiva 41)
Se le da la tarea, por ejemplo “registra una solicitud para el viernes”, y no se le explica nada más. Notas fuertes: el paso donde se detuvo y sus palabras, sin su nombre. Notas débiles: si le gustó, si la usaría, o una prueba en la que el estudiante ayudó.

## Las cuatro oraciones (diapositiva 40)
La falla, a quién le afectaba, qué cambió y por qué es mejor. “Por qué es mejor” dice qué puede hacer ahora la persona que antes no podía, y no “se ve mejor” ni “quedó más bonito”. La corrección la decidió el estudiante y no la plataforma.
Respuesta fuerte (ejemplo ficticio): “El título decía que todo estaba bien aunque hubiera tres solicitudes atrasadas. Le afectaba a quien abre la app por la mañana, porque no las veía. Ahora el título dice cuántas hay. Es mejor porque sabe en segundos por dónde empezar”.

## Lo que falta mejorar
Una lista en orden de importancia y con la razón. Tener una razón es la diferencia entre priorizar y olvidar. Lista débil: temas sueltos sin orden ni razón.

## La reflexión
Qué encontró la otra persona que ni el estudiante ni el informe habían visto, y qué dice eso de la app, en dos o tres oraciones.
''' + G_FUERA,
 'tests': {
  't1': {'good': 'Pedido 2: Cuando se guarda un pedido, muestra “Pedido guardado” arriba de la lista. No cambies otras pantallas. Dime cómo lo compruebo.\nComprobé: guardé uno y lo busqué en la lista.\nResultado: funcionó.', 'weak': [('Pedido 2: mejora la pantalla para que sea más moderna y fácil de usar por la mañana, sin cambiar el menú. Comprobé que se ve en el celular. Resultado: funcionó.', 'opinión')]},
  't2': {'good': 'Auditoría elegida: estados.\n\nInforme:\nInicio | vacío: falta, pantalla en blanco | cargando: presente | error: confuso, “Error 500” | éxito: falta\nFormulario | validación: confuso, “Entrada no válida” | confirmación: falta\nDetenido. Espero tu aprobación.\n\nCorregí: el mensaje de la lista vacía, “Aún no hay pedidos. Agrega el primero”.', 'weak': [('Elegí estados y me dijo que falta el mensaje de la lista vacía', 'resumido')]},
  't3': {'good': 'Le pedí: “registra un pedido para el viernes”.\nSe detuvo en la fecha: no encontró el calendario.\nDijo: “¿y esto ya se guardó?”.', 'weak': [('Le pedí que registrara un pedido para el viernes, le gustó mucho y dijo que la usaría en su casa todos los días.', 'si le gustó')]},
  't4': {'good': 'El título decía que todo estaba bien aunque hubiera tres solicitudes atrasadas. Le afectaba a quien abre la app por la mañana, porque no las veía. Ahora el título dice cuántas hay. Es mejor porque sabe en segundos por dónde empezar.', 'weak': [('El título decía que todo estaba bien aunque hubiera tres atrasadas. Le afectaba a quien abre la app por la mañana. Cambié el título y ahora se ve mucho mejor.', 'no explica'), ('Cambié el título', 'cuatro oraciones')]},
  't5': {'good': '1. El calendario del formulario, porque ahí se detuvo la persona que probó.\n2. El ícono del menú: es cosmético y no impide terminar la tarea.', 'weak': [('1. El calendario del formulario\n2. El ícono del menú\n3. El color de las tarjetas del inicio', 'razón')]},
  't6': {'good': 'Encontró que después de guardar no se sabe si el pedido quedó. Ni el informe ni yo lo habíamos visto, porque yo ya sé que se guarda. Mi app da por hecho cosas que solo sé yo.', 'weak': [('Nada, todo estaba bien', 'dos o tres oraciones')]},
 }},
]
