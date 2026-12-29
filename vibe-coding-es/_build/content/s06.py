# -*- coding: utf-8 -*-
"""Session 6. Sources: the material document (session 6), the deck VC-S06 and the Rise lessons of the session."""
from rx import *

P_CLIMA = '''Agrega a mi app una tarjeta pequeña con el clima de hoy en [mi ciudad]. Usa Open-Meteo, un servicio gratuito que no pide clave, y muestra la fuente.

Mientras espera la respuesta, muestra “Consultando el clima”. Si el servicio no responde, muestra un mensaje que diga qué pasó y qué hacer.

No cambies las demás pantallas.

Al final explícame en palabras sencillas qué pedido salió y qué respuesta volvió.'''
P_SHEETS = '''Conecta mi app con la planilla [nombre de la planilla de prueba], pestaña [nombre], usando la cuenta que ya autoricé.

Cada vez que se cree un registro nuevo en [tu lista], agrega una fila con estos campos: número, [campo 1], [campo 2] y estado.

Cuando cambie el estado, busca la fila por su número y actualízala. No agregues una fila repetida.

Si la planilla no responde, guarda igual el registro y muestra: “Se guardó, pero la planilla no se actualizó”.'''
P_GMAIL = '''Conecta mi app con Gmail usando la cuenta de prueba que ya autoricé. Solo necesito enviar correos. No pidas permiso para leer la bandeja.

Cuando una solicitud cambie de estado, envía un correo a [mi dirección de prueba] con el asunto “Tu solicitud [número] cambió a [estado]”.

En el cuerpo incluye asunto, estado y fecha límite. Máximo cuatro líneas, en español.

Si el envío falla, guarda igual el cambio de estado y muestra este mensaje: “El estado se guardó, pero el aviso no salió”.'''
P_DIAG = '''La conexión con [Google Sheets, Gmail o Slack] falló. Hice esto: [lo que hiciste]. Esperaba esto: [lo que debía pasar].

El mensaje exacto es: [pega el mensaje, sin claves ni correos reales].

No cambies nada todavía. Dime en palabras sencillas si parece un problema de permiso, de clave, de nombre o de formato, y por qué.

Dame una sola cosa para revisar primero y dime dónde está.

Cuando yo confirme, haz ese único cambio y dime cómo comprobarlo.'''

MAP = {'C1': 'Sesión 6 · No todo merece una conexión (diapositivas 9 y 10)', 'C2': 'Sesión 6 · El mapa de una integración (diapositiva 21)',
       'C3': 'Sesión 6 · En un sentido o en los dos (diapositiva 19)', 'C4': 'Sesión 6 · El permiso (diapositivas 14 y 18)',
       'C5': 'Sesión 6 · Quién manda (diapositiva 20)', 'C6': 'Sesión 6 · Mensajes que ayudan (diapositiva 27)',
       'C7': 'Sesión 6 · El mesero y el dato en vivo (diapositivas 26 a 29)', 'C8': 'Sesión 6 · El pedido completo (diapositiva 16)',
       'C9': 'Sesión 6 · Google Sheets y el número único (diapositiva 15)', 'C10': 'Sesión 6 · Diagnóstico de fallas (diapositivas 37 y 38)',
       'C11': 'Sesión 6 · Práctica: tu primera integración (diapositivas 39 y 40)', 'C12': 'Sesión 6 · Tarea (diapositiva 42)'}

UN_SENTIDO = {'none': [r'(?<!\bno (en |son |hay |va en |a )?)\b(los )?(dos|ambos) (sentidos|direcciones)', r'\bambas direcciones', r'\bida y vuelta', r'\b(sale y entra|entra y sale)' + Z],
              'msg': 'Aquí el dato va en dos sentidos. ¿Quién edita de verdad en el otro lado?', 'review': 'C3', 'path': 'Deja la conexión en un solo sentido para empezar.'}
