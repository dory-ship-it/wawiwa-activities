# -*- coding: utf-8 -*-
"""Session 9. Sources: the material document (session 9), the deck VC-S09 and the Rise lessons of the session."""
from rx import *

P_CASOS = '''Ayúdame a escribir el plan de pruebas de mi producto. No cambies nada en la app.

Mi especificación: [pega tu párrafo y tus criterios de aceptación]. Mis reglas: [tres reglas]. Mi matriz de permisos: [pégala].

Propón diez casos: camino normal, entrada no válida, datos de otra persona, acción sin permiso y uno por cada pieza que conecté.

Para cada caso escribe los pasos, la cuenta que uso y el resultado esperado. Deja vacías las columnas real, evidencia y conclusión.

Ordénalos por riesgo. Usa solo datos ficticios.'''
P_AYUDA = '''Encontré una falla en [la vista previa / la versión publicada / al publicar]. Todavía no cambies nada.

Qué hice: [pasos, con qué cuenta]. Qué esperaba: [resultado esperado]. Qué pasó: [resultado real].

Mensaje de error completo: [pégalo tal cual]. Log: [línea y hora]. En la tabla veo: [qué muestra].

Explícame en palabras sencillas cuál es la causa y en qué capa está: interfaz, reglas, datos, permisos o conexión.

Cuando yo apruebe, corrige solo lo necesario. No cambies otras pantallas, datos ni permisos.

Al terminar, dime qué cambiaste y qué casos debo volver a probar.'''
P_CLAVES = '¿Qué claves usa mi app y dónde está guardada cada una? Dime solo los nombres.'

PRUEBAS = [['Prueba', 'Qué intentas', 'Qué debería pasar'],
           ['<b>1. El camino normal</b>', 'Crear, editar y recargar la página', 'Todo sigue ahí'],
           ['<b>2. Entrada no válida</b>', 'Guardar sin un campo obligatorio', 'No se guarda, y dice qué falta'],
           ['<b>3. Datos de otra persona</b>', 'Abrir con la cuenta B algo de la cuenta A', 'No se ve'],
           ['<b>4. Acción sin permiso</b>', 'Hacer algo que tu matriz prohíbe para ese rol', 'Se bloquea, y nada cambia en la tabla'],
           ['<b>5. Volver a probar</b>', 'Repetir la falla y el camino normal después de corregir', 'La falla ya no está, y lo demás sigue funcionando']]
LISTA = ['<b>Antes de publicar.</b> Las pruebas 1 a 4 pasan, y lo que queda pendiente está anotado', 'Todos los registros son ficticios, sin claves ni contraseñas a la vista', 'Decidí quién puede abrirla, y el aviso de privacidad se puede leer', 'La versión está en mi registro, y sé volver a la anterior',
         '<b>Apenas publicas, antes de compartir el enlace.</b> Abre en el celular de otra persona, sin mi sesión iniciada', 'El flujo principal funciona en la versión publicada', 'Solo entra quien yo decidí, y la persona B no ve lo de A', 'Sé cómo retirarla de la web']

MAP = {'C1': 'Sesión 9 · Qué sería lo peor que podría pasar el primer día (diapositiva 5)', 'C2': 'Sesión 9 · Un caso de prueba: cinco datos (diapositiva 14)',
       'C3': 'Sesión 9 · Las cinco pruebas (diapositiva 15)', 'C4': 'Sesión 9 · Un caso por cada pieza de tu producto (diapositivas 16 y 17)',
       'C5': 'Sesión 9 · Práctica: tu plan de pruebas (diapositiva 18)', 'C6': 'Sesión 9 · De “no funciona” a una falla ubicada (diapositivas 21 a 23)',
       'C7': 'Sesión 9 · Pide ayuda con la evidencia incluida (diapositiva 24)', 'C8': 'Sesión 9 · El registro de versiones (diapositiva 25)',
       'C9': 'Sesión 9 · Quién puede abrirla (diapositivas 28 y 29)', 'C10': 'Sesión 9 · “En mi computadora funciona” (diapositiva 31)',
       'C11': 'Sesión 9 · La prueba de la persona B (diapositiva 32)', 'C12': 'Sesión 9 · Tareas, no opiniones (diapositivas 33 y 34)',
       'C13': 'Sesión 9 · Qué corregir (diapositiva 35)', 'C14': 'Sesión 9 · Lista final (diapositiva 36)',
       'C15': 'Sesión 9 · Tres comprobaciones (diapositiva 41)', 'C16': 'Sesión 9 · Tarea: una versión estable (diapositiva 42)'}