R_PERMISO = [
    {'none': [r'(?<!\b(no|nunca|sin)\b[^.\n]{0,25})\b(cuenta|correo|gmail) personal'], 'msg': 'Esa es tu cuenta personal. ¿Con qué cuenta de prueba puedes hacer la misma conexión?', 'review': 'C4', 'path': 'Cambia la cuenta personal por una de prueba.'},
    {'none': [r'(?<!\b(no|nunca|sin)\b[^.\n]{0,40})\b(leer (la|mi) bandeja|leer (mis|los|sus) correos|acceso total|acceso completo|toda (la|mi) cuenta|todos los permisos|todo (el|mi) drive)' + Z], 'msg': 'Ese permiso es muy amplio. ¿Qué hace tu app con él, y cuál es el más pequeño que alcanza?', 'review': 'C4', 'path': 'Reduce el permiso al más pequeño que alcanza.'},
    {'any': [r'\b(envi[\wáéíóúñ]*|lee[\wáéíóúñ]*|lectura|edit[\wáéíóúñ]*|escrib[\wáéíóúñ]*|escritura|public[\wáéíóúñ]*|ver|agreg[\wáéíóúñ]*|sin permiso|no (hay|pide|necesita) (permiso|cuenta|clave))' + Z], 'msg': '¿Qué permiso le das? Di si la app lee, escribe, envía o publica, y sobre qué.', 'review': 'C4', 'path': 'Escribe el permiso exacto de la conexión.'},
    {'none': [r'\b(mandan|coincide|manda)' + Z + r'[^\n.]{0,20}\b(los dos|las dos|ambos|ambas|cualquiera)' + Z, r'\b(los dos|ambos) (lados )?mandan'], 'msg': 'Si mandan los dos, no hay regla. Cuando la app diga una cosa y el otro lado diga otra, ¿cuál queda?', 'review': 'C5', 'path': 'Elige un lado, o una persona, que mande si el dato no coincide.'},
    {'any': [r'\b(mand[\wáéíóúñ]*|gana[\wáéíóúñ]*|decid[\wáéíóúñ]*|la app|mi app|la planilla)' + Z], 'msg': '¿Quién manda si el dato no coincide? Nombra un lado o a una persona.', 'review': 'C5', 'path': 'Escribe quién manda si el dato no coincide.'},
    {'none': [r'\berror\s*\d{3}\b', r'\b(40[0134]|500)\b', r'\b(hubo|sale|aparece|ve|muestra|dice)( que)?( hubo)? un (mensaje de )?error' + Z + r'\s*[.”"]?\s*$', r'\balgo sali[oó] mal'], 'msg': 'La persona no puede hacer nada con ese mensaje. ¿Qué pasó y qué hace ella ahora? Escríbelo sin códigos.', 'review': 'C6', 'path': 'Reescribe el mensaje de falla: qué pasó y qué hacer ahora.'},
    {'any': [r'[“"«][^”"»]{12,}[”"»]', r'\b(se guard[\wáéíóúñ]*|no se (pudo|actualiz[\wáéíóúñ]*|envi[\wáéíóúñ]*)|no (sali[oó]|lleg[oó]|est[aá] disponible|responde)|int[eé]nta[\wáéíóúñ]*)' + Z], 'msg': '¿Qué ve la persona si la conexión falla? Escribe el mensaje exacto, entre comillas.', 'review': 'C6', 'path': 'Escribe el mensaje exacto que ve la persona si falla.'},
]
R_PEDIDO = [
    {'min_len': 120, 'msg': 'El pedido es muy corto. Di qué dato viaja, en qué momento y qué se muestra si falla.', 'review': 'C8', 'path': 'Completa el pedido: dato, momento y qué mostrar si falla.'},
    {'none': [r'\[[^\]]{2,60}\]'], 'msg': 'Quedó un espacio entre corchetes sin completar. ¿Qué va ahí en tu producto?', 'review': 'C8', 'path': 'Completa los corchetes que quedaron en el pedido.'},
    {'any': [r'\b(cuando|cada (vez|registro|pedido|solicitud|d[ií]a)|al (crear|cambiar|guardar|abrir)|mientras)' + Z], 'msg': '¿En qué momento viaja el dato? El pedido todavía no lo dice.', 'review': 'C8', 'path': 'Agrega al pedido el momento en que viaja el dato.'},
    {'any': [r'\b(si|cuando) [^.\n]{0,60}\b(falla|no (responde|contesta|sale|llega|se puede|est[aá]|funciona|hay))' + Z], 'msg': '¿Qué debe hacer tu app si la otra herramienta no responde? Esa línea falta en el pedido.', 'review': 'C8', 'path': 'Agrega al pedido qué mostrar si la conexión falla.'},
]
MENSAJE = [r'[“"«‘\'][^”"»’\']{4,}[”"»’\']', r'\bdec[ií]a( que)?:?\s+\w+', r'\b(unable to|not found|no encontrado|sin permiso|no autorizado|vuelve a conectar|solicitud no v[aá]lida)' + Z, r'\b(silencio|no (dijo|dec[ií]a|mostr[oó]|sali[oó]) (nada|ning[uú]n)|ning[uú]n mensaje|sin mensaje|dos veces)' + Z]
CAUSA = [r'\b(permisos?|claves?|sesi[oó]n|nombres?|formato|silencio)' + Z]
ARREGLO = [r'\b(arregl[\wáéíóúñ]*|volv[ií][\wáéíóúñ]*|cambi[eé]|reconect[\wáéíóúñ]*|correg[ií][\wáéíóúñ]*|corrig[\wáéíóúñ]*|devolv[ií][\wáéíóúñ]*|restaur[\wáéíóúñ]*|puse|ped[ií]|autoric[eé]|complet[eé]|escrib[ií]|di (otra vez|de nuevo|el permiso))' + Z]

G_COMUN = '''
## Una sola conexión, en un sentido (diapositivas 9, 10, 15 y 19)
Vale la pena conectar cuando el estudiante copia el mismo dato a mano cada semana o cuando alguien se entera tarde de algo importante. Todavía no, si la app cambia de campos cada día. Un sentido: la app escribe y la planilla muestra, o al revés. Dos sentidos solo cuando alguien de verdad edita en los dos lados: hace falta una regla y un cambio puede rebotar. Si aparecen dos sentidos, pregunta quién edita de verdad en el otro lado.

## El mapa: seis preguntas (diapositiva 21)
Qué dato viaja, hacia dónde, en qué momento, con qué cuenta y permiso, quién manda si no coincide, qué ve la persona si falla. Ejemplo de la presentación, app de solicitudes: número, asunto, prioridad y estado; de la app a la planilla “Solicitudes de prueba”; al crear una solicitud y al cambiar su estado; cuenta de prueba, editar esa planilla; manda la app; “La solicitud se guardó, pero la planilla no se actualizó”.

## El permiso más pequeño (diapositivas 14 y 18)
Enviar correos no requiere leer la bandeja. Mostrar una lista no requiere editarla. Publicar en un canal no requiere leer canales. Cuatro preguntas antes de aceptar: qué cuenta, leer o escribir, qué alcance, cómo se quita. Siempre una cuenta de prueba, nunca la personal. Débil: “acceso a mi cuenta de Google”. Fuerte: “cuenta de prueba, editar esa planilla”.

## Quién manda (diapositiva 20)
Tres reglas posibles: un lado manda siempre, gana el último cambio o decide una persona. Se elige campo por campo. “Los dos” no es una regla. Un motivo fuerte habla del uso (quién escribe ese dato y dónde); uno débil habla de la herramienta (“es más moderna”).

## El mensaje cuando falla (diapositiva 27)
Dice qué pasó y qué hacer ahora, sin códigos. Mejor si dice qué se guardó o qué sigue funcionando. Débil: “Error 404”, “hubo un error”. Fuerte: “No encontramos esa ciudad. Revisa cómo está escrita”.

## Fallas (diapositivas 36 a 38)
Permiso (“Sin permiso”, 403): la cuenta no tiene acceso. Clave o sesión (“No autorizado”, 401, “vuelve a conectar”). Nombre (“No encontrado”, 404; en Google Sheets, “Unable to parse range”, aunque el número sea 400): alguien cambió el nombre de la planilla, la pestaña, el título o el canal. Formato (“Solicitud no válida”, 400): un campo vacío, una fecha en otro orden, un número con texto. Silencio: no dice nada y el dato no llega. Si el texto del mensaje y el número no coinciden, manda el texto. Se cambia una sola cosa y se prueba otra vez.

## Claves (diapositiva 33)
Una clave vive solo en el área de secretos. En un prompt se escribe el nombre con el que se guardó, nunca su valor. Tampoco va en esta página, en una nota, en una captura ni en un chat.
'''

PAGES = [
{'id': 'vc-s06-class-es', 'session': 6, 'kind': 'class', 'minutes': 64, 'h1': 'Práctica en clase: tu primera integración',
 'warn': 'Usa una cuenta de prueba y solo datos ficticios. Los correos y mensajes de prueba van únicamente a tu dirección o a tu canal de prueba. En esta página nunca escribas una clave ni un correo real.',
 'coach_where': 'elige una sola conexión para su producto, escribe su mapa, la construye, la comprueba en los dos lados y la arregla después de romperla',
 'coach_never': 'Nunca escribas el mapa, el pedido ni el mensaje de falla, y nunca elijas la conexión por el estudiante. Nunca pidas una clave ni un correo.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · Etapa A: elegir (4 min)'},
  {'id': 't1', 'h3': 'Una sola conexión', 'instr': 'Trabaja sin abrir la plataforma. Vuelve a tus tres respuestas del inicio de la sesión y quédate con <b>la que más te sirve cada semana</b>. Después elige la herramienta.',
   'qs': ['Google Sheets', 'Gmail', 'Slack', 'Un servicio abierto', 'Otro camino: el correo de la propia plataforma, o exportar tus registros en CSV y abrirlos en una planilla'],
   'aid': 'Si no tienes una idea, usa la más simple: cada registro nuevo agrega una fila a una planilla de prueba.',
   'label': 'Mi producto y la herramienta que elijo', 'rows': 4, 'ph': 'Nombre de mi producto: …\nHerramienta (una sola): …'},
  {'stage': 'Práctica 1 · Etapas B y C: mapear (5 min) y revisar en pareja (3 min)'},
  {'id': 't2', 'h3': 'Tu mapa: el viaje del dato', 'instr': 'Responde las tres primeras preguntas del mapa. Nombra los campos y elige <b>una sola dirección</b>: sale de tu app o entra a tu app.',
   'aid': 'Tienes un mapa de ejemplo en la diapositiva 21.',
   'label': 'Qué dato viaja, hacia dónde y cuándo', 'rows': 5, 'ph': 'Qué dato viaja (los campos): …\nHacia dónde (sale de mi app o entra a mi app): …\nEn qué momento: …'},
  {'id': 't3', 'h3': 'Tu mapa: el permiso, la regla y la falla', 'instr': 'Marca el permiso <b>más pequeño</b> que alcanza y escribe el mensaje exacto que ve la persona si la conexión falla. Después tu pareja lee el mapa sin tu ayuda y te dice qué dato viaja y quién manda. Si no puede, falta algo en el mapa.',
   'label': 'Cuenta y permiso, quién manda y qué se ve si falla', 'rows': 7, 'ph': 'Con qué cuenta (de prueba) y qué permiso: …\nQuién manda si el dato no coincide: …\nQué ve la persona si falla: “…”',
   'assemble': (['t1', 't2', 't3'], 'Copiar mi mapa completo')},
  {'stage': 'Práctica 2 · Un dato en vivo (8 min)'},
  {'id': 't4', 'h3': 'Qué salió y qué volvió', 'instr': 'Copia el prompt, cambia la ciudad y envíalo a tu plataforma. Espera la tarjeta y comprueba que muestra la fuente. Después <b>lee a tu pareja</b> qué pedido salió y qué respuesta volvió, y escríbelo con tus palabras.',
   'prompts': [('Prompt para copiar: un servicio abierto, sin clave (el clima)', P_CLIMA)],
   'aid': 'No depende de las conexiones de tu plan. Si el clima no te sirve, pide otro dato abierto, como un tipo de cambio.',
   'label': 'El pedido y la respuesta, con mis palabras', 'rows': 4, 'ph': 'El pedido que salió: …\nLa respuesta que volvió: …'},
  {'stage': 'Práctica 3 · Etapa A: conectar (14 min)'},
  {'id': 't5', 'h3': 'Tu pedido a la plataforma', 'instr': 'Activa la conexión de tu mapa. Antes de aceptar el permiso, responde las cuatro preguntas. Después escribe tu pedido: <b>qué dato, en qué momento y qué mostrar si falla</b>. Pégalo aquí tal como lo enviaste.',
   'qs': ['¿Qué cuenta?', '¿Leer o escribir?', '¿Qué alcance?', '¿Cómo se quita?'],
   'prompts': [('Prompt para copiar: Google Sheets, una fila por cada registro', P_SHEETS), ('Prompt para copiar: Gmail, avisar cuando cambia un estado', P_GMAIL)],
   'aid': 'Si en 14 minutos no lograste conectar, pasa a un camino alternativo: el correo de la propia plataforma, un servicio abierto con un dato que tu producto use de verdad, o exportar tus registros en CSV y abrirlos en una planilla.',
   'checks': ['Usé una cuenta de prueba y sé dónde se desconecta', 'Mi app muestra un mensaje cuando la conexión falla'],
   'label': 'El pedido que envié a la plataforma', 'rows': 8, 'ph': 'Conecta mi app con …\nCuando …\nSi …'},
  {'stage': 'Práctica 3 · Etapa B: comprobar (17 min)'},
  {'id': 't6', 'h3': 'Tres registros en los dos lados', 'instr': 'Crea tres registros ficticios y míralos <b>en tu app y en la otra herramienta</b>. Cambia uno y revisa si se actualiza o se repite. Si hace falta, pide un solo ajuste y prueba otra vez.',
   'aid': 'Una conexión que no viste funcionar todavía no existe.',
   'checks': ['Vi el mismo dato en mi app y en la otra herramienta'],
   'label': 'Mis tres registros de prueba', 'rows': 6, 'ph': 'Registro 1 | ¿Llegó? … | ¿Se actualizó o se repitió? …\nRegistro 2 | ¿Llegó? … | ¿Se actualizó o se repitió? …\nRegistro 3 | ¿Llegó? … | ¿Se actualizó o se repitió? …\nEl ajuste que pedí: …'},
  {'stage': 'Práctica 3 · Etapa C: romper y arreglar (13 min)'},
  {'id': 't7', 'h3': 'La falla que provocaste', 'instr': 'Cambia el nombre de la pestaña o quita el permiso. Lee el mensaje completo y ubica la causa: <b>permiso, clave, nombre, formato o silencio</b>. Arréglala con un solo cambio.',
   'prompts': [('Prompt para copiar: diagnosticar una conexión que falla', P_DIAG)],
   'aid': 'Si cambiar el nombre de la pestaña no rompe nada, cambia el título de una columna o desconecta la cuenta.',
   'checks': ['Guardé dos capturas: la falla y el arreglo', 'Ninguna captura muestra claves, correos personales ni nombres reales', 'Guardé el mapa y las capturas en la carpeta de mi producto'],
   'label': 'Falla, mensaje, causa y arreglo', 'rows': 7, 'ph': 'Falla que provoqué: …\nEl mensaje decía: “…”\nCausa (permiso, clave, nombre, formato o silencio): …\nArreglo: …'},
 ],
 'offline': {
  'first_line': {'t1': 'el nombre de tu producto y una sola herramienta.', 't2': 'qué campos viajan.', 't3': 'con qué cuenta de prueba conectas y qué permiso le das.', 't4': 'qué preguntó tu app al servicio.', 't5': 'qué dato viaja y a qué herramienta.', 't6': 'si el primer registro llegó a la otra herramienta.', 't7': 'qué cambiaste para que la conexión fallara.'},
  'ok': {'t1': 'Es una sola conexión. ¿Tu plataforma ya la tiene hecha? Búscala por su nombre.', 't2': 'Se entiende qué viaja, hacia dónde y cuándo. Que tu pareja lo repita sin mirar.', 't3': 'Hay un permiso, una regla y un mensaje. Que tu pareja diga quién manda, sin tu ayuda.', 't4': 'Separaste el pedido de la respuesta. Eso hace una API.', 't5': 'El pedido dice el dato, el momento y la falla. Cambia una sola cosa por vez cuando lo ajustes.', 't6': 'Tienes evidencia de los dos lados. Si algo se repitió, ¿qué dato único identifica a cada registro?', 't7': 'Falla, mensaje, causa y arreglo. Guarda las dos capturas con esta nota.'},
  'rules': {
   't1': [{'min_len': 20, 'msg': 'Faltan datos. Escribe el nombre de tu producto y la herramienta que eliges.', 'review': 'C1', 'path': 'Escribe tu producto y la herramienta que eliges.'},
          {'any': [r'\b(sheets|planilla|hoja de c[aá]lculo|gmail|correo|slack|calendar[\wáéíóúñ]*|servicio abierto|open-?meteo|frankfurter|clima|tipos? de cambio|csv|chat|otro camino)' + Z], 'msg': '¿Con qué herramienta se conecta? Elige una de la lista.', 'review': 'C1', 'path': 'Elige una herramienta de la lista.'},
          {'none': [r'\b(google sheets|sheets|planilla)\b[\s\S]*\b(gmail|slack)\b', r'\b(gmail|slack)\b[\s\S]*\b(sheets|planilla)\b', r'\bgmail\b[\s\S]*\bslack\b', r'\bslack\b[\s\S]*\bgmail\b'], 'msg': 'Aquí hay más de una conexión. ¿Cuál te sirve cada semana?', 'review': 'C1', 'path': 'Quédate con una sola conexión.'}],
   't2': [{'min_len': 60, 'msg': 'Faltan partes. Son tres: qué campos viajan, hacia dónde y en qué momento.', 'review': 'C2', 'path': 'Completa qué dato viaja, hacia dónde y cuándo.'}, UN_SENTIDO,
          {'none': [r'\b(toda la informaci[oó]n|todos los datos(?! (son|ficticios|inventados))|todo lo que)' + Z], 'msg': '¿Qué campos exactamente? Nómbralos como aparecen en tu app.', 'review': 'C2', 'path': 'Nombra los campos que viajan.'},
          {'any': [r'\b(sale[\wáéíóúñ]*|entra[\wáéíóúñ]*|hacia|de (mi|la) app|a (mi|la) app|desde (mi|la) app|un (solo )?sentido)' + Z], 'msg': '¿Hacia dónde va el dato? Di si sale de tu app o entra a ella.', 'review': 'C3', 'path': 'Escribe si el dato sale de tu app o entra a ella.'},
          {'any': [r'\b(cuando|al (crear|cambiar|guardar|abrir|agregar|actualizar|entrar|cargar|completar|terminar|recibir|registrar)[\wáéíóúñ]*|cada|todos los|todas las|una vez|en el momento|(antes|despu[eé]s) de|un d[ií]a)' + Z], 'msg': '¿En qué momento viaja? Nombra lo que ocurre en tu app justo antes.', 'review': 'C2', 'path': 'Escribe en qué momento viaja el dato.'}],
   't3': [{'min_len': 90, 'msg': 'Faltan partes. Son tres: cuenta y permiso, quién manda y qué ve la persona si falla.', 'review': 'C2', 'path': 'Completa el permiso, la regla y el mensaje de falla.'}] + R_PERMISO,
   't4': [{'min_len': 35, 'msg': 'Escribe las dos partes: qué pidió tu app y qué respuesta volvió.', 'review': 'C7', 'path': 'Escribe qué pedido salió y qué respuesta volvió.'},
          {'none': [r'\b(pidi[oó]|pedido|pregunt[oó])(?:(?!volvi|respond|respuesta|trajo|devolv|lleg|recib|contest)[^.\n;]){0,45}\d+\s*(grados|°)'], 'msg': 'Mira la temperatura: ¿salió de tu app o volvió del servicio? Separa las dos partes.', 'review': 'C7', 'path': 'Separa lo que pidió tu app de lo que contestó el servicio.'},
          {'any': [r'\b(pidi[\wáéíóúñ]*|ped[ií][\wáéíóúñ]*|pregunt[\wáéíóúñ]*|envi[\wáéíóúñ]*|mand[\wáéíóúñ]*|sali[\wáéíóúñ]*|consult[\wáéíóúñ]*)' + Z], 'msg': '¿Qué pidió tu app? Falta el pedido que salió.', 'review': 'C7', 'path': 'Agrega el pedido que salió de tu app.'},
          {'any': [r'\b(volvi[\wáéíóúñ]*|respond[\wáéíóúñ]*|respuesta|trajo|lleg[\wáéíóúñ]*|devolvi[\wáéíóúñ]*|recibi[\wáéíóúñ]*|contest[\wáéíóúñ]*)' + Z], 'msg': '¿Y qué volvió? Falta la respuesta del servicio.', 'review': 'C7', 'path': 'Agrega la respuesta que volvió.'}],
   't5': R_PEDIDO,
   't6': [{'min_len': 80, 'msg': 'Faltan resultados. Son tres registros, y en cada uno escribe si llegó y qué pasó al cambiarlo.', 'review': 'C11', 'path': 'Anota el resultado de los tres registros.'},
          {'any': lines(3), 'msg': 'Una línea por registro, tres líneas. ¿Cuál falta?', 'review': 'C11', 'path': 'Escribe una línea por cada uno de los tres registros.'},
          {'any': [r'\b(dos lados|planilla|sheets|otra herramienta|slack|canal|correos?|gmail|bandeja|filas?|lleg[\wáéíóúñ]*|tarjeta|csv)' + Z], 'msg': '¿Lo viste en la otra herramienta o solo en tu app? Escribe dónde lo miraste.', 'review': 'C11', 'path': 'Comprueba el dato en la otra herramienta, no solo en tu app.'},
          {'any': [r'\b(actualiz[\wáéíóúñ]*|repit[\wáéíóúñ]*|repet[\wáéíóúñ]*|duplic[\wáéíóúñ]*|dos veces|dos filas|filas? nuevas?|filas? dobles?)' + Z], 'msg': 'Cambia uno de los tres. ¿Se actualizó o se repitió en el otro lado?', 'review': 'C9', 'path': 'Cambia un registro y anota si se actualiza o se repite.'}],
   't7': [{'min_len': 80, 'msg': 'Faltan partes. Son cuatro: qué provocaste, qué decía el mensaje, la causa y el arreglo.', 'review': 'C10', 'path': 'Completa la falla, el mensaje, la causa y el arreglo.'},
          {'any': MENSAJE, 'msg': '¿Qué decía el mensaje? Cópialo tal cual, sin claves ni correos.', 'review': 'C10', 'path': 'Copia el mensaje de la falla tal como apareció.'},
          {'any': CAUSA, 'msg': '¿En qué causa cae: permiso, clave, nombre, formato o silencio?', 'review': 'C10', 'path': 'Ubica la causa de la falla.'},
          {'any': ARREGLO, 'msg': '¿Con qué cambio volvió a funcionar? Falta el arreglo.', 'review': 'C10', 'path': 'Escribe el cambio que arregló la conexión.'}]},
  'all_pass': 'Tienes el mapa, el pedido, la prueba en los dos lados y una falla que entendiste. Guárdalo todo en la carpeta de tu producto.', 'all_pass_review': 'C12'},
 'grounding': '''# Material de referencia: Sesión 6, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: decidir una sola conexión útil, escribir su mapa, construirla, comprobarla en los dos lados y arreglarla después de romperla. Todo con una cuenta de prueba y datos ficticios.
''' + G_COMUN + '''
## El dato en vivo (diapositivas 26 a 29)
Una API es como el mesero: lleva un pedido y trae una respuesta. El pedido es la ciudad (“¿Qué clima hay ahora en Valparaíso?”) y la respuesta es la temperatura (“21 grados, despejado”). Débil: “mi app muestra el clima”. Fuerte: “mi app pidió el clima de Valparaíso y volvió 21 grados, despejado”.

## El pedido y la comprobación (diapositivas 15, 16, 39 y 40)
Un pedido completo tiene permiso, momento, contenido y qué pasa si falla. Sin un número único por registro no se sabe qué fila cambiar y aparecen filas repetidas. Decir “funciona” sin mirar el otro lado no es evidencia: hay que ver el mismo dato en las dos pantallas. Cuentan también los caminos alternativos: el correo de la propia plataforma, un servicio abierto o un archivo CSV.

## Errores típicos
Autorizar la cuenta personal. Filas repetidas. Decir “funciona” sin mirar el otro lado. Hacer dos cambios a la vez para arreglar una falla.

## Fuera del alcance del coach
No escribe el mapa, el pedido ni el mensaje, no elige la herramienta, no compara plataformas, no da precios ni datos de planes y no pide claves ni correos. Pregunta y señala lo que falta.
''',
 'tests': {
  't1': {'good': ['Mi producto: Pedidos de la pastelería. Herramienta: Google Sheets.', 'Turnos del grupo de estudio. Otro camino: exportar en CSV y abrirlo en una planilla.'],
         'weak': [('Mi producto es la app de turnos y no sé', 'herramienta'), ('App de pedidos. Google Sheets para la lista y también Gmail para avisar.', 'más de una')]},
  't2': {'good': ['Cada pedido nuevo agrega una fila en “Pedidos de prueba” con número, producto, fecha de entrega y estado. Sale de la app.', 'Los productos y precios entran a mi app desde la planilla, cada vez que se abre el formulario.'],
         'weak': [('Los pedidos van a la planilla', 'Faltan partes'), ('Número, producto y estado viajan en los dos sentidos cuando alguien cambia un pedido.', 'edita de verdad'), ('Número, producto, fecha de entrega y estado. El dato sale de mi app a la planilla de prueba.', 'momento')]},
  't3': {'good': ['Cuenta de prueba, editar esa planilla. Manda la app. Si falla: “El pedido se guardó, pero la planilla no se actualizó”.', 'Cuenta de prueba, solo enviar correos, sin leer la bandeja. Si no coincide decide la persona que toma el pedido. “El aviso no salió. Intenta en unos minutos”.'],
         'weak': [('Con mi cuenta personal de Google, para editar la planilla. Manda la app. Si falla: “La planilla no se actualizó”.', 'cuenta de prueba'), ('Cuenta de prueba de Gmail con permiso para enviar y leer la bandeja. Manda la app. “El aviso no salió, intenta más tarde”.', 'muy amplio'), ('Cuenta de prueba, editar esa planilla. Si el dato no coincide mandan los dos. “El pedido se guardó, pero la planilla no”.', 'no hay regla'), ('Cuenta de prueba, editar esa planilla de pedidos. Manda la app. La persona ve “Error 404”.', 'sin códigos')]},
  't4': {'good': ['Mi app pidió el clima de Valparaíso y volvió 21 grados, despejado.', 'El pedido que salió: el clima de Lima ahora. La respuesta que volvió: 19 grados, nublado.'],
         'weak': [('El clima de mi ciudad', 'dos partes'), ('Mi app pidió 21 grados en Valparaíso y lo muestra en una tarjeta.', 'Separa'), ('Mi app envió una pregunta al servicio con el nombre de la ciudad.', 'qué volvió')]},
  't5': {'good': 'Conecta mi app con la planilla Pedidos de prueba, pestaña Pedidos, usando la cuenta que ya autoricé. Cada vez que se cree un pedido, agrega una fila con número, producto, fecha y estado. Si la planilla no responde, guarda igual el pedido y muestra: “Se guardó, pero la planilla no se actualizó”.',
         'weak': [('Conecta mi app con Google Sheets', 'muy corto'), ('Conecta mi app con la planilla [nombre de la planilla de prueba]. Cada vez que se cree un pedido agrega una fila con número y estado. Si no responde, muestra un mensaje.', 'corchetes'), ('Conecta mi app con la planilla Pedidos de prueba. Cada vez que se cree un pedido nuevo, agrega una fila con número, producto, fecha de entrega y estado.', 'no responde')]},
  't6': {'good': 'Pedido 1: llegó, lo vi en la app y en la planilla.\nPedido 2: llegó. Le cambié el estado y se actualizó la misma fila.\nPedido 3: llegó, pero al cambiarlo se repitió la fila.',
         'weak': [('Creé los tres y funciona bien', 'Faltan resultados'), ('Pedido 1: llegó a la planilla y se ve bien.\nPedido 2: llegó a la planilla y se ve bien.\nPedido 3: llegó a la planilla.', 'Cambia uno')]},
  't7': {'good': 'Falla: cambié el nombre de la pestaña. El mensaje decía “no encontrado”. Causa: nombre. Arreglo: volví al nombre original.',
         'weak': [('Cambié el nombre de la pestaña', 'Faltan partes'), ('Cambié el nombre de la pestaña y la conexión falló con un mensaje raro. Creo que es el nombre. La volví a dejar como estaba.', 'tal cual'), ('Quité el acceso de la cuenta a la planilla. El mensaje decía “Esta cuenta no puede ver esa planilla”. Es un tema de permiso.', 'arreglo')]},
 }},