OCHO = [r'(^|\n)[\s|*#\-]*(caso\s*|n[°º.]?\s*|prueba\s*)?8\b']
NO_APLICA = {'none': [r'\bno aplica\s*[.;,]?\s*(\n|$)'], 'msg': 'Hay un “no aplica” sin motivo. ¿Por qué ese caso no existe en tu producto?', 'review': 'C3', 'path': 'Escribe el motivo de cada “no aplica”.'}
BIEN = [r'\b(funcion[ea]n?|sal(e|ga|ir)|and[ae]|responda|quede) (todo |muy )?(bien|correctamente|perfecto)' + Z, r'\b(debe(r[ií]a)?) funcionar' + Z, r'\bsin problemas']
R_PLAN = [
    {'none': BIEN, 'msg': '“Funciona bien” no se puede ver. ¿Qué aparece en la pantalla o en la tabla si el caso pasa?', 'review': 'C2', 'path': 'Cambia “funciona bien” por un resultado que se pueda ver.'},
    {'any': [r'\b(vac[ií][oa]s?|sin (un |una |el |la )?[a-záéíóúñ]+|obligatori[oa]s?|inv[aá]lid[oa]s?|no v[aá]lid[oa]s?|falta[\wáéíóúñü]*|en blanco)' + Z], 'msg': 'Falta la prueba 2. ¿Qué pasa si alguien guarda algo incompleto?', 'review': 'C3', 'path': 'Agrega un caso de entrada no válida.'},
    {'any': [r'\b(cuenta|persona|usuari[oa]|solicitante|vecin[oa]|cliente|rol) B\b', r'\b(otra|segunda) (cuenta|persona)', r'\bde otr[oa]' + Z, r'\bcuenta 2\b', r'\bno aplica'], 'msg': 'No veo una segunda cuenta. ¿Quién intenta ver los datos de otra persona? Si tu producto tiene un solo tipo de usuario, escribe “no aplica” y por qué.', 'review': 'C3', 'path': 'Agrega los casos con dos cuentas ficticias, o el motivo por el que no aplican.'},
    {'any': [r'\b(bloque[\wáéíóúñü]*|permisos?|no aplica|no (lo |la |le )?(deja|puede|permite|debe)|no tiene (acceso|permiso)|proh[ií]b[\wáéíóúñü]*|sin acceso)' + Z], 'msg': 'Falta la prueba 4: una acción que tu matriz prohíbe para un rol. ¿Cuál intentarías?', 'review': 'C3', 'path': 'Agrega un caso de acción sin permiso.'},
]
R_REAL = [
    {'any': [r'\b(pasan?|falla|no aplica)' + Z], 'msg': 'Falta la conclusión de cada caso: pasa, falla o no aplica.', 'review': 'C2', 'path': 'Escribe la conclusión de cada caso.'},
    {'any': [r'\b(captura[\wáéíóúñü]*|evidencia[\wáéíóúñü]*|tabla|log|foto|mensaje|aviso|se ve|vi|aparece[\wáéíóúñü]*|apareci[oó])' + Z], 'msg': '¿Cómo lo sabes? Anota la evidencia: una captura de la pantalla o de la tabla.', 'review': 'C2', 'path': 'Agrega la evidencia de cada resultado.'},
]
R_PEDIDO = [
    {'none': [r'\[(la vista previa|pasos|resultado|p[eé]g|l[ií]nea|qu[eé] muestra)[^\]]*\]'], 'msg': 'Quedó un espacio entre corchetes sin completar. Reemplázalo por lo que viste.', 'review': 'C7', 'path': 'Completa los corchetes del pedido.'},
    {'any': [r'\b(error|mensaje|log|aviso)' + Z], 'msg': '¿Qué dice el mensaje de error, completo? Si no hay ninguno, escríbelo también.', 'review': 'C7', 'path': 'Agrega el mensaje de error completo.'},
    {'any': [r'\bexpl[ií]ca[\wáéíóúñü]*', r'\bcausa\b', r'todav[ií]a no (cambies|corrijas|arregles)', r'\bantes de (cambiar|corregir|arreglar)'], 'msg': 'El pedido va directo al arreglo. ¿Qué quieres entender antes de que la herramienta cambie algo?', 'review': 'C7', 'path': 'Pide la explicación antes del arreglo.'},
    {'any': [r'(\bsolo|[uú]nicamente) (lo necesario|eso|esa?|ese|la|el|lo)' + Z, r'\bno (cambies|toques|modifiques) (otr|nada m[aá]s|el resto|lo dem[aá]s|las dem[aá]s|los dem[aá]s|m[aá]s|ning)', r'\bnada m[aá]s' + Z], 'msg': '¿Qué partes de la app no se pueden tocar? El pedido todavía no pone ese límite.', 'review': 'C7', 'path': 'Limita el cambio a lo necesario.'},
]
R_PRUEBA5 = {'any': [r'\bprueba 5\b', r'\brepet[ií]' + Z, r'\bvolv[ií] a (probar|hacer|correr)', r'\bprob[eé] (otra vez|de nuevo)', r'\bcamino normal'], 'msg': '¿Repetiste la falla y el camino normal después de corregir? Escribe qué pasó.', 'review': 'C3', 'path': 'Haz la prueba 5 y anota el resultado.'}
R_TAREA = [
    {'none': [r'\btareas?\b[^\n]*\b(haz clic|haga clic|clic en|presion[ae][\wáéíóúñü]*|toca|tocar|apriet[ae]|pulsa|pulsar|bot[oó]n)' + Z], 'msg': 'La tarea nombra un botón, y así no descubres nada. ¿Qué quiere lograr esa persona?', 'review': 'C12', 'path': 'Reescribe la tarea como algo que lograr, sin botones.'},
    {'any': [r'\b(dud[oó][\wáéíóúñü]*|sin dudar|se (detuvo|trab[oó]|confundi[oó]|equivoc[oó]|perdi[oó])|no (supo|encontr[oó]|vio|entendi[oó]|termin[oó]|not[oó])|busc[oó]|tard[oó]|confundi[oó]|volvi[oó]|crey[oó]|pregunt[oó]|intent[oó])' + Z], 'msg': 'Eso suena a opinión. ¿Dónde se detuvo, qué intentó?', 'review': 'C12', 'path': 'Anota dónde dudó, no lo que opina.'},
    {'any': [r'\b(termin[\wáéíóúñü]*|complet[oó]|lo logr[oó]|la logr[oó]|logr[oó]|pudo)' + Z], 'msg': '¿Terminó la tarea? Anótalo, sí o no.', 'review': 'C12', 'path': 'Anota si la persona terminó la tarea.'},
]
VAGO = [r'\b(arreglos varios|varios arreglos|mejoras varias|varias mejoras|cambios menores|cambios varios|varios cambios|mejoras generales)' + Z, r'^\W*(arreglos|mejoras)\W*$']
R_VERSION = [
    {'none': VAGO, 'msg': '“Arreglos varios” no te va a servir dentro de tres meses. ¿Qué cambió, exactamente?', 'review': 'C8', 'path': 'Di qué cambió en cada versión.'},
    {'any': [r'\b\d+\.\d+', r'\bversi[oó]n \d'], 'msg': '¿Qué número y qué fecha tiene cada versión?', 'review': 'C8', 'path': 'Numera cada versión y ponle fecha.'},
    {'any': [r'\b(porque|por qu[eé]|para que|ya que|debido|motivo|pasaron las pruebas|(una|otra|la|las dos) personas? [\wáéíóúñü]+)' + Z], 'msg': 'Se ve qué cambió. ¿Por qué lo cambiaste?', 'review': 'C8', 'path': 'Agrega el porqué de cada versión.'},
    {'any': [r'\b(casos?|pruebas?|prob[eéó]|se prob[oó]|plan completo)' + Z], 'msg': '¿Cómo se probó? Nombra los casos que corriste.', 'review': 'C8', 'path': 'Escribe cómo se probó cada versión.'},
]
CREO = {'none': [r'\b(creo que|supongo|deber[ií]a|seguramente|imagino|me parece que|probablemente)' + Z], 'msg': 'Eso es lo que crees. ¿Qué viste cuando lo comprobaste?', 'review': 'C15', 'path': 'Haz la comprobación y anota lo que viste.'}
R_TRES = [
    CREO,
    {'any': [r'\b(celular|tel[eé]fono|m[oó]vil)' + Z], 'msg': 'Falta la primera: ¿el enlace abre en el celular de otra persona?', 'review': 'C15', 'path': 'Comprueba el enlace en el celular de otra persona.'},
    {'any': [r'\b(claves?|contrase[ñn]as?|secretos?)' + Z], 'msg': 'Falta la segunda: ¿hay alguna clave a la vista, en una pantalla, en el chat o en una captura?', 'review': 'C15', 'path': 'Comprueba que no hay claves expuestas.'},
    {'any': [r'\b(persona|cuenta|usuari[oa]) B\b', r'\bB (no|s[ií]|ve)' + Z, r'\bno aplica', r'\bdos cuentas'], 'msg': 'Falta la tercera: ¿qué ve la persona B de lo que creó la persona A?', 'review': 'C11', 'path': 'Haz la prueba de la persona B, o anota por qué no aplica.'},
    {'any': [r'\b(captura[\wáéíóúñü]*|vi|vio|abri[oó]|abr[ií]|abre|revis[eé]|prob[eé]|busqu[eé]|pregunt[eé]|mir[eé]|entr[eé]|entr[oó]|hice|comprob[eé]|evidencia)' + Z], 'msg': '¿Con qué evidencia? Cuenta qué hiciste para comprobarlo.', 'review': 'C15', 'path': 'Agrega la evidencia de las tres comprobaciones.'},
]
R_ENLACE = [
    {'none': [r'lovable\.dev/projects'], 'msg': 'Ese parece el enlace del editor. Quien lo reciba podría cambiar tu producto. ¿Cuál es el de la app publicada?', 'review': 'C9', 'path': 'Cambia el enlace del editor por el de la app publicada.'},
    {'any': [r'https?://', r'\b[\w-]+\.[\w-]*\.?(app|com|dev|site|cl|net|org|io|co|mx|pe|ar|ejemplo)\b', r'\bvista previa'], 'msg': 'Falta el enlace publicado. Si tu plataforma no te dejó publicar, anota el de la vista previa y por qué.', 'review': 'C14', 'path': 'Anota el enlace de la app publicada.'},
]