{'id': 'vc-s06-home-es', 'session': 6, 'kind': 'home', 'minutes': 60, 'h1': 'Práctica en casa: cierra tu conexión y escribe el registro',
 'warn': 'Solo datos ficticios. Usa tu cuenta de prueba y nombres inventados. Nunca escribas una clave en el registro, en una captura ni en un mensaje. Si usaste una, anota el nombre con el que la guardaste, nunca el valor.',
 'coach_where': 'corrige el mapa de su integración, la prueba con cinco registros, provoca una falla distinta y escribe un registro de una página',
 'coach_never': 'Nunca escribas el mapa, el registro ni la reflexión, y nunca des el arreglo de la falla. Nunca pidas una clave ni un correo.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Etapa 1: actualiza el mapa (10 min)'},
  {'id': 't1', 'h3': 'Tu mapa final', 'instr': 'Compara el mapa que hiciste en clase con lo que construiste y corrige las seis respuestas. Revisa el mensaje de falla: debe decir <b>qué pasó y qué hacer ahora</b>, sin códigos.',
   'bring': ('vc-s06-class-es#t2,t3', 'Traer mi mapa de la práctica en clase'),
   'label': 'Mi mapa, con las seis respuestas', 'rows': 10, 'ph': 'Qué dato viaja: …\nHacia dónde: …\nEn qué momento: …\nCon qué cuenta (de prueba) y qué permiso: …\nQuién manda si no coincide: …\nQué ve la persona si falla: “…”'},
  {'stage': 'Etapa 2: prueba con cinco registros (15 min)'},
  {'id': 't2', 'h3': 'Cinco registros ficticios', 'instr': 'Crea cinco registros: <b>uno con un campo vacío</b> y <b>uno con una fecha escrita completa</b>. Cambia el estado de dos. Cuenta las filas o los avisos en la otra herramienta: ¿son los que esperabas?',
   'label': 'Resultado de los cinco registros', 'rows': 8, 'ph': '1. …\n2. …\n3. …\n4. Con un campo vacío: …\n5. Con la fecha completa: …\nCambié el estado de dos: …\nEsperaba … y conté …'},
  {'stage': 'Etapa 3: provoca una falla distinta (15 min)'},
  {'id': 't3', 'h3': 'Una falla distinta a la de clase', 'instr': 'Si en clase cambiaste un nombre, ahora prueba con un permiso o con un formato. Copia el mensaje <b>tal cual</b>, ubica la causa y arréglala con <b>un solo cambio</b>.',
   'prompts': [('Prompt para copiar: diagnosticar una conexión que falla', P_DIAG)],
   'label': 'Falla, mensaje, causa y arreglo', 'rows': 7, 'ph': 'Falla que provoqué: …\nEl mensaje decía: “…”\nCausa (permiso, clave, nombre, formato o silencio): …\nEl único cambio que hice: …'},
  {'stage': 'Etapa 4: decide quién manda (5 min)'},
  {'id': 't4', 'h3': 'Quién manda en dos campos', 'instr': 'Elige dos campos de tu producto. Para cada uno escribe <b>qué lado manda y por qué</b>.',
   'aid': 'Piensa en quién escribe ese dato y dónde lo escribe.',
   'label': 'Dos campos, el lado que manda y el motivo', 'rows': 5, 'ph': 'Campo 1: … | Manda: … | Porque …\nCampo 2: … | Manda: … | Porque …'},
  {'stage': 'Etapa 5: escribe el registro (10 min)'},
  {'id': 't5', 'h3': 'El pedido y tu registro de una página', 'instr': 'Pega aquí el pedido que enviaste, <b>con tus palabras exactas</b>. Después copia todo junto: el mapa, las pruebas, la falla, quién manda y el pedido. Esa es la página que guardas en la carpeta de tu producto.',
   'bring': ('vc-s06-class-es#t5', 'Traer mi pedido de la práctica en clase'),
   'checks': ['Sumé el servicio que conecté a la parte “quién más los trata” de mi aviso de privacidad de la sesión 5', 'Guardé dos capturas: el mismo dato en mi app y en la otra herramienta', 'No hay claves, correos reales ni nombres reales en el registro ni en las capturas'],
   'label': 'El pedido que envié, con las palabras exactas', 'rows': 8, 'ph': 'Conecta mi app con …\nCuando …\nSi …',
   'assemble': (['t1', 't2', 't3', 't4', 't5'], 'Copiar mi registro completo')},
  {'stage': 'Etapa 6: prepara la sesión 7 (5 min)'},
  {'id': 't6', 'h3': 'Tu cuenta de Make y una pregunta para pensar', 'instr': 'Crea tu cuenta gratuita de Make con tu correo de prueba. No construyas nada todavía: solo comprueba que puedes entrar. Después responde: si mañana esta conexión dejara de funcionar sin avisar, <b>¿quién se daría cuenta primero: tú, tu app o la persona que la usa?</b>',
   'checks': ['Mi cuenta de Make abre'],
   'label': 'Quién se daría cuenta primero y qué cambiaría para que sea yo', 'rows': 5, 'ph': 'Se daría cuenta primero: …\nPara ser yo, cambiaría: …'},
 ],
 'offline': {
  'first_line': {'t1': 'qué dato viaja, después de lo que construiste.', 't2': 'qué pasó con el primer registro.', 't3': 'qué cambiaste para que la conexión fallara.', 't4': 'un campo y el lado que manda.', 't5': 'el pedido que enviaste, tal cual.', 't6': 'quién se daría cuenta primero.'},
  'ok': {'t1': 'El mapa tiene las seis respuestas. ¿Coincide con lo que tu app hace hoy?', 't2': 'Cinco resultados y una cuenta. Si hubo una sorpresa, guárdala: es lo más útil del registro.', 't3': 'Mensaje, causa y un solo cambio. Así sabes qué lo arregló.', 't4': 'Dos campos con su regla y su motivo.', 't5': 'El pedido está completo. Copia el registro y guárdalo con las dos capturas.', 't6': 'Propones una forma de enterarte que no depende de tu memoria.'},
  'rules': {
   't1': [{'min_len': 150, 'msg': 'Faltan respuestas del mapa. Son seis. ¿Cuál no cambió y cuál sí, después de construir?', 'review': 'C2', 'path': 'Completa las seis respuestas del mapa.'}, UN_SENTIDO] + R_PERMISO,
   't2': [{'min_len': 120, 'msg': 'Faltan registros. Son cinco, y en cada uno escribe qué pasó en la otra herramienta.', 'review': 'C12', 'path': 'Anota el resultado de los cinco registros.'},
          {'any': lines(5), 'msg': 'Una línea por registro, cinco líneas. ¿Cuál falta?', 'review': 'C12', 'path': 'Escribe una línea por cada uno de los cinco registros.'},
          {'any': [r'\b(vac[ií][\wáéíóúñ]*|sin (fecha|nombre|dato|producto|asunto|estado|completar|campo)|en blanco)' + Z], 'msg': '¿Qué pasó con el registro que tiene un campo vacío?', 'review': 'C10', 'path': 'Prueba un registro con un campo vacío.'},
          {'any': [r'\b(esper[\wáéíóúñ]*|cont[eé]|conte[\wáéíóúñ]*|filas|avisos|en total|actualiz[\wáéíóúñ]*|repit[\wáéíóúñ]*|repet[\wáéíóúñ]*|dos veces)' + Z], 'msg': 'Cuenta las filas o los avisos en la otra herramienta. ¿Son los que esperabas?', 'review': 'C9', 'path': 'Cuenta las filas o los avisos y compáralos con lo esperado.'}],
   't3': [{'min_len': 80, 'msg': 'Faltan partes. Son cuatro: qué provocaste, qué decía el mensaje, la causa y el arreglo.', 'review': 'C10', 'path': 'Completa la falla, el mensaje, la causa y el arreglo.'},
          {'any': MENSAJE, 'msg': '¿Qué decía el mensaje? Cópialo tal cual. Si no dijo nada, escríbelo también.', 'review': 'C10', 'path': 'Copia el mensaje de la falla tal como apareció.'},
          {'any': CAUSA + [r'\b(porque|causa|faltaba)' + Z], 'msg': '¿En qué causa cae: permiso, clave, nombre, formato o silencio?', 'review': 'C10', 'path': 'Ubica la causa de la falla.'},
          {'none': [r'\b(adem[aá]s|tambi[eé]n) (cambi|reconect|borr|mov|puse|ped|agreg|quit)[\wáéíóúñ]*', r'\bcambi[eé] (dos|varias|muchas) cosas'], 'msg': 'Aquí hay dos cambios. ¿Cuál de los dos lo arregló?', 'review': 'C10', 'path': 'Repite el arreglo con un solo cambio.'},
          {'any': ARREGLO, 'msg': '¿Con qué cambio volvió a funcionar? Falta el arreglo.', 'review': 'C10', 'path': 'Escribe el único cambio que arregló la conexión.'}],
   't4': [{'min_len': 60, 'msg': 'Son dos campos. En cada uno escribe qué lado manda y por qué.', 'review': 'C5', 'path': 'Escribe quién manda en dos campos y el motivo.'},
          {'none': [r'\bmanda[\wáéíóúñ]* (los dos|ambos|cualquiera)' + Z, r'\b(los dos|ambos) (lados )?mandan'], 'msg': 'Si mandan los dos, no hay regla. ¿Cuál queda cuando no coinciden?', 'review': 'C5', 'path': 'Elige un solo lado para cada campo.'},
          {'none': [r'\bporque (la app|la planilla|google sheets|sheets|slack|gmail|ella|esa)?\s*(es|son|se ve|funciona|me gusta)\s*(m[aá]s |muy |mejor)?(f[aá]cil|c[oó]mod[\wáéíóúñ]*|modern[\wáéíóúñ]*|r[aá]pid[\wáéíóúñ]*|bonit[\wáéíóúñ]*|mejor|buen[\wáéíóúñ]*|segur[\wáéíóúñ]*|popular)' + Z], 'msg': 'Ese motivo habla de la herramienta. ¿Quién escribe ese dato y dónde lo escribe?', 'review': 'C5', 'path': 'Cambia el motivo: habla de quién usa el dato, no de la herramienta.'},
          {'any': [r'(porque|ya que|pues|motivo|ah[ií]|donde|quien)[\s\S]*manda[\s\S]*(porque|ya que|pues|motivo|ah[ií]|donde|quien)', r'porque[\s\S]*porque'], 'msg': 'Falta el motivo de uno de los dos campos. ¿Por qué manda ese lado?', 'review': 'C5', 'path': 'Escribe el motivo de los dos campos.'}],
   't5': R_PEDIDO[:2],
   't6': [{'min_len': 60, 'msg': 'Faltan partes. Di quién se daría cuenta primero y qué cambiarías para que seas tú.', 'review': 'C12', 'path': 'Responde las dos partes de la reflexión.'},
          {'any': [r'\b(avis[\wáéíóúñ]*|mensajes?|correos?|notific[\wáéíóúñ]*|alertas?|indicador|contador|[uú]ltima (vez|actualizaci[oó]n|copia|fila)|muestr[\wáéíóúñ]*|mostr[\wáéíóúñ]*|se vea|resumen|se[ñn]al)' + Z], 'msg': 'Eso depende de que te acuerdes de mirar. ¿Qué podría hacer tu app para que te enteres sin buscarlo?', 'review': 'C10', 'path': 'Propón una forma de enterarte que no dependa de tu memoria.'},
          {'min_ticks': 1, 'msg': 'Falta la casilla. ¿Ya comprobaste que tu cuenta de Make abre?', 'review': 'C12', 'path': 'Comprueba que tu cuenta de Make abre y marca la casilla.'}]},
  'all_pass': 'Tu registro está completo. Guárdalo en la carpeta de tu producto con las dos capturas. En la sesión 7 usas este mapa.', 'all_pass_review': 'C12'},
 'grounding': '''# Material de referencia: Sesión 6, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: dejar una integración que funciona, que el estudiante sabe explicar y que sabe arreglar, y escribir un registro de una página (diapositiva 42).
''' + G_COMUN + '''
## Los cinco registros
Uno con un campo vacío y uno con la fecha completa (día, mes y año: 03/04 puede ser 3 de abril o 4 de marzo). Se cambia el estado de dos y se cuentan las filas o los avisos en la otra herramienta. Un registro que llega dos veces casi siempre significa que falta un número único.

## La falla distinta a la de clase
Fuerte: copia el mensaje literal, nombra la causa y hace un solo cambio. Ejemplo ficticio: “Un registro llegó dos veces porque la planilla no tenía número de pedido. Pedí que buscara la fila por número y la actualizara”. Débil: “daba un error y lo arreglé”.

## Quién manda, con motivo
Ejemplo ficticio: “En fecha manda la app, porque ahí la escribe quien toma el pedido; en comentarios manda la planilla, porque los escribe mi hermana”. El motivo habla del uso, no de la herramienta.

## La reflexión
Debe proponer una forma de enterarse. “Revisaría más seguido” no alcanza, porque depende de la memoria de una persona. El coach pregunta qué podría hacer la app y no da la idea.

## Fuera del alcance del coach
No escribe el mapa, el registro ni la reflexión, no da el arreglo de la falla, no compara plataformas, no da precios y no pide claves ni correos. Si aparece algo que parece una clave, un correo o un nombre real, pide reemplazarlo antes de seguir.
''',
 'tests': {
  't1': {'good': 'Qué dato viaja: número, producto, fecha de entrega y estado.\nHacia dónde: de la app a la planilla “Pedidos de prueba”.\nEn qué momento: al crear un pedido.\nCuenta de prueba, editar esa planilla.\nManda la app.\nSi falla: “El pedido se guardó, pero la planilla no se actualizó”.',
         'weak': [('Los pedidos van a la planilla cuando se crean y manda la app.', 'Faltan respuestas'), ('Número, producto, fecha de entrega y estado. Va de la app a la planilla y vuelve, en los dos sentidos, al crear un pedido. Cuenta de prueba, editar esa planilla. Manda la app. “La planilla no se actualizó”.', 'edita de verdad')]},
  't2': {'good': '1. Llegó a la planilla.\n2. Llegó.\n3. Llegó.\n4. Con el producto vacío: no llegó y la app no avisó.\n5. Con fecha completa: llegó bien.\nCambié el estado de dos. Esperaba cinco filas y conté seis: una se repitió.',
         'weak': [('Probé los cinco registros y todo llegó bien', 'Faltan registros'), ('1. Llegó a la planilla de prueba.\n2. Llegó a la planilla de prueba.\n3. Llegó a la planilla de prueba.\n4. Llegó a la planilla de prueba.\n5. Llegó a la planilla con fecha completa.', 'campo vacío')]},
  't3': {'good': ['Falla: quité el acceso a la planilla. El mensaje decía “Sin permiso”. Causa: permiso. El único cambio: volví a dar acceso de edición a la cuenta de prueba.', 'Un registro llegó dos veces porque la planilla no tenía número de pedido. Pedí que buscara la fila por número y la actualizara.'],
         'weak': [('Falló y lo arreglé', 'Faltan partes'), ('Escribí la fecha en otro orden y la conexión dio un error. Es un problema de formato. Lo corregí escribiendo la fecha completa.', 'tal cual'), ('Quité el acceso. El mensaje decía “Sin permiso”. Causa: permiso. Volví a dar el acceso y además cambié el nombre de la pestaña.', 'dos cambios')]},
  't4': {'good': 'En fecha manda la app, porque ahí la escribe quien toma el pedido; en comentarios manda la planilla, porque los escribe mi hermana.',
         'weak': [('En fecha manda la app', 'dos campos'), ('En fecha manda la app, porque es más moderna; en comentarios manda la planilla, porque los escribe mi hermana.', 'habla de la herramienta'), ('En fecha de entrega manda la app siempre. En comentarios manda la planilla de prueba.', 'Falta el motivo')]},
  't5': {'good': 'Conecta mi app con la planilla Pedidos de prueba, usando la cuenta que ya autoricé. Cada vez que se cree un pedido, agrega una fila con número, producto, fecha y estado. Si no responde, guarda igual el pedido y avisa.', 'weak': [('Le pedí que conectara la planilla', 'muy corto')]},
  't6': {'good': 'Se daría cuenta primero mi hermana, cuando no vea el pedido en la planilla. Cambiaría la app para que muestre un aviso con la hora de la última fila que sí llegó.',
         'weak': [('Se daría cuenta la clienta', 'Faltan partes'), ('Se daría cuenta primero la persona que la usa. Para ser yo, revisaría la planilla más seguido.', 'te acuerdes')]},
 }},
]