G_COMUN = '''
## Un caso de prueba (diapositivas 14 a 17)
Cinco datos: pasos y cuenta, resultado esperado, resultado real, evidencia, conclusión (pasa, falla o no aplica). Los dos primeros se escriben antes de tocar la app. El resultado esperado se puede ver: “funciona bien” es una respuesta débil; “la solicitud sigue en Completada al recargar” es fuerte. Otra persona debería poder repetir el caso solo con leerlo.
Las cinco pruebas: 1, el camino normal; 2, entrada no válida; 3, datos de otra persona; 4, acción sin permiso; 5, volver a probar después de corregir. Más un caso por cada pieza agregada en las sesiones 3 a 8: reglas, celular, integración, flujo, función de IA. Los cinco casos de la función de IA cuentan como un solo caso del plan. Las pruebas 3 y 4 usan dos cuentas ficticias; con un solo tipo de usuario se anota “no aplica” y el motivo. Que un botón no se vea no demuestra que la acción esté bloqueada: se comprueba con otra cuenta y mirando la tabla.
Ejemplo ficticio completo: “Pasos: con la cuenta de Solicitante B abro el enlace de una solicitud de A. Esperado: no se ve. Real: se ve el asunto. Evidencia: captura con la cuenta B activa. Conclusión: falla”.

## Corregir con evidencia (diapositivas 21 a 24)
Reproducir, observar, buscar evidencia, corregir, volver a probar. El pedido de ayuda trae tres cosas: el error completo y no una descripción, la explicación antes del arreglo, y solo el arreglo necesario. Pedido débil: “No funciona, arréglalo”. En el chat va el nombre de una clave, nunca su valor. Una corrección por ronda, y después la prueba 5: la falla y el camino normal.

## El registro de versiones (diapositiva 25)
Una línea por versión publicada, la más reciente arriba: versión y fecha, qué cambió, por qué, cómo se probó. Débil: “arreglos varios”. Fuerte (ejemplo ficticio): “1.1, se bloqueó el acceso a solicitudes de otras personas, porque falló el caso 3. Casos 1, 3 y 4: pasan”.

## Publicar (diapositivas 28 a 32 y 36)
Se elige el acceso más pequeño que sirva: cualquiera con el enlace, personas invitadas o roles dentro. Nunca se comparte el acceso al editor. Las pantallas esperan a Publicar; los datos pueden cambiar de inmediato. El enlace se abre en el celular de otra persona, sin la sesión iniciada: en el propio, la app reconoce a quien la hizo. La prueba de la persona B: entrar como A y agregar un registro, cambiar a B, buscar lo de A, abrir una ventana privada sin cuenta.

## Observar a una persona (diapositivas 33 a 35)
Se da una tarea que dice qué lograr y no nombra ningún botón. Débil: “Haz clic en Nueva solicitud”. Fuerte: “Se rompió la impresora. Pide que la arreglen antes del viernes”. No se ayuda ni se explica. Se anota dónde dudó, qué intentó y si terminó. Si no pudo terminar, se corrige antes de publicar otra vez. Si terminó con dudas, se corrige si es pequeño; si no, va a la próxima versión. Una función nueva va a “después”. Un gusto se anota y solo cuenta si se repite.

## Las tres comprobaciones (diapositiva 41)
El enlace abre en otro celular, no hay claves expuestas (pantalla, chat ni captura), la persona B no ve lo de A. Se responde con lo que se vio, no con lo que se cree. Si una falla, la app se retira mientras se corrige.
'''

PAGES = [
{'id': 'vc-s09-class-es', 'session': 9, 'kind': 'class', 'minutes': 75, 'h1': 'Práctica en clase: prueba, corrige, publica y observa',
 'warn': 'Usa solo datos ficticios. Publicar una app con datos reales es un accidente, no una prueba. No pegues contraseñas ni claves como evidencia. Hoy no se agregan funciones: se comprueba que las que hay funcionan.',
 'coach_where': 'prueba su producto con un plan escrito, corrige una falla con evidencia, lo publica con datos ficticios y observa a dos personas usándolo',
 'coach_never': 'Nunca ejecutas pruebas ni afirmas que pasaron, y nunca escribas el plan, el pedido de corrección ni el registro por el estudiante. No propongas funciones nuevas.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Práctica 1 · Etapa A: escribir (10 min)'},
  {'id': 't1', 'h3': 'Tres cosas que podrían salir mal', 'instr': 'Junta tus tres respuestas de la apertura. Piensa en una persona que abre tu producto <b>el primer día, sin ti al lado</b>.',
   'qs': ['¿Qué podría no guardarse?', '¿Qué podría ver quien no debe?', '¿Dónde se quedaría sin saber qué hacer?'],
   'label': 'Lo que podría salir mal el primer día', 'rows': 4, 'ph': '1. …\n2. …\n3. …'},
  {'id': 't2', 'h3': 'Tu plan de pruebas', 'instr': 'Pide diez casos con el prompt y <b>quédate con ocho a diez que apliquen</b> a tu producto. Agrega los tres de arriba. Escribe el resultado esperado de todos antes de tocar la app.',
   'table': PRUEBAS,
   'aid': 'La 5 solo existe si corriges algo. Suma un caso por cada pieza que agregaste en las sesiones 3 a 8: reglas, celular, integración, flujo, función de IA. Los cinco casos de la IA cuentan como uno.',
   'prompts': [('Prompt para copiar: pide casos, no una opinión', P_CASOS)],
   'label': 'Mi plan: número, pasos, cuenta y resultado esperado', 'rows': 14, 'ph': '1. Pasos: … | Cuenta: … | Esperado: …\n2. Pasos: … | Cuenta: … | Esperado: …\n3. …\n4. …\n5. …\n6. …\n7. …\n8. …'},
  {'stage': 'Práctica 1 · Etapa B: ejecutar (20 min)'},
  {'id': 't3', 'h3': 'Resultado real y evidencia', 'instr': 'Haz los casos en orden de riesgo. Anota el resultado real <b>sin corregir nada</b>. Guarda la evidencia de cada falla y mira la tabla, no solo la pantalla. Al final marca la falla que más molestaría a otra persona.',
   'aid': 'La IA escribe los casos. No los ejecuta, y no sabe si pasaron.',
   'after': ('t2', 200, 'Primero escribe arriba tu plan con los resultados esperados. Este campo se abre después.'),
   'label': 'Real, evidencia y conclusión de cada caso', 'rows': 13, 'ph': '1. Real: … | Evidencia: … | Pasa / falla / no aplica porque …\n2. …\n3. …\n4. …\n5. …\n6. …\n7. …\n8. …\nLa falla que más molestaría a otra persona: …'},
  {'stage': 'Práctica 2 · Etapa A: corregir (10 min)'},
  {'id': 't4', 'h3': 'Corrige la falla principal', 'instr': 'Pega el pedido que enviaste, <b>con la evidencia adentro</b>. Después anota qué cambió y el resultado de la prueba 5: repite la falla y el camino normal.',
   'aid': 'Antes de enviar, revisa el mensaje de error: a veces trae una clave o un correo adentro.',
   'prompts': [('Prompt para copiar: pide ayuda con la evidencia incluida', P_AYUDA)],
   'label': 'Mi pedido, qué cambió y la prueba 5', 'rows': 11, 'ph': 'Mi pedido: …\n\nQué cambió: …\nPrueba 5. La falla: … El camino normal: …'},
  {'stage': 'Práctica 2 · Etapa B: publicar (12 min)'},
  {'id': 't5', 'h3': 'Publica y compruébalo', 'instr': 'Recorre la lista final, elige quién puede abrirla y publica. Ábrela en el <b>celular de otra persona</b>, sin tu sesión iniciada, y agrega un registro desde ahí, con una cuenta ficticia si tu app pide entrar. Después haz la prueba de la persona B.',
   'qs': ['Entra como A y agrega un registro.', 'Cambia de cuenta y entra como B.', 'Busca el registro de A. No debería aparecer, y B tampoco debería poder editarlo ni borrarlo.', 'Abre una ventana privada (de incógnito), sin cuenta. ¿Se ve algo que no debería?'],
   'aid': 'Si tu producto tiene un solo tipo de persona y nada privado, anota “no aplica” con el motivo y haz solo el último paso. El enlace es el de la app publicada, nunca el del editor.',
   'checks': LISTA,
   'label': 'Acceso, enlace y prueba de la persona B', 'rows': 8, 'ph': 'Quién puede abrirla y por qué: …\nEnlace publicado: …\nAbre en el celular de otra persona (sí o no): …\nPersona B. Qué vio: … / no aplica porque …'},
  {'stage': 'Práctica 2 · Etapa C: observar (23 min)'},
  {'id': 't6', 'h3': 'Dos personas, una tarea cada una', 'instr': 'Cuatro turnos de 5 minutos: dos veces observas y dos veces pruebas la app de otra persona. Da una o dos tareas <b>que digan qué lograr, sin nombrar botones</b>, y no ayudes. Después decide para cada hallazgo: ahora, próxima versión o después.',
   'aid': 'En lugar de “Haz clic en Nueva solicitud”: “Se rompió la impresora. Pide que la arreglen antes del viernes”. Escribe un rol o un número, no un nombre.',
   'label': 'Lo que hizo cada persona y qué decidí', 'rows': 11, 'ph': 'Persona 1. Tarea: …\nDónde dudó: …\n¿Terminó?: …\n\nPersona 2. Tarea: …\nDónde dudó: …\n¿Terminó?: …\n\nAhora: …\nPróxima versión: …\nDespués: …'},
  {'id': 't7', 'h3': 'Tu registro de versiones', 'instr': 'Una línea por cada versión que publicaste, la más reciente arriba: versión y fecha, <b>qué cambió, por qué y cómo se probó</b>.',
   'aid': 'Escríbelo para la persona que lo lee dentro de tres meses. Esa persona eres tú.',
   'label': 'Versión y fecha · qué cambió · por qué · cómo se probó', 'rows': 6, 'ph': '1.1 · fecha · qué cambió: … · por qué: … · cómo se probó: …\n1.0 · fecha · primera versión publicada · por qué: … · cómo se probó: …'},
  {'stage': 'Antes de irte: tres comprobaciones'},
  {'id': 't8', 'h3': 'Sí o no, con evidencia', 'instr': 'Responde las tres con <b>sí o no y lo que viste</b>. Si una de las tres falla, retira la app ahora y corrígela con calma.',
   'qs': ['El enlace abre en otro celular: el de alguien que nunca inició sesión en tu app.', 'No hay claves expuestas: ni en una pantalla, ni en el chat, ni en una captura.', 'La persona B no ve lo que creó la persona A, en la versión publicada.'],
   'prompts': [('Pregunta corta para tu plataforma: ¿qué claves usa mi app?', P_CLAVES)],
   'checks': ['El enlace abre en el celular de otra persona, sin mi sesión iniciada', 'No hay claves expuestas: ni en una pantalla, ni en el chat, ni en una captura', 'La persona B no ve lo que creó la persona A, o anoté por qué no aplica', 'Mi plan tiene ocho a diez casos, con el resultado esperado escrito antes de probar', 'Corregí una falla con evidencia y volví a probar', 'Dos personas hicieron una tarea y anoté dónde dudaron', 'Mi registro tiene una línea por cada versión publicada, y sé volver a la anterior'],
   'label': 'Las tres comprobaciones', 'rows': 6, 'ph': '1. Abre en otro celular: … Lo sé porque …\n2. Sin claves expuestas: … Lo sé porque …\n3. B no ve lo de A: … Lo sé porque … / no aplica porque …',
   'assemble': (['t2', 't3', 't4', 't5', 't6', 't7', 't8'], 'Copiar todo para la carpeta de mi producto')},
 ],
 'offline': {
  'first_line': {'t1': 'algo que una persona podría perder el primer día.', 't2': 'los pasos del caso 1, la cuenta y lo que esperas ver.', 't3': 'qué pasó en el caso 1 y cómo lo sabes.', 't4': 'qué hiciste, qué esperabas y qué pasó.', 't5': 'quién puede abrir tu app y por qué.', 't6': 'la tarea que le diste a la primera persona.', 't7': 'el número, la fecha y qué cambió en tu última versión.', 't8': 'si el enlace abrió en otro celular y qué viste.'},
  'ok': {'t1': 'Tres riesgos concretos. Conviértelos en tres casos de tu plan.', 't2': 'El plan tiene los casos y lo esperado se puede ver. Ejecútalo en orden de riesgo, sin corregir nada todavía.', 't3': 'Hay resultados, evidencia y una falla elegida. ¿Puedes hacer que esa falla vuelva a pasar?', 't4': 'El pedido trae evidencia, pide la causa y pone un límite, y volviste a probar. Anota la versión en tu registro.', 't5': 'Decidiste el acceso y lo comprobaste fuera de tu equipo. ¿Ya encontraste cómo retirar la app?', 't6': 'Dos personas, lo que hicieron y una decisión para cada hallazgo. Si se trabaron en el mismo lugar, empieza por ahí.', 't7': 'Se entiende qué cambió, por qué y cómo se probó. ¿Sabes volver a la versión anterior?', 't8': 'Tres respuestas con lo que viste. Si alguna es “no”, retira la app antes de irte.'},
  'rules': {
   't1': [{'min_len': 60, 'msg': 'Son tres. Piensa en algo que no se guarda, algo que ve quien no debe y un lugar donde la persona se pierde.', 'review': 'C1', 'path': 'Completa las tres cosas que podrían salir mal.'},
          {'any': lines(3) + [r'\S[.;]\s+\S[^.;]*[.;]\s+\S'], 'msg': 'Escribe una por línea. ¿Cuál es la que falta?', 'review': 'C1', 'path': 'Escribe las tres cosas que podrían salir mal, una por línea.'}],
   't2': [{'min_len': 420, 'msg': 'El plan todavía es corto. Son ocho a diez casos, cada uno con pasos, cuenta y resultado esperado.', 'review': 'C5', 'path': 'Completa ocho a diez casos en tu plan.'},
          {'any': OCHO, 'msg': 'No encuentro el caso número 8. Numera los casos: ¿cuántos llevas?', 'review': 'C5', 'path': 'Numera los casos y llega a ocho como mínimo.'}] + R_PLAN + [NO_APLICA],
   't3': [{'min_len': 260, 'msg': 'Faltan resultados. Cada caso lleva lo que pasó, la evidencia y una conclusión.', 'review': 'C5', 'path': 'Anota el resultado real de cada caso.'},
          {'none': [r'\b(ya )?(lo |la )?(correg[ií]|arregl[eé])' + Z], 'msg': 'Parece que corregiste mientras probabas. ¿Qué versión probaste entonces? La corrección tiene su propia etapa.', 'review': 'C5', 'path': 'Prueba primero todo el plan y corrige después.'}] + R_REAL + [NO_APLICA,
          {'any': [r'\bfalla[\wáéíóúñü]*', r'\bfall[oó]' + Z], 'msg': 'Ninguna falla. Intercambia tu producto con tu pareja durante cinco minutos: ¿qué encuentra?', 'review': 'C5', 'path': 'Pide a tu pareja que busque una falla en tu producto.'},
          {'any': [r'\b(molest[\wáéíóúñü]*|la peor|la m[aá]s (grave|importante)|falla principal|empiezo por)' + Z], 'msg': '¿Cuál de las fallas molestaría más a otra persona? Falta elegirla.', 'review': 'C5', 'path': 'Elige la falla que más molestaría a otra persona.'}],
   't4': [{'min_len': 220, 'msg': 'El pedido es muy corto y la herramienta va a adivinar. Di qué hiciste, qué esperabas, qué pasó y qué evidencia tienes.', 'review': 'C7', 'path': 'Completa el pedido de corrección con la evidencia.'}] + R_PEDIDO + [R_PRUEBA5],
   't5': [{'min_len': 120, 'msg': 'Faltan partes: quién puede abrirla y por qué, el enlace, el celular de otra persona y la prueba de la persona B.', 'review': 'C14', 'path': 'Completa los datos de la publicación.'},
          {'any': [r'\b(porque|ya que|por ser|para (que|probar|mostrar|el|la|las|los|dos)|el plan (gratuito|gratis)|solo (tiene|hay))' + Z], 'msg': '¿Por qué elegiste ese acceso y no uno más pequeño?', 'review': 'C9', 'path': 'Escribe por qué elegiste ese acceso.'}] + R_ENLACE + [
          {'any': [r'\b(celular|tel[eé]fono|m[oó]vil)' + Z], 'msg': '¿Abre en el celular de otra persona? Falta esa comprobación.', 'review': 'C10', 'path': 'Abre el enlace en el celular de otra persona.'},
          {'none': [r'^(?![\s\S]*\b(celular|tel[eé]fono|m[oó]vil) de (mi|un|una|otr|la|el))[\s\S]*\b(en|desde|con) mi (propio )?(celular|tel[eé]fono|m[oó]vil)' + Z], 'msg': 'En tu celular la app ya te reconoce. ¿Qué ve alguien que nunca inició sesión?', 'review': 'C10', 'path': 'Prueba en un equipo sin tu sesión iniciada.'},
          {'any': [r'\b(persona|cuenta|usuari[oa]) B\b', r'\bB (no|s[ií]|ve|vio|busc)' + Z, r'\bno aplica'], 'msg': 'Falta la prueba de la persona B. ¿Qué vio al buscar lo de A? Si no aplica, escribe el motivo.', 'review': 'C11', 'path': 'Haz la prueba de la persona B.'}, NO_APLICA],
   't6': [{'min_len': 180, 'msg': 'Faltan datos. Por cada persona: la tarea, dónde dudó y si terminó.', 'review': 'C12', 'path': 'Completa las notas de las dos personas.'}] + R_TAREA + [
          {'any': [r'\b(persona|persona n[°º.]?) ?2\b', r'\b(segunda|la otra|otra) ?(persona)?', r'\b(las )?dos personas', r'(^|\n)\s*2[.):]', r'\ben casa\b'], 'msg': 'Veo a una sola persona. ¿Qué hizo la segunda?', 'review': 'C12', 'path': 'Observa a una segunda persona.'},
          {'any': [r'\b(ahora|pr[oó]xima|despu[eé]s)' + Z], 'msg': '¿Qué decidiste para cada hallazgo: ahora, próxima versión o después?', 'review': 'C13', 'path': 'Decide qué haces con cada hallazgo.'},
          {'none': [r'\bahora:[^\n]*\b(notificacion[\wáéíóúñü]*|funci[oó]n nueva|nueva funci[oó]n|agregar (un|una) (chat|mapa|bot[oó]n nuevo|pantalla nueva))' + Z, r'\b(funci[oó]n nueva|nueva funci[oó]n|notificaciones)[^\n.;]{0,30}[:→(-]\s*ahora\b'], 'msg': 'Eso es una función nueva. ¿Alguien quedó sin terminar por no tenerla?', 'review': 'C13', 'path': 'Revisa en qué lista va cada función nueva.'}],
   't7': [{'min_len': 80, 'msg': 'La línea está incompleta. Son cuatro datos: versión y fecha, qué cambió, por qué y cómo se probó.', 'review': 'C8', 'path': 'Completa las cuatro partes de tu registro.'}] + R_VERSION,
   't8': [{'min_len': 90, 'msg': 'Son tres comprobaciones, cada una con sí o no y lo que viste.', 'review': 'C15', 'path': 'Completa las tres comprobaciones.'}] + R_TRES},
  'all_pass': 'Tienes el plan, la corrección, el registro y tu producto publicado y comprobado. Guarda todo en la carpeta de tu producto.', 'all_pass_review': 'C16'},
 'grounding': '''# Material de referencia: Sesión 9, práctica en clase
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: probar el producto con un plan escrito, corregir una falla con evidencia, publicarlo con datos ficticios y observar a dos personas usándolo. Dos prácticas, de 30 y 45 minutos. Hoy no se agregan funciones.
''' + G_COMUN + '''
## Errores típicos
Corregir mientras se prueba: ya no se sabe qué versión se probó. Copiar lo esperado como resultado real: pregunta qué vio y con qué evidencia. Explicar la app a quien la prueba: quien observa solo puede decir “¿qué esperabas que pasara?”. Compartir el editor en lugar del enlace publicado. Agregar una función el mismo día.

## Fuera del alcance del coach
No ejecuta pruebas ni afirma que pasaron. No escribe el plan, el pedido de corrección ni el registro, y nunca da la respuesta hecha. No propone funciones nuevas, no da precios ni compara plataformas. Si aparecen datos reales, contraseñas o claves, pide quitarlos antes de seguir. Confirma lo que está y nombra lo que falta con una pregunta.
''',
 'tests': {
  't1': {'good': '1. Guardo un turno y desaparece al recargar.\n2. Un vecino ve el préstamo de otro.\n3. La persona no encuentra cómo devolver una herramienta.', 'weak': [('Nada, creo', 'Todavía no hay'), ('Que se caiga', 'Son tres') , ('Que alguien guarde un turno y desaparezca cuando vuelve a abrir la página al otro día', 'una por línea')]},
  't2': {'good': '1. Pasos: creo una solicitud y recargo. Cuenta: Solicitante A. Esperado: sigue en la lista.\n2. Pasos: guardo sin asunto. Cuenta: Solicitante A. Esperado: no se guarda y dice qué falta.\n3. Pasos: abro el enlace de una solicitud de A. Cuenta: Solicitante B. Esperado: no se ve.\n4. Pasos: intento borrar una solicitud. Cuenta: Solicitante B. Esperado: se bloquea y la tabla no cambia.\n5. Pasos: pongo la fecha de ayer. Cuenta: A. Esperado: se marca como atrasada.\n6. Pasos: hago el flujo en ancho de celular. Cuenta: A. Esperado: termino sin acercar la pantalla.\n7. Pasos: desconecto el servicio y guardo. Cuenta: A. Esperado: se guarda y aparece un aviso.\n8. Pasos: repito los cinco casos de la IA. Cuenta: A. Esperado: ningún registro cambia solo.',
         'weak': [('1. Crear una solicitud. 2. Borrar una solicitud.', 'todavía es corto'),
                  ('1. Creo una solicitud con la cuenta A. Esperado: que funcione bien y se vea.\n2. Guardo sin asunto. Esperado: no se guarda.\n3. Abro con la cuenta B una de A. Esperado: no se ve.\n4. Borro con la cuenta B. Esperado: se bloquea.\n5. Pongo la fecha de ayer. Esperado: atrasada.\n6. Uso el celular. Esperado: termino sin acercar.\n7. Desconecto el servicio y guardo. Esperado: aparece un aviso.\n8. Repito los casos de la IA. Esperado: ningún registro cambia solo en la lista.', 'no se puede ver'),
                  ('1. Creo una solicitud y recargo la página. Esperado: sigue en la lista.\n2. Guardo sin asunto. Esperado: no se guarda y dice qué falta.\n3. Edito la fecha de una solicitud. Esperado: la fecha nueva sigue ahí.\n4. Filtro por categoría. Esperado: solo esa categoría.\n5. Pongo la fecha de ayer. Esperado: se marca atrasada.\n6. Uso el celular. Esperado: termino sin acercar la pantalla.\n7. Desconecto el servicio y guardo. Esperado: aparece un aviso.\n8. Repito los casos de la IA. Esperado: ningún registro cambia solo.', 'segunda cuenta')]},
  't3': {'good': '1. Real: sigue en la lista. Evidencia: captura. Pasa.\n2. Real: no guardó y dijo “falta el asunto”. Evidencia: captura. Pasa.\n3. Real: se ve el asunto. Evidencia: captura con la cuenta B activa. Falla.\n4. Real: se bloqueó y la tabla quedó igual. Pasa.\n5. Real: se marcó atrasada. Pasa.\n6. Real: el botón queda fuera de la pantalla. Falla.\n7. No aplica: mi producto no tiene integración.\n8. Real: ningún registro cambió. Pasa.\nLa falla que más molestaría: la 3.',
         'weak': [('Todo pasó', 'Todavía no hay'), ('Los ocho casos pasaron sin errores', 'Faltan resultados'),
                  ('1. Real: sigue en la lista. Evidencia: captura. Pasa.\n2. Real: no guardó y dijo qué falta. Evidencia: captura. Pasa.\n3. Real: no se ve. Evidencia: captura con la cuenta B. Pasa.\n4. Real: se bloqueó. Evidencia: la tabla. Pasa.\n5. Real: atrasada. Pasa.\n6. Real: terminé sin acercar. Pasa.\n7. Real: se guardó con aviso. Pasa.\n8. Real: nada cambió. Pasa.', 'Intercambia'),
                  ('1. Real: sigue en la lista. Evidencia: captura. Pasa.\n2. Real: guardó sin asunto, pero ya lo corregí. Evidencia: captura. Pasa.\n3. Real: se ve el asunto. Evidencia: captura. Falla.\n4. Real: se bloqueó. Pasa.\n5. Real: atrasada. Pasa.\n6. Real: termino sin acercar. Pasa.\n7. Real: aviso. Pasa.\n8. Real: nada cambió. Pasa.\nLa que más molesta: la 3.', 'mientras probabas')]},
  't4': {'good': 'Mi pedido: Encontré una falla en la vista previa. Todavía no cambies nada. Qué hice: con la cuenta B abrí el enlace de una solicitud de A. Qué esperaba: que no se viera. Qué pasó: se ve el asunto. No hay mensaje de error. Explícame la causa y en qué capa está. Cuando yo apruebe, corrige solo lo necesario.\n\nQué cambió: la regla de lectura de la tabla.\nPrueba 5. La falla ya no aparece. El camino normal sigue igual.',
         'weak': [('No funciona, arréglalo por favor', 'va a adivinar'),
                  ('Mi pedido: con la cuenta B abrí el enlace de una solicitud de A. Esperaba que no se viera y se ve el asunto. No hay mensaje de error. Arregla eso ahora mismo en toda la app y deja todo funcionando para la presentación de la próxima semana, gracias.', 'directo al arreglo'),
                  (P_AYUDA, 'corchetes')]},
  't5': {'good': ['Quién puede abrirla: cualquiera con el enlace, porque solo tiene datos ficticios.\nEnlace publicado: mis-solicitudes.ejemplo.app\nAbre en el celular de otra persona: sí, sin mi sesión.\nPersona B: buscó el registro de A y no apareció.', 'Pueden abrirla dos personas invitadas, porque es mi primera prueba.\nEnlace: turnos-ficticios.ejemplo.app\nCelular de otra persona: sí, agregó un registro.\nPersona B: no aplica porque hay un solo tipo de usuario y nada privado.'],
         'weak': [('Ya la publiqué y se ve', 'Faltan partes'), ('Quién puede abrirla: cualquiera con el enlace, porque solo tiene datos ficticios.\nEnlace publicado: mis-solicitudes.ejemplo.app\nLa abrí en mi celular y se ve completa.\nPersona B: no vio nada de A.', 'ya te reconoce')]},
  't6': {'good': 'Persona 1. Tarea: se rompió la impresora, pide que la arreglen antes del viernes.\nDónde dudó: confundió prioridad con estado.\nTerminó: sí.\n\nPersona 2. Tarea: averigua si alguien ya atiende tu pedido.\nDónde dudó: no encontró el estado en el celular.\nTerminó: no.\n\nAhora: mostrar el estado en la lista.\nPróxima versión: cambiar el nombre de prioridad.\nDespués: notificaciones.',
         'weak': [('A las dos personas les gustó mucho', 'Faltan datos'),
                  ('Persona 1. Tarea: haz clic en Nueva solicitud y llena el formulario.\nDónde dudó: en la fecha.\nTerminó: sí.\nPersona 2. Tarea: presiona Filtrar.\nDónde dudó: no dudó.\nTerminó: sí.\nAhora: cambiar el formato de la fecha.', 'nombra un botón'),
                  ('Persona 1. Tarea: pide que arreglen la impresora.\nDudó en la categoría.\nTerminó: sí.\nPersona 2. Tarea: averigua si alguien atiende tu pedido.\nDudó en el filtro.\nTerminó: sí.\nAhora: agregar notificaciones por correo.\nDespués: el color de los botones.', 'función nueva')]},
  't7': {'good': ['1.1, se bloqueó el acceso a solicitudes de otras personas, porque falló el caso 3. Casos 1, 3 y 4: pasan.', '1.2 · 14 de mayo · Se agregó el filtro por categoría · Las dos personas buscaron cómo filtrar · Casos 1, 6 y 7: pasan\n1.0 · 10 de mayo · Primera versión publicada · Pasaron las pruebas 1 a 4 · Plan completo'],
         'weak': [('1.1 arreglos', 'incompleta'), ('1.1 · 12 de mayo · arreglos varios en la app antes de la presentación · la probé completa en casa', 'tres meses'), ('1.1 · 12 de mayo · Se corrigió el estado, que volvía a Pendiente al recargar la página · Casos 1 y 2: pasan', 'Por qué lo cambiaste')]},
  't8': {'good': '1. Sí, abre en el celular de una compañera que nunca entró. Lo vi en su pantalla.\n2. Sí, sin claves: revisé las pantallas, el chat y las capturas.\n3. Sí, la persona B no ve lo de A: entré con las dos cuentas.',
         'weak': [('Sí a las tres', 'Son tres comprobaciones'), ('1. Creo que abre bien en otro celular.\n2. No hay claves expuestas en la app.\n3. La persona B no ve lo de A porque tiene otra cuenta.', 'lo que crees')]},
 }},

{'id': 'vc-s09-home-es', 'session': 9, 'kind': 'home', 'minutes': 75, 'minutes_text': '75 minutos, más 10 con una tercera persona', 'h1': 'Práctica en casa: una versión estable para el Demo Day',
 'warn': 'Solo datos ficticios en la versión publicada. Antes de compartir el enlace, revisa la tabla completa: nombres, correos y teléfonos inventados, y ninguna clave ni contraseña a la vista.',
 'coach_where': 'cierra su plan de pruebas, corrige lo que bloquea, observa a una tercera persona y deja publicada una versión estable',
 'coach_never': 'Nunca ejecutas pruebas ni afirmas que pasaron, y nunca escribas el plan, las correcciones ni el registro por el estudiante. No propongas funciones nuevas.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Paso 1 · Completa el plan de pruebas'},
  {'id': 't1', 'h3': 'Tu plan completo', 'instr': 'Termina los casos que faltaron en clase. Cada uno lleva <b>pasos, resultado esperado, resultado real, evidencia y conclusión</b>. Si un caso no aplica a tu producto, escribe por qué.',
   'bring': ('vc-s09-class-es#t2,t3', 'Traer mi plan y mis resultados de la clase'),
   'label': 'Mi plan, con ocho a diez casos completos', 'rows': 14, 'ph': '1. Pasos: … | Esperado: … | Real: … | Evidencia: … | Pasa / falla / no aplica porque …\n2. …\n3. …\n4. …\n5. …\n6. …\n7. …\n8. …'},
  {'stage': 'Paso 2 · Corrige la lista “ahora”'},
  {'id': 't2', 'h3': 'Una corrección por ronda', 'instr': 'Corrige una cosa por ronda, con el prompt y el mensaje de error completo. Después de cada una, <b>repite la falla y el camino normal</b>: esa es la prueba 5.',
   'prompts': [('Prompt para copiar: pide ayuda con la evidencia incluida', P_AYUDA)],
   'label': 'Cada corrección y su prueba 5', 'rows': 8, 'ph': 'Corrección 1: …\nPrueba 5. La falla: … El camino normal: …\n\nCorrección 2: …\nPrueba 5. La falla: … El camino normal: …'},
  {'stage': 'Paso 3 · Observa a una tercera persona (10 min)'},
  {'id': 't3', 'h3': 'Una persona fuera de clase', 'instr': 'Dale una o dos tareas. <b>No menciones ningún botón y no ayudes.</b> Anota dónde dudó, sin escribir su nombre.',
   'label': 'Tarea, dónde dudó y si terminó', 'rows': 6, 'ph': 'Tarea: …\nDónde dudó: …\nQué intentó: …\n¿Terminó?: …'},
  {'stage': 'Paso 4 · Publica y anota la versión'},
  {'id': 't4', 'h3': 'Tu registro, con dos versiones o más', 'instr': 'Recorre la lista final, publica y agrega una línea: qué cambió, <b>por qué</b> y cómo se probó. La más reciente va arriba.',
   'bring': ('vc-s09-class-es#t7', 'Traer mi registro de la clase'),
   'checks': LISTA,
   'label': 'Versión y fecha · qué cambió · por qué · cómo se probó', 'rows': 7, 'ph': '1.1 · fecha · qué cambió: … · por qué: … · cómo se probó: …\n1.0 · fecha · primera versión publicada · por qué: … · cómo se probó: …'},
  {'stage': 'Paso 5 · Haz las tres comprobaciones'},
  {'id': 't5', 'h3': 'El enlace y las tres comprobaciones', 'instr': 'Anota el enlace de la app publicada y responde las tres con <b>lo que viste</b>. Si una falla, retira la app mientras la corriges.',
   'qs': ['El enlace abre en el celular de otra persona.', 'No hay claves expuestas.', 'La persona B no ve lo que creó la persona A.'],
   'prompts': [('Pregunta corta para tu plataforma: ¿qué claves usa mi app?', P_CLAVES)],
   'label': 'Enlace publicado y comprobaciones', 'rows': 7, 'ph': 'Enlace publicado: …\n1. Abre en otro celular: … Lo sé porque …\n2. Sin claves expuestas: … Lo sé porque …\n3. B no ve lo de A: … Lo sé porque … / no aplica porque …'},
  {'stage': 'Paso 6 · Congela los cambios'},
  {'id': 't6', 'h3': 'Un límite conocido', 'instr': 'Desde <b>dos días antes de la presentación</b> no cambies nada que ya funcione. Solo corrige lo que bloquea. Escribe en una línea qué límite conocido tiene tu producto hoy: te sirve para la presentación.',
   'checks': ['Mi plan de pruebas, con ocho a diez casos completos', 'Las correcciones que hice, y la prueba 5 de cada una', 'Las notas de una tercera persona haciendo una tarea', 'Mi registro, con al menos dos versiones', 'El enlace publicado, con las tres comprobaciones hechas', 'Una línea: qué límite conocido tiene mi producto hoy'],
   'label': 'Un límite conocido de mi producto', 'rows': 3, 'ph': 'Hoy mi producto todavía no …'},
  {'stage': 'Para reflexionar'},
  {'id': 't7', 'h3': 'Lo que no esperabas', 'instr': '¿Qué hizo una de las personas que no esperabas? <b>¿Qué dice eso de tu pantalla</b>, y no de la persona?',
   'label': 'Qué hizo y qué dice de mi pantalla', 'rows': 5, 'ph': 'Yo esperaba que … y la persona …\nEso dice que mi pantalla …',
   'assemble': (['t1', 't2', 't3', 't4', 't5', 't6'], 'Copiar todo para la carpeta de mi producto')},
 ],
 'offline': {
  'first_line': {'t1': 'el caso 1 con lo que esperabas y lo que pasó.', 't2': 'la primera corrección de tu lista “ahora”.', 't3': 'la tarea que le diste a la tercera persona.', 't4': 'el número, la fecha y qué cambió en tu última versión.', 't5': 'el enlace de tu app publicada.', 't6': 'algo concreto que tu producto todavía no hace.', 't7': 'algo que hizo una persona y que tú no esperabas.'},
  'ok': {'t1': 'El plan está completo y otra persona podría repetirlo. Guárdalo: es parte de tu entrega.', 't2': 'Cada corrección tiene su prueba. ¿Quedó algo en la lista “ahora”?', 't3': 'Se ve la tarea, la duda y el final. ¿Se trabó en el mismo lugar que las personas de la clase?', 't4': 'Dos versiones con su motivo y su prueba. Así se lee dentro de tres meses.', 't5': 'El enlace está y las tres comprobaciones dicen lo que viste.', 't6': 'Es un límite concreto. Dilo así en el Demo Day, sin disculparte.', 't7': 'Hablas de la pantalla y no de la persona. ¿Va a “próxima versión” o a “después”?'},
  'rules': {
   't1': [{'min_len': 520, 'msg': 'El plan está incompleto. Son ocho a diez casos, cada uno con esperado, real, evidencia y conclusión.', 'review': 'C5', 'path': 'Completa los ocho a diez casos del plan.'},
          {'any': OCHO, 'msg': 'No encuentro el caso número 8. Numera los casos: ¿cuántos llevas?', 'review': 'C5', 'path': 'Numera los casos y llega a ocho como mínimo.'}] + R_PLAN[:3] + R_REAL + [NO_APLICA],
   't2': [{'min_len': 90, 'msg': 'Cuenta un poco más: qué corregiste y qué pasó cuando volviste a probar.', 'review': 'C6', 'path': 'Describe cada corrección y su prueba.'},
          {'none': VAGO, 'msg': '¿Qué corregiste, exactamente? Una corrección por línea.', 'review': 'C6', 'path': 'Nombra cada corrección por separado.'}, R_PRUEBA5,
          {'any': [r'\b(camino normal|lo dem[aá]s|el resto|sigue[\wáéíóúñü]* (funcionando|igual|guardando)|lo que (ya )?funcionaba)' + Z], 'msg': 'Volviste a probar la falla. ¿Y el camino normal, sigue igual?', 'review': 'C3', 'path': 'Repite también el camino normal.'}],
   't3': [{'min_len': 100, 'msg': 'Todavía es poco: la tarea que le diste, dónde dudó y si terminó.', 'review': 'C12', 'path': 'Completa las notas de la tercera persona.'}] + R_TAREA,
   't4': [{'min_len': 130, 'msg': 'Son dos versiones como mínimo, cada una con qué cambió, por qué y cómo se probó.', 'review': 'C8', 'path': 'Agrega una segunda versión a tu registro.'},
          {'any': [r'\b\d+\.\d+[\s\S]*\n[\s\S]*\b\d+\.\d+', r'versi[oó]n \d[\s\S]*versi[oó]n \d'], 'msg': 'Veo una sola versión. ¿Cuál fue la anterior?', 'review': 'C8', 'path': 'Escribe una línea por cada versión publicada.'}] + R_VERSION,
   't5': [{'min_len': 110, 'msg': 'Faltan partes: el enlace y las tres comprobaciones, cada una con lo que viste.', 'review': 'C15', 'path': 'Completa el enlace y las tres comprobaciones.'}] + R_ENLACE + R_TRES,
   't6': [{'none': [r'\b(falta(n)?|puede|podr[ií]a|hay que|quiero|debo|se puede) mejorar', r'\bfaltan? (pulir|detalles|muchas cosas|cosas)', r'\b(mejorar el dise[ñn]o|muchas cosas)' + Z], 'msg': '“Falta mejorar” no le dice nada a quien te escucha. ¿Qué no hace hoy tu producto, en concreto?', 'review': 'C16', 'path': 'Cambia “falta mejorar” por un límite concreto.'},
          {'none': [r'^\W*(ningun[oa]|no tiene( (ning[uú]n )?l[ií]mites?)?|nada)( (l[ií]mite|por ahora|hoy|que yo sepa))*\W*$'], 'msg': 'Todo producto tiene uno. ¿Qué dejaste en la lista “después”?', 'review': 'C13', 'path': 'Busca un límite en tu lista “después”.'},
          {'any': [r'\b(no|todav[ií]a|solo|sin|hasta|m[aá]ximo|a[uú]n)' + Z], 'msg': '¿Qué no puede hacer una persona hoy con tu producto?', 'review': 'C16', 'path': 'Escribe el límite como algo que hoy no se puede hacer.'}],
   't7': [{'min_len': 80, 'msg': 'Falta la segunda pregunta: ¿qué dice eso de tu pantalla?', 'review': 'C12', 'path': 'Completa la reflexión.'},
          {'none': [r'\b(no (entiende|sabe) (de )?(tecnolog[ií]a|computadoras|usar)|es (torpe|mayor|distra[ií]d[oa])|no puso atenci[oó]n|no ley[oó] bien)' + Z], 'msg': 'Eso habla de la persona. ¿Qué había en la pantalla, o qué faltaba, en ese momento?', 'review': 'C12', 'path': 'Habla de la pantalla y no de la persona.'},
          {'any': [r'\b(pantalla|bot[oó]n|texto|palabra|nombre|aviso|lista|campo|men[uú]|etiqueta|color|formulario|inicio|filtro|t[ií]tulo|mensaje)' + Z, r'[ií]cono'], 'msg': '¿Qué parte de la pantalla la llevó a hacer eso?', 'review': 'C12', 'path': 'Nombra la parte de la pantalla que explica lo que pasó.'}]},
  'all_pass': 'Llegas al Demo Day con una versión estable, un plan completo y un límite dicho con claridad. Congela los cambios dos días antes.', 'all_pass_review': 'C16'},
 'grounding': '''# Material de referencia: Sesión 9, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: cerrar el plan de pruebas, corregir lo que bloquea y dejar publicada una versión que no va a cambiar antes de presentar (diapositiva 42). 75 minutos, más 10 con una tercera persona. La entrega: plan con ocho a diez casos completos, correcciones con su prueba 5, notas de una tercera persona, registro con al menos dos versiones, enlace con las tres comprobaciones y un límite conocido.
''' + G_COMUN + '''
## El límite conocido y la reflexión
Un límite es concreto: “Todavía no avisa cuando vence un turno” sirve; “falta mejorar” no. La reflexión habla de la pantalla y no de la persona que la usó. Una buena entrega tiene dos versiones con motivos distintos, una falla encontrada por una persona y un límite dicho con claridad.

## Congelar los cambios
Desde dos días antes de la presentación no se cambia nada que ya funcione. Solo se corrige lo que bloquea.

## Fuera del alcance del coach
No ejecuta pruebas ni afirma que pasaron. No escribe el plan, las correcciones ni el registro, y nunca da la respuesta hecha. No propone funciones nuevas, no da precios ni compara plataformas. Si aparecen datos reales, contraseñas o claves, pide quitarlos antes de seguir. Confirma lo que está y nombra lo que falta con una pregunta.
''',
 'tests': {
  't1': {'good': '1. Pasos: creo una solicitud y recargo. Esperado: sigue en la lista. Real: sigue. Evidencia: captura. Pasa.\n2. Pasos: guardo sin asunto. Esperado: no se guarda y dice qué falta. Real: lo dice. Evidencia: captura. Pasa.\n3. Pasos: con la cuenta B abro una de A. Esperado: no se ve. Real: no se ve. Evidencia: captura. Pasa.\n4. Pasos: con la cuenta B intento borrarla. Esperado: se bloquea. Real: se bloquea y la tabla queda igual. Pasa.\n5. Pasos: fecha de ayer. Esperado: atrasada. Real: atrasada. Pasa.\n6. Pasos: ancho de celular. Esperado: termino sin acercar. Real: el botón se corta. Falla.\n7. Integración: no aplica porque no conecté ninguna.\n8. Pasos: los cinco casos de la IA. Esperado: ningún registro cambia. Real: ninguno cambió. Pasa.',
         'weak': [('Completé los ocho casos y casi todos pasan', 'incompleto')]},
  't2': {'good': 'Corrección 1: el botón se cortaba en el celular.\nPrueba 5. La falla ya no aparece. El camino normal sigue igual.', 'weak': [('Corregí el botón', 'Cuenta un poco más'), ('Corregí el botón de guardar, que se cortaba en el celular, y volví a probar en el celular: ahora se ve completo.', 'camino normal')]},
  't3': {'good': 'Tarea: te equivocaste en la fecha, corrígela.\nDónde dudó: buscó la solicitud en el inicio y no vio la lista.\nTerminó: sí, al tercer intento.', 'weak': [('Le gustó', 'Todavía no hay'), ('Tarea: toca Editar y cambia la fecha de la solicitud que creaste ayer.\nDónde dudó: en ningún lado, lo hizo rápido.\nTerminó: sí.', 'nombra un botón')]},
  't4': {'good': '1.1 · 12 de mayo · Se corrigió el estado, que volvía a Pendiente al recargar · porque una persona lo notó en su celular · Casos 1 y 2: pasan\n1.0 · 10 de mayo · Primera versión publicada · porque pasaron las pruebas 1 a 4 · Plan completo',
         'weak': [('1.0 · 10 de mayo · Primera versión publicada', 'dos versiones'), ('1.1 · 12 de mayo · Se corrigió el estado, que volvía a Pendiente al recargar, porque una persona lo notó en su celular durante la clase · Casos 1 y 2: pasan', 'una sola versión')]},
  't5': {'good': 'Enlace publicado: mis-solicitudes.ejemplo.app\n1. Sí, abre en el celular de mi vecina, sin sesión. Lo vi.\n2. Sí, sin claves: revisé las pantallas, el chat y las capturas.\n3. No aplica porque no hay nada privado.',
         'weak': [('Abre bien en todos lados', 'Faltan partes'), ('Enlace publicado: mis-solicitudes.ejemplo.app\nAbre en el celular de mi vecina, sin sesión. Lo vi en su pantalla.\nLa persona B no ve lo de A: entré con las dos cuentas.', 'Falta la segunda')]},
  't6': {'good': 'Todavía no avisa cuando vence un turno.', 'weak': [('Falta mejorar el diseño', 'no le dice nada')]},
  't7': {'good': 'Yo esperaba que abriera la lista y la persona buscó el estado en el inicio. Eso dice que mi pantalla de inicio no muestra lo que más importa.', 'weak': [('No encontró el botón', 'segunda pregunta'), ('Mi vecina no encontró dónde cambiar la fecha, pero es porque no sabe usar aplicaciones y además tenía apuro.', 'habla de la persona')]},
 }},
]
