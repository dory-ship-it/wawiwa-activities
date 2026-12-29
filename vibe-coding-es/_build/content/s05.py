# -*- coding: utf-8 -*-
"""Session 5. Sources: the material document (session 5), the deck VC-S05 and the Rise lessons of the session.
Legal-adjacent: nothing here states a law. The coach never gives legal advice."""
from rx import *

P_MATRIZ = '''Aplica esta política de permisos en mi app. Primero muéstrame el plan y espera mi confirmación.

Roles: [tus roles]. Si la app todavía no tiene inicio de sesión, agrégalo. Mi cuenta es la administradora. Una cuenta nueva empieza sin permisos hasta que se le asigna un rol.

Matriz: [pega tu tabla con acción, rol y alcance]. Todo lo que no aparece queda bloqueado.

Regla adicional: un [rol] puede [acción] un [registro] solo si [condición].

Aplica cada regla en los datos o en el servidor, no solo ocultando botones. Incluye la búsqueda, los archivos y la exportación, si ya existen. No agregues funciones nuevas.

Al terminar dime qué cambió, dónde se aplica cada regla y qué no pudiste verificar.'''
P_AUDITA = '''Audita los permisos de esta app. No cambies nada.

Compara el estado real con esta matriz: [pega tu matriz] y con esta regla: [tu regla ABAC].

Revisa enlaces directos, registros de otras personas, eliminar, exportar, archivos y cambios de rol.

No concluyas que un botón oculto prueba que el permiso se aplica.

Si no puedes comprobar algo, escribe “no verificado”.

Entrega una tabla: rol, acción, permiso esperado, evidencia, riesgo y recomendación. Detente ahí.'''
P_AVISO = '''Redacta un aviso de privacidad breve para mi app: [tu idea en una oración]. Máximo 150 palabras, en segunda persona y sin lenguaje legal.

Esta es mi tabla: [campo, para qué, quién lo ve, cuánto tiempo]. Mis proveedores: [plataforma y servicios].

Usa seis partes: quién responde, qué guardo, para qué, quién más trata los datos, cuánto tiempo y qué puede pedir la persona.

No inventes. Si falta un dato, escribe “por decidir”. No afirmes que cumplo una ley ni prometas medidas que no te confirmé.

Al final escribe tres preguntas que me haría alguien después de leerlo.'''
P_PLANTILLA = '''Quién responde. [Nombre de la app]. Escríbeme a [correo de contacto].

Qué guardo. Tu nombre, tu correo y las solicitudes que creas.

Para qué. Para registrar tu solicitud, asignarla y avisarte cuando cambia.

Quién más los trata. [Tu plataforma], donde vive la app. No vendo tus datos.

Cuánto tiempo. Borro las solicitudes a los seis meses de completadas, y tu cuenta cuando lo pidas.

Qué puedes pedir. Ver, corregir, borrar o recibir una copia de tus datos. Respondo en 30 días como máximo.

Plantilla para aprender. Antes de usar datos reales, la revisa una persona especialista.'''

MAP = {'C1': 'Sesión 5 · El permiso va en el rol, no en la persona (diapositiva 7)', 'C2': 'Sesión 5 · La matriz de permisos (diapositiva 8)',
       'C3': 'Sesión 5 · Da lo mínimo, y lo que no está escrito queda bloqueado (diapositiva 9)', 'C4': 'Sesión 5 · Una regla ABAC cabe en una oración (diapositivas 14 a 17)',
       'C5': 'Sesión 5 · Un botón que no aparece no es una acción bloqueada (diapositivas 10 y 11)', 'C6': 'Sesión 5 · La misma solicitud, dos cuentas (diapositivas 20 a 22)',
       'C7': 'Sesión 5 · Cuatro niveles para cualquier campo (diapositivas 25 y 26)', 'C8': 'Sesión 5 · Cuatro preguntas por cada campo (diapositiva 37)',
       'C9': 'Sesión 5 · Un aviso de privacidad breve, en seis partes (diapositivas 38 y 39)', 'C10': 'Sesión 5 · Cuatro pedidos que tu producto tiene que poder cumplir (diapositiva 31)',
       'C11': 'Sesión 5 · Completa las cuatro piezas en tu carpeta (diapositiva 42)'}

L = '[a-záéíóúñü]*'
PLAZO = [r'\b(\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|treinta|noventa)\s+(horas?|d[ií]as?|semanas?|mes(es)?|a[ñn]os?)' + Z]
R_MATRIZ = [
    {'min_len': 170, 'msg': 'Faltan filas. Son seis: ver, crear, editar, eliminar, exportar y administrar usuarios.', 'review': 'C2', 'path': 'Completa las seis filas de la matriz.'},
    {'any': [r'\bexport' + L], 'msg': 'Falta la fila Exportar. Si alguien ve diez registros en la pantalla, ¿cuántos deberían salir en el archivo?', 'review': 'C2', 'path': 'Decide quién puede exportar y qué registros.'},
    {'any': [r'\b(elimin|borr)' + L], 'msg': 'Falta la fila Eliminar. ¿Quién puede y sobre qué registros?', 'review': 'C2', 'path': 'Decide quién puede eliminar.'},
    {'any': [r'\badministr' + L + r' (los |las )?(usuari[oa]s|cuentas)' + Z], 'msg': 'Falta la fila Administrar usuarios. ¿Quién da y quita los roles?', 'review': 'C2', 'path': 'Decide quién administra usuarios.'},
    {'none': [r'\b(ver|editar|eliminar|exportar)\b[^\n]*\bs[ií]\s*(?=[|;.\n]|$)'], 'msg': 'Hay una celda que dice “sí” y nada más. ¿Sobre los registros de quién?', 'review': 'C2', 'path': 'Agrega el alcance a cada celda que dice “sí”.'},
    {'none': [r'\b(puede|hace|permiso para) (hacer )?(de )?todo' + Z + r'(?![^\n]{0,80}\b(porque|ya que|raz[oó]n|para))'], 'msg': 'Un rol puede hacer todo y no dice por qué. ¿Qué tarea suya lo necesita?', 'review': 'C3', 'path': 'Justifica el rol que puede todo, o quítale permisos.'},
]
R_ABAC = [
    {'min_len': 45, 'msg': 'La regla está incompleta. Son cuatro piezas: un rol, una acción, un registro y una condición.', 'review': 'C4', 'path': 'Completa las cuatro piezas de la regla ABAC.'},
    {'any': [r'\b(solo|s[oó]lo|[uú]nicamente|siempre) (si|cuando|que|mientras)' + Z], 'msg': 'Por ahora la regla solo repite el rol. ¿Qué condición tiene que cumplirse además?', 'review': 'C4', 'path': 'Agrega “solo si” y una condición a tu regla.'},
    {'none': [r'\b(de confianza|confiables?|buena persona|si lo merece|si hace falta|si es necesario|si corresponde|con buena intenci[oó]n)' + Z], 'msg': 'Esa condición es una opinión y el sistema no la puede leer. ¿En qué campo se comprueba?', 'review': 'C4', 'path': 'Cambia la condición por una que se lea en un campo.'},
    {'any': [r'\b(campos?|se lee|columna|atributo)' + Z], 'msg': '¿En qué campo se lee la condición? Si el campo no existe, se agrega o se cambia la regla.', 'review': 'C4', 'path': 'Anota el campo donde se lee la condición.'},
]
R_PRUEBAS = [
    {'min_len': 150, 'msg': 'Faltan datos. Cada prueba lleva cuenta, acción, lo esperado, lo real y la evidencia.', 'review': 'C6', 'path': 'Completa el registro de pruebas.'},
    {'any': lines(3), 'msg': 'Son tres pruebas como mínimo, una por línea.', 'review': 'C6', 'path': 'Anota tres pruebas, una por línea.'},
    {'any': [r'\breal' + Z, r'(?:[^|\n]+\|){3,}\s*[^|\s]', r'\b(pas[oó]|result[oó]|vi que|apareci[oó]|sali[oó]|mensaje|fall[aoó]|se guard[oó])' + Z], 'msg': 'Falta el resultado real. ¿Qué pasó en la pantalla cuando lo intentaste?', 'review': 'C6', 'path': 'Escribe qué pasó de verdad en cada prueba.'},
    {'none': [r'^(?![\s\S]*(solo interfaz|enlace|mensaje|sin permiso|sin acceso|sin datos))[\s\S]*bot[oó]n'], 'msg': 'Que el botón no aparezca no prueba que la acción esté bloqueada. ¿Qué pasó al abrir el enlace directo? Si solo viste la pantalla, marca “solo interfaz”.', 'review': 'C5', 'path': 'Prueba con el enlace directo, no solo con el botón.'},
    {'any': [r'\bpermitid[oa]s?' + Z, r'\bse (ve|ven|abre|guarda|guard[oó]|vieron|abri[oó])' + Z, r'\b(funcion|pudo|puede ver|sigue igual|sin cambios)' + L], 'msg': 'Todas tus pruebas son de algo prohibido. ¿Qué acción permitida probaste? Un sistema que bloquea todo tampoco funciona.', 'review': 'C6', 'path': 'Agrega la prueba de una acción permitida.'},
]
R_CAMPOS = [
    {'min_len': 150, 'msg': 'Faltan campos o columnas. Cada campo lleva nivel, para qué lo pides y quién lo ve.', 'review': 'C7', 'path': 'Completa la tabla de campos.'},
    {'any': [r'\b(p[uú]blic[oa]|intern[oa]|confidencial(es)?|restringid[oa])' + Z], 'msg': 'Falta el nivel. ¿Cada campo es de información pública, interna, confidencial o restringida?', 'review': 'C7', 'path': 'Ponle un nivel a cada campo.'},
    {'none': [r'(^|\n)[^\n]*\b(correo|tel[eé]fono|direcci[oó]n)\b[^\n]*\|\s*(interna|p[uú]blica)' + Z], 'msg': 'Hay un correo, un teléfono o una dirección con un nivel bajo. ¿Ese dato identifica a una persona?', 'review': 'C7', 'path': 'Revisa el nivel de los campos que identifican a una persona.'},
    {'none': [r'^(?![\s\S]*(confidencial|restringid))[\s\S]*intern'], 'msg': 'Todo quedó como interna. ¿Qué pasa con el correo, el teléfono y lo que la gente escribe en los campos de texto libre?', 'review': 'C7', 'path': 'Busca los campos que identifican a una persona y revisa su nivel.'},
    {'none': [r'\b(por si acaso|puede servir|podr[ií]a servir|alg[uú]n d[ií]a|por las dudas)' + Z], 'msg': '“Por si acaso” no es una razón. ¿Qué pantalla usa ese campo?', 'review': 'C8', 'path': 'Escribe una razón concreta por campo, o elimínalo.'},
]
R_PLAZO = [
    {'none': [r'\b(un tiempo|lo necesario|(el|un) tiempo (necesario|razonable|prudente)|para siempre|indefinidamente)' + Z], 'msg': 'Ese plazo no se puede comprobar. ¿Cuántos días, meses o años son?', 'review': 'C8', 'path': 'Cambia el plazo vago por un número.'},
    {'any': PLAZO, 'msg': 'Falta un plazo con número. ¿Cuánto tiempo guardas cada tipo de dato?', 'review': 'C8', 'path': 'Escribe un plazo con número para cada tipo de dato.'},
]
R_AVISO = [
    {'min_len': 260, 'msg': 'El aviso es muy corto. Son seis partes: quién responde, qué guardo, para qué, quién más trata los datos, cuánto tiempo y qué puede pedir la persona.', 'review': 'C9', 'path': 'Completa las seis partes del aviso.'},
    {'none': [r'^\s*(?:\S+\s+){150}\S'], 'msg': 'El aviso pasa de 150 palabras. ¿Qué frase no le sirve a quien lo lee?', 'review': 'C9', 'path': 'Acorta el aviso a 150 palabras como máximo.'},
    {'none': [r'\b(cifr(a|ad|am|o)' + L + r'|encript' + L + r'|totalmente segur[oa]s?|100 ?% segur[oa]s?|nunca se filtra' + L + r')', r'\bcumpl' + L + r' (con )?(la|las|el|todas las|toda la) (ley|leyes|normativa|normas|reglamento|gdpr|rgpd|ccpa)' + Z, r'\bcumpl' + L + r' (con )?(gdpr|rgpd|ccpa|hipaa|coppa)' + Z, r'\b(conforme|de acuerdo) (a|con) (la ley|gdpr|rgpd|ccpa)' + Z], 'msg': 'Hay una promesa de cifrado o de cumplimiento de una ley. ¿Dónde lo comprobaste en tu app? Si no lo puedes mostrar, esa frase no va.', 'review': 'C9', 'path': 'Quita del aviso las promesas que no puedes comprobar.'},
    {'any': [r'\b(escr[ií]be(me|nos)|escribir a|contacto|correo de)' + Z], 'msg': 'Falta la forma de contacto. ¿A dónde escribe una persona que quiere preguntar algo?', 'review': 'C9', 'path': 'Agrega al aviso una forma de contacto.'},
    {'any': [r'\b(borr|elimin|suprim)' + L], 'msg': 'Falta cómo se pide el borrado. ¿Qué hace una persona que quiere que elimines sus datos?', 'review': 'C10', 'path': 'Agrega al aviso cómo se pide el borrado.'},
    {'none': [r'\b(un tiempo|el tiempo (necesario|que sea necesario|razonable)|lo necesario)' + Z], 'msg': 'El plazo del aviso no tiene número. ¿Qué dice tu tabla?', 'review': 'C8', 'path': 'Pon en el aviso el plazo con número que está en tu tabla.'},
    {'any': PLAZO + [r'por decidir'], 'msg': '¿Cuánto tiempo guardas los datos? Falta el plazo en el aviso.', 'review': 'C9', 'path': 'Agrega el plazo al aviso.'},
]
FILA = 'Acción | Rol 1: … | Rol 2: …\nVer | … | …\nCrear | … | …\nEditar | … | …\nEliminar | … | …\nExportar | … | …\nAdministrar usuarios | … | …'
AVISO = 'Quién responde. … Escríbeme a [correo de contacto].\nQué guardo. …\nPara qué. …\nQuién más los trata. …\nCuánto tiempo. …\nQué puedes pedir. …'

G_PERMISOS = '''
## Roles y alcance (diapositivas 7 a 9)
RBAC es control de acceso basado en roles. Se lee como una cadena: usuario, rol, permiso, alcance. El alcance es la pieza que todos olvidan: los suyos, los asignados, los de su equipo, todos. De 2 a 4 roles, los que el producto de verdad tiene. Con un solo tipo de usuario se trabaja con dos accesos: dueño e invitado. Mínimo privilegio: cada rol recibe solo lo que su tarea necesita. Denegar por defecto: lo que no está escrito queda bloqueado.
La matriz tiene seis filas: Ver, Crear, Editar, Eliminar, Exportar, Administrar usuarios. Celda débil: “sí”. Celda fuerte (ejemplo ficticio, préstamos entre vecinos): Editar un préstamo. Vecino: los suyos, mientras el estado es Activo. Coordinador: todos. El archivo exportado lleva los mismos registros que la persona ve en pantalla.

## La regla ABAC (diapositivas 14 a 17)
ABAC es control de acceso basado en atributos: el permiso depende también del registro y del momento. Una oración: un [rol] puede [acción] un [registro] solo si [condición]. La condición se lee en un campo. Si el campo no existe, se agrega o se cambia la regla.
Débil: “un vecino puede editar préstamos” (solo repite el rol) o “solo si es de confianza” (una opinión). Fuerte: “Un Vecino puede marcar un préstamo como devuelto solo si la herramienta es suya”. Campo: dueño de la herramienta.

## Probar con dos cuentas (diapositivas 10, 11, 20 a 22)
Dos cuentas ficticias en dos perfiles de navegador, un registro de cada una. Con B se abre el registro de A y se intenta editarlo y eliminarlo; después se vuelve con A: ¿sigue igual? Se anota cuenta, acción, esperado, real y evidencia. Un botón que no aparece no es una acción bloqueada: hay que abrir el enlace directo. Si solo se vio la pantalla, se marca “solo interfaz”. También se prueba una acción permitida: un sistema que bloquea todo tampoco funciona.
Prueba fuerte: cuenta B abre el préstamo de A, esperado sin acceso, real mensaje “sin permiso” y sin datos; después la cuenta A lo abre y sigue igual. Si nada falla, se anota así y cómo se comprobó. Nadie inventa una falla.
'''
G_DATOS = '''
## Cuatro niveles (diapositivas 25 y 26)
Pública: pensada para que la vea cualquiera. Interna: solo para quienes usan la app, sin datos de personas (categorías, estados). Confidencial: identifica a una persona, o la perjudica si se filtra (nombre, correo, teléfono, dirección, pedidos). Restringida: su filtración causa un daño grave (contraseñas, claves, salud, documentos de identidad). Ante la duda, el nivel más alto. La trampa es el texto libre: “cambio de turno por una cita médica” convierte un asunto común en dato de salud. Se trabaja con nombres de campos, nunca con registros.
Tabla débil: todo interna. Tabla fuerte: cinco a diez campos, al menos un nivel confidencial bien justificado y un campo eliminado.

## Cuatro preguntas por campo (diapositiva 37)
Qué pides, para qué, cuánto lo guardas, cómo se borra. “Por si acaso” no es una razón: si ninguna pantalla usa el campo, se elimina. El plazo lleva número. Los seis meses de la app de clase son un ejemplo y no un plazo legal: cada producto define y justifica el suyo. El borrado dice quién, dónde y qué pasa con copias, planillas y adjuntos.

## El aviso (diapositivas 38 y 39)
Máximo 150 palabras y seis partes: quién responde, qué guardo, para qué, quién más trata los datos, cuánto tiempo, qué puede pedir la persona. Cada frase es una promesa y tiene su fila en la tabla: si la app no lo hace hoy, se cambia el texto o se cambia la app. Débil: promete cifrado o cumplimiento de una ley, dice “el tiempo necesario” o no dice cómo pedir el borrado. El contacto se escribe entre corchetes, sin un correo real. Proveedores: la plataforma y cada servicio conectado.
'''
G_FUERA_LEGAL = '''
## Fuera del alcance del coach
No da asesoría legal, no dice que el aviso o la app cumplen una ley y no interpreta plazos ni leyes de ningún país. Ante una pregunta legal concreta, sugiere consultar a una persona especialista. La plantilla es para aprender: antes de usar datos reales, la revisa una persona especialista.
'''

PAGES = [
{'id': 'vc-s05-class-es', 'session': 5, 'kind': 'class', 'part': 'Práctica en clase 1', 'minutes': 32, 'h1': 'Práctica en clase 1: tu matriz, probada con dos cuentas',
 'warn': 'Trabaja sobre tu producto, solo con cuentas, nombres y datos ficticios. No escribas aquí el correo ni la contraseña de tus cuentas de prueba: llámalas A y B.',
 'coach_where': 'decide quién puede hacer qué en su producto, aplica esos permisos y los comprueba con dos cuentas ficticias',
 'coach_never': 'Nunca llenes una celda de la matriz, nunca propongas un rol o una condición y nunca escribas la regla por el estudiante.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Etapa A: decidir (12 min)'},
  {'id': 't1', 'h3': 'Tu producto y sus roles', 'instr': 'Trae tu producto en una oración. Después anota los roles que <b>de verdad tiene</b>, de 2 a 4, y qué hace cada uno.',
   'aid': 'Si tu producto tiene un solo tipo de usuario, trabaja con dos accesos: dueño e invitado.',
   'bring': ('vc-s01-class-es#t1', 'Traer mi oración de la sesión 1'),
   'label': 'Mi producto en una oración y sus roles', 'rows': 7, 'ph': 'Mi producto: …\n\nRol 1: … Qué hace: …\nRol 2: … Qué hace: …'},
  {'id': 't2', 'h3': 'Tu matriz de permisos', 'instr': 'Una fila por acción y una columna por rol. Cada celda dice dos cosas: si está permitido (<b>sí o no</b>) y <b>sobre qué registros</b>: los suyos, los asignados, los de su equipo o todos.',
   'aid': 'Lo que no está escrito queda bloqueado. Donde no decidiste nada, escribe “no”.',
   'label': 'Mi matriz', 'rows': 9, 'ph': FILA},
  {'id': 't3', 'h3': 'Una regla ABAC', 'instr': 'Escríbela en una oración: <b>un [rol] puede [acción] un [registro] solo si [condición]</b>. Al lado, anota en qué campo se lee la condición.',
   'aid': 'Si la condición no se puede leer en un campo, todavía no es una regla. Si ninguna condición te hace falta, practica con “solo si lo creó la misma persona”.',
   'label': 'Mi regla y su campo', 'rows': 4, 'ph': 'Un … puede … un … solo si …\nLa condición se lee en el campo: …'},
  {'id': 't4', 'h3': 'Un permiso que quitaste', 'instr': 'Quita un permiso que nadie necesita. Escribe cuál era, de qué rol, y por qué.',
   'label': 'El permiso que quité y por qué', 'rows': 3, 'ph': 'Quité … al rol … porque …'},
  {'stage': 'Etapa B: aplicar (10 min) · Etapa C: probar (10 min)'},
  {'id': 't5', 'h3': 'Aplica y prueba con dos cuentas', 'instr': 'Pega el prompt con tu matriz y tu regla, y <b>lee el plan antes de aceptar</b>. Con la cuenta B, abre el registro de A e intenta editarlo y eliminarlo. Vuelve con A: ¿sigue igual? Anota tres pruebas como mínimo.',
   'aid': 'Escribe “solo interfaz” cuando solo viste que el botón no aparece. Si algo falla, pide un solo cambio y repite la misma prueba. Si todo salió bien, también es un resultado.',
   'prompts': [('Prompt para copiar: de la matriz a la app', P_MATRIZ), ('Prompt para copiar: auditoría de permisos (después de probar tú)', P_AUDITA)],
   'checks': ['Leí el plan antes de aceptar', 'Creé dos cuentas de prueba, A y B, en dos perfiles de navegador, y les di un rol', 'Creé un registro con cada una', 'Con B, abrí el registro de A', 'Con B, intenté editarlo y eliminarlo', 'Volví con A para ver si seguía igual'],
   'label': 'Registro de pruebas', 'rows': 9, 'ph': 'Cuenta | Acción | Esperado | Real | Evidencia\nA | … | … | … | …\nB | … | … | … | …\nB | … | … | … | …'},
 ],
 'offline': {
  'first_line': {'t1': 'tu producto en una oración.', 't2': 'la fila Ver, con lo que ve cada rol.', 't3': 'un rol, una acción y un registro.', 't4': 'un permiso que nadie necesita.', 't5': 'qué pasó cuando la cuenta B abrió el registro de A.'},
  'ok': {'t1': 'Está el producto y qué hace cada rol. ¿Dos personas con el mismo rol deberían ver los mismos registros?', 't2': 'Las seis filas están y las celdas con “sí” dicen sobre qué registros. Lee por filas: ¿quién puede editar?', 't3': 'La regla tiene condición y campo. ¿Ese campo ya existe en tu app?', 't4': 'Bien: menos permisos, menos que probar. ¿Alguien lo notaría?', 't5': 'Otra persona podría repetir tus pruebas. Guarda este registro en la carpeta de tu producto.'},
  'rules': {
   't1': [{'min_len': 90, 'msg': 'Faltan datos. Escribe tu producto en una oración y después cada rol con lo que hace.', 'review': 'C1', 'path': 'Completa la oración y los roles de tu producto.'},
          {'any': [r'\brol(es)?' + Z, r'\bdue[ñn][oa]' + Z, r'\binvitad[oa]' + Z, r'\b(administrador|coordinador|encargad|solicitante)' + L], 'msg': '¿Qué roles tiene tu producto? Si hay un solo tipo de usuario, usa dos accesos: dueño e invitado.', 'review': 'C1', 'path': 'Anota de 2 a 4 roles.'},
          {'none': [r'\brol 5' + Z], 'msg': 'Son más de cuatro roles. ¿Hay dos que hacen lo mismo con una condición distinta?', 'review': 'C4', 'path': 'Deja entre 2 y 4 roles.'}],
   't2': R_MATRIZ, 't3': R_ABAC,
   't4': [{'min_len': 35, 'msg': 'Escribe el permiso, el rol y la razón.', 'review': 'C3', 'path': 'Completa el permiso que quitaste.'},
          {'any': [r'\b(porque|ya que|nadie|no (lo |la )?(necesita|usa|hace falta)|para que|raz[oó]n)' + Z], 'msg': 'Falta la razón. ¿Qué tarea de ese rol sigue funcionando sin ese permiso?', 'review': 'C3', 'path': 'Escribe por qué quitaste ese permiso.'}],
   't5': R_PRUEBAS[:3] + [{'any': [r'\bB\b', r'\b(segunda|otra) cuenta' + Z, r'\binvitad[oa]' + Z], 'msg': 'Solo aparece una cuenta. ¿Qué pasó cuando la cuenta B abrió el registro de A?', 'review': 'C6', 'path': 'Repite las pruebas con la segunda cuenta.'}] + R_PRUEBAS[3:]},
  'all_pass': 'Tienes la matriz, la regla con su campo y las pruebas con dos cuentas. Guarda las tres en la carpeta de tu producto.', 'all_pass_review': 'C11'},
 'grounding': '''# Material de referencia: Sesión 5, práctica en clase 1
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: decidir quién puede hacer qué en el producto propio, aplicarlo y comprobarlo con dos cuentas ficticias. 32 minutos: decidir (12), aplicar (10), probar (10). Haber iniciado sesión no es lo mismo que tener permiso.
''' + G_PERMISOS + '''
## Aplicar (diapositivas 18 y 19)
Se pega el prompt con la matriz y la regla. Primero el plan, después el cambio: un cambio de permisos mal entendido puede dejar fuera al propio dueño. La regla vive junto a los datos o en el servidor, no solo en la pantalla. Permisos y diseño no van en el mismo pedido. El prompt de auditoría sirve después de probar: “encontré una falla” y “no verificado” no son lo mismo.

## Dónde puede salir un dato sin querer (diapositiva 10)
Cuatro niveles, cuatro revisiones. Pantalla: a qué área puede entrar. Acción: qué puede hacer ahí. Registro: sobre cuál. Archivo: qué documento. El permiso para una pantalla no es permiso para todo lo que hay dentro, y proteger un registro no protege automáticamente su archivo adjunto. Solo se prueba la app propia, con cuentas propias.

## El permiso que se quita (diapositiva 9)
Pregunta útil: ¿qué permiso puedes quitar sin que nadie lo note? Débil: “quité uno”. Fuerte: el permiso, el rol y la razón por la que esa tarea no lo necesita.

## Preguntas del coach
Celda con “sí” sin alcance: ¿sobre qué registros? No completa la respuesta. Rol que puede todo: ¿qué tarea lo necesita? Condición que es una opinión: ¿en qué campo se lee? Prueba sin resultado real: ¿qué pasó? Solo pruebas prohibidas: ¿qué acción permitida probaste? Datos que parecen reales: pide reemplazarlos antes de seguir.

## Errores típicos
Hacer administradores a todos porque así la demostración funciona. Creer que ocultar el botón basta. Probar las dos cuentas en el mismo perfil de navegador.

## Fuera del alcance del coach
No propone roles, celdas ni condiciones, no escribe la regla y no compara plataformas. No da asesoría legal. La clasificación de los campos y el aviso de privacidad van en la segunda práctica de la sesión.
''',
 'tests': {
  't1': {'good': ['Mi producto: Una app para vecinos que necesitan saber quién tiene cada herramienta, y con ella registran un préstamo, para devolver todo a tiempo.\n\nRol 1: Vecino. Registra y devuelve préstamos.\nRol 2: Coordinador. Revisa los atrasados.', 'Una app para anotar mis gastos fijos del mes y no olvidar ninguno. Dueño: anota y corrige. Invitado: solo mira el total.'],
         'weak': [('Una app de préstamos', 'Faltan datos'), ('Una app para vecinos que necesitan saber quién tiene cada herramienta, y con ella registran un préstamo, para devolver todo a tiempo.', 'Qué roles')]},
  't2': {'good': ['Acción | Vecino | Coordinador\nVer | sí, los suyos | sí, todos\nCrear | sí, a su nombre | sí\nEditar | sí, los suyos mientras el estado es Activo | sí, todos\nEliminar | no | sí, todos\nExportar | no | sí, todos sin teléfonos\nAdministrar usuarios | no | sí', 'Ver: el dueño todos, el invitado los que creó él.\nCrear: los dos.\nEditar: el dueño todos; el invitado los suyos.\nEliminar: solo el dueño, todos.\nExportar: solo el dueño, los mismos que ve.\nAdministrar usuarios: solo el dueño.'],
         'weak': [('Vecino ve sus préstamos y el coordinador todos', 'Faltan filas'), ('Acción | Vecino | Coordinador\nVer | sí | sí\nCrear | sí, a su nombre | sí\nEditar | sí, los suyos mientras el estado es Activo | sí, todos\nEliminar | no | sí, todos\nExportar | no | sí, todos\nAdministrar usuarios | no | sí', 'de quién'), ('Ver: el Vecino los suyos.\nCrear: el Vecino a su nombre.\nEditar: el Vecino los suyos.\nEliminar: nadie.\nExportar: nadie.\nAdministrar usuarios: el Coordinador.\nEl Coordinador puede hacer todo.', 'no dice por qué')]},
  't3': {'good': 'Un Vecino puede marcar un préstamo como devuelto solo si la herramienta es suya.\nLa condición se lee en el campo: dueño de la herramienta.',
         'weak': [('Un Vecino puede marcar como devueltos los préstamos de herramientas.', 'repite el rol'), ('Un Vecino puede marcar un préstamo como devuelto solo si es de confianza.', 'opinión'), ('Un Vecino puede marcar un préstamo como devuelto solo si la herramienta es suya.', 'qué campo')]},
  't4': {'good': 'Quité Exportar al rol Vecino porque nadie de ese rol usa el archivo.', 'weak': [('Quité el permiso de exportar al rol Vecino.', 'razón')]},
  't5': {'good': ['A | Abre su préstamo | Se ven los detalles | Se ven los detalles | captura\nB | Abre el enlace del préstamo de A | Sin acceso | Mensaje “sin permiso”, sin datos | captura\nB | Intenta eliminarlo | Bloqueado | Bloqueado, y con A sigue igual | captura', 'La cuenta A abre su préstamo. Esperado: lo ve. Real: lo ve, funciona.\nLa cuenta B no ve el botón Eliminar. Esperado: bloqueado. Real: no aparece, solo interfaz.\nLa cuenta B abre el enlace de A. Esperado: sin acceso. Real: se abrió, falla.'],
         'weak': [('Probé con las dos y funciona', 'Faltan datos'), ('B | Editar el préstamo de A | Bloqueado | Bloqueado, el botón no está | captura\nB | Eliminar el préstamo de A | Bloqueado | Bloqueado, el botón no está | captura\nB | Exportar los préstamos | Bloqueado | Bloqueado, el botón no está | captura', 'enlace directo'), ('B | Abrir el préstamo de A | Bloqueado | Mensaje sin permiso | captura\nB | Editar el préstamo de A | Bloqueado | Mensaje sin permiso | captura\nB | Eliminar el préstamo de A | Bloqueado | Mensaje sin permiso | captura', 'algo prohibido')]},
 }},

{'id': 'vc-s05-class2-es', 'session': 5, 'kind': 'class', 'part': 'Práctica en clase 2', 'minutes': 28, 'h1': 'Práctica en clase 2: tus campos y tu aviso',
 'warn': 'Trabaja con los nombres de los campos, nunca con registros reales. El contacto del aviso va entre corchetes: [correo de contacto]. No escribas aquí un correo de verdad.',
 'coach_where': 'clasifica los campos que guarda su producto y escribe un aviso de privacidad breve y verdadero',
 'coach_never': 'Nunca des asesoría legal ni digas que el aviso cumple una ley: ante una pregunta legal concreta, sugiere consultar a una persona especialista. Nunca clasifiques un campo ni escribas el aviso por el estudiante.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Etapa A: clasificar (10 min)'},
  {'id': 't1', 'h3': 'Tus campos, uno por uno', 'instr': 'Lista <b>todos los campos</b> que guarda tu producto. Ponle a cada uno un nivel, para qué lo pides y quién lo ve. Marca los campos de texto libre.',
   'table': [['Nivel', 'Qué es'], ['Pública', 'Pensada para que la vea cualquiera'], ['Interna', 'Solo para quienes usan la app, sin datos de personas'], ['Confidencial', 'Identifica a una persona, o la perjudica si se filtra'], ['Restringida', 'Su filtración causa un daño grave']],
   'aid': '¿Dudas entre dos niveles? Usa el más alto.',
   'label': 'Mi tabla de campos', 'rows': 10, 'ph': 'Campo | Nivel | Para qué | Quién lo ve | Texto libre (sí o no)\n… | … | … | … | …\n… | … | … | … | …\n… | … | … | … | …'},
  {'id': 't2', 'h3': 'El campo que eliminas', 'instr': 'Elimina un campo, o explica por qué ninguno sobra. La prueba: ¿qué pantalla lo usa?',
   'label': 'El campo que eliminé, o por qué ninguno sobra', 'rows': 3, 'ph': 'Eliminé … porque …'},
  {'stage': 'Etapa B: plazos (5 min)'},
  {'id': 't3', 'h3': 'Cuánto lo guardas y quién lo borra', 'instr': 'Escribe <b>cuánto tiempo</b> guardas cada tipo de dato, quién lo borra y cómo. Revisa también las copias, las planillas y los archivos adjuntos.',
   'label': 'Plazos y borrado', 'rows': 6, 'ph': 'Tipo de dato: … Lo guardo: … (con número)\nTipo de dato: … Lo guardo: …\nLo borra: … Cómo: …\nCopias, planillas y adjuntos: …',
   'assemble': (['t1', 't3'], 'Copiar mi tabla y mis plazos para el prompt')},
  {'stage': 'Etapa C: aviso (13 min)'},
  {'id': 't4', 'h3': 'Quién más trata los datos', 'instr': 'Anota tus proveedores: la plataforma donde vive tu app y cada servicio conectado.',
   'label': 'Mis proveedores', 'rows': 3, 'ph': 'Plataforma: …\nServicios conectados: … (o ninguno)'},
  {'id': 't5', 'h3': 'Tu aviso de privacidad', 'instr': 'Usa el prompt con tu tabla. <b>Tacha toda frase que hoy no sea verdad</b> en tu app. Pide a tu pareja que lo lea y responda: ¿qué guardas y cómo se pide que lo borres? Corrige y pega aquí la versión final, de máximo 150 palabras.',
   'aid': 'El asistente agrega promesas que suenan bien. Bórralas. Si tu app no hace lo que dice el aviso, cambia el texto o cambia la app.',
   'prompts': [('Prompt para copiar: aviso de privacidad breve', P_AVISO), ('Plantilla: el aviso de la app de solicitudes', P_PLANTILLA)],
   'checks': ['Taché toda frase que hoy no es verdad en mi app', 'Mi pareja pudo decir qué guardo y cómo se pide el borrado', 'Lo guardé en la carpeta de mi producto'],
   'label': 'Mi aviso (máximo 150 palabras)', 'rows': 11, 'ph': AVISO},
 ],
 'offline': {
  'first_line': {'t1': 'un campo de tu app, con su nivel.', 't2': 'un campo que ninguna pantalla usa.', 't3': 'un tipo de dato y cuánto tiempo lo guardas.', 't4': 'la plataforma donde vive tu app.', 't5': 'quién responde por la app y qué guarda.'},
  'ok': {'t1': 'Cada campo tiene nivel, razón y quién lo ve. ¿Qué escribe la gente en los campos de texto libre?', 't2': 'Bien. El dato que nunca pediste no se filtra, no se corrige y no se borra.', 't3': 'El plazo tiene número y el borrado tiene responsable. ¿Tu app ya lo hace, o hay que hacerlo a mano?', 't4': 'Anotado. Cada servicio que conectes después se agrega a esta lista.', 't5': 'Están las partes y no hay promesas de más. Lee frase por frase: ¿cada una tiene su fila en la tabla?'},
  'rules': {
   't1': R_CAMPOS + [{'any': lines(4), 'msg': '¿Esos son todos los campos? Mira el formulario y lo que la plataforma guarda sola, una línea por campo.', 'review': 'C7', 'path': 'Lista todos los campos, uno por línea.'},
                     {'any': [r'\b(libre|abierto)' + Z, r'\|\s*(s[ií]|no)\s*(\||\n|$)'], 'msg': '¿Cuáles son de texto libre? Ahí la gente puede escribir cualquier cosa, también datos delicados.', 'review': 'C7', 'path': 'Marca los campos de texto libre.'}],
   't2': [{'min_len': 35, 'msg': 'Escribe qué campo y por qué. Si ninguno sobra, di cómo lo comprobaste.', 'review': 'C8', 'path': 'Explica qué campo eliminaste o por qué ninguno sobra.'},
          {'any': [r'\b(porque|ya que|pantallas?|nadie|no se usa|se usa|se usan)' + Z], 'msg': 'Falta la razón. ¿Qué pantalla usa ese campo?', 'review': 'C8', 'path': 'Escribe la razón del campo que eliminaste.'}],
   't3': [{'min_len': 60, 'msg': 'Faltan datos: cuánto guardas cada tipo de dato, quién lo borra y cómo.', 'review': 'C8', 'path': 'Completa los plazos y el borrado.'}] + R_PLAZO + [
          {'any': [r'\b(lo|la|los|las) borr' + L, r'\b(borro|elimino|borra|elimina|borrar|eliminar)' + Z, r'\bautom[aá]tic' + L], 'msg': '¿Quién lo borra cuando se cumple el plazo, y cómo?', 'review': 'C8', 'path': 'Escribe quién borra los datos y cómo.'},
          {'any': [r'\b(copias?|planillas?|adjuntos?|archivos?|respaldos?|capturas?|exporta' + L + r')' + Z], 'msg': '¿Qué pasa con las copias, las planillas y los archivos adjuntos? También guardan esos datos.', 'review': 'C8', 'path': 'Agrega qué pasa con copias, planillas y adjuntos.'}],
   't4': [{'min_len': 25, 'msg': 'Nombra la plataforma y después los servicios conectados. Si no hay ninguno, escríbelo.', 'review': 'C9', 'path': 'Anota tus proveedores.'},
          {'any': [r'\b(conectad[oa]s?|servicios?|ningun[oa]?|nada m[aá]s|solo|adem[aá]s|no hay)' + Z], 'msg': '¿Hay algún servicio conectado además de la plataforma? Si no hay, escribe “ninguno”.', 'review': 'C9', 'path': 'Anota los servicios conectados, o que no hay ninguno.'}],
   't5': R_AVISO},
  'all_pass': 'Tienes tus campos clasificados, un plazo con número y un aviso que solo dice lo que tu app hace hoy. Guárdalos en la carpeta de tu producto.', 'all_pass_review': 'C11'},
 'grounding': '''# Material de referencia: Sesión 5, práctica en clase 2
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: clasificar los campos que guarda el producto y escribir un aviso de privacidad breve y verdadero. 28 minutos: clasificar (10), plazos (5), aviso (13). Se trabaja con nombres de campos, nunca con registros reales.
''' + G_DATOS + '''
## El ejemplo de la app de solicitudes (diapositiva 26)
Categoría, prioridad, estado y fecha límite: interna, ordenan el trabajo. Asunto: interna, con riesgo, porque es texto libre. Correo de quien la creó: confidencial, para avisar cambios. Teléfono, que agregó la plataforma: confidencial, nadie lo usa, se elimina. Archivo adjunto: confidencial, solo si la atención lo pide. Es un ejemplo de clase: los campos del estudiante son otros y los clasifica él.

## El campo que se elimina y los proveedores (diapositivas 30 y 37)
Débil: “eliminé uno”. Fuerte: el campo y la razón, por ejemplo que ninguna pantalla lo usa. Si ninguno sobra, se dice qué pantalla usa cada uno. Los proveedores son la plataforma donde vive la app y cada servicio conectado; si no hay servicios conectados, se escribe “ninguno”.

## Antes de pegar en un asistente (diapositiva 27)
No entran nombres, correos, teléfonos, direcciones, contraseñas, claves ni planillas o capturas con datos de otras personas. En su lugar se describe la estructura, se inventan los datos o se reemplaza cada nombre por una letra.

## El prompt del aviso (diapositiva 39)
Describe los campos, no pega registros. La línea que protege: “No inventes. Si falta un dato, escribe por decidir. No afirmes que cumplo una ley ni prometas medidas que no te confirmé”. Las tres preguntas finales sirven para corregir la tabla, no solo el texto.

## Preguntas del coach
Todo interna: ¿y el correo, el teléfono y los campos de texto libre? “Por si acaso” o “puede servir”: ¿qué pantalla lo usa? Plazo sin número: ¿cuántos meses? Frase que contradice la tabla: ¿cuál de las dos es verdad? Aviso sin contacto o sin borrado: ¿qué hace la persona que quiere irse?

## Errores típicos
Clasificar todo como interna sin mirar qué escribe la gente. Un aviso que promete lo que la app no hace. Olvidar las copias y las planillas.
''' + G_FUERA_LEGAL,
 'tests': {
  't1': {'good': ['Campo | Nivel | Para qué | Quién lo ve | Texto libre\nHerramienta | Interna | Saber qué se presta | Vecinos | no\nEstado | Interna | Saber si volvió | Vecinos | no\nCorreo del vecino | Confidencial | Avisar un atraso | Coordinador | no\nComentario | Confidencial | Anotar daños | Coordinador | sí', 'Herramienta: interna, para saber qué se presta, la ven los vecinos.\nEstado: interna, para ver los atrasos, lo ven los vecinos.\nCorreo: confidencial, para avisar, lo ve el coordinador.\nComentario: confidencial porque es texto libre, lo ve el coordinador.'],
         'weak': [('Correo, estado y comentario', 'Faltan campos'), ('Herramienta | Interna | Saber qué se presta | Vecinos | no\nEstado | Interna | Saber si volvió | Vecinos | no\nComentario | Interna | Anotar daños | Coordinador | sí\nFecha | Interna | Avisar un atraso | Vecinos | no', 'Todo quedó'), ('Herramienta | Interna | Saber qué se presta | Vecinos | no\nEstado | Interna | Saber si volvió | Vecinos | no\nTeléfono | Confidencial | Por si acaso | Coordinador | no\nFecha | Interna | Avisar un atraso | Vecinos | no', 'no es una razón'), ('Herramienta | Interna | Saber qué se presta | Vecinos | no\nCorreo | Interna | Avisar un atraso | Coordinador | no\nEstado | Interna | Saber si volvió | Vecinos | no\nComentario | Confidencial | Anotar daños | Coordinador | sí', 'nivel bajo')]},
  't2': {'good': 'Eliminé el teléfono porque ninguna pantalla lo usa.', 'weak': [('Eliminé el teléfono de los vecinos de la lista.', 'razón')]},
  't3': {'good': 'Préstamos: 6 meses después de devueltos. Cuentas: hasta que la persona lo pida.\nLos borra el Coordinador desde la lista, a mano, el primer día del mes.\nCopias: borro también la planilla exportada.',
         'weak': [('Los préstamos los guardo el tiempo necesario y después los borra el Coordinador, junto con la planilla.', 'no se puede comprobar'), ('Préstamos: 6 meses después de devueltos. Los borra el Coordinador a mano desde la lista.', 'copias')]},
  't4': {'good': 'Plataforma: donde construí la app. Servicios conectados: ninguno todavía.', 'weak': [('La plataforma donde construí mi app de préstamos', 'además de la plataforma')]},
  't5': {'good': 'Quién responde. Herramientas del barrio. Escríbeme a [correo de contacto].\nQué guardo. Tu nombre, tu correo y los préstamos que registras.\nPara qué. Para saber quién tiene cada herramienta.\nQuién más los trata. La plataforma donde vive la app.\nCuánto tiempo. Borro los préstamos a los seis meses de devueltos, y tu cuenta cuando lo pidas.\nQué puedes pedir. Ver, corregir o borrar tus datos.',
         'weak': [('Guardo tu nombre y tu correo para los préstamos.', 'muy corto'),
                  ('Quién responde. Herramientas del barrio. Escríbeme a [correo de contacto].\nQué guardo. Tu nombre, tu correo y los préstamos que registras.\nPara qué. Para saber quién tiene cada herramienta.\nTodo está cifrado y cumplimos con la ley.\nCuánto tiempo. Borro los préstamos a los seis meses.\nQué puedes pedir. Ver o borrar tus datos.', 'promesa'),
                  ('Quién responde. Herramientas del barrio. Escríbeme a [correo de contacto].\nQué guardo. Tu nombre, tu correo y los préstamos que registras en la app.\nPara qué. Para saber quién tiene cada herramienta.\nQuién más los trata. La plataforma.\nCuánto tiempo. Guardo los préstamos seis meses.\nQué puedes pedir. Ver o corregir tus datos.', 'pide el borrado')]},
 }},

{'id': 'vc-s05-home-es', 'session': 5, 'kind': 'home', 'minutes': 75, 'minutes_text': 'entre 60 y 75 minutos', 'h1': 'Práctica en casa: completa las cuatro piezas en tu carpeta',
 'warn': 'Solo cuentas y datos ficticios. Inventa nombres, correos y teléfonos, y no los escribas en esta página. En tu asistente de IA describe los campos; no pegues registros, contraseñas ni claves.',
 'coach_where': 'cierra su matriz, su regla ABAC, sus pruebas, su tabla de campos y su aviso de privacidad',
 'coach_never': 'Nunca des asesoría legal ni digas que el aviso o la app cumplen una ley: ante una pregunta legal concreta, sugiere consultar a una persona especialista. Nunca completes una celda, una regla o una frase por el estudiante.',
 'lesson_map': MAP,
 'cards': [
  {'stage': 'Paso 1: cierra tu matriz'},
  {'id': 't1', 'h3': 'Tu matriz, completa', 'instr': 'Revisa cada celda. Si dice solo “sí”, agrega <b>sobre qué registros</b>: los suyos, los asignados, los de su equipo o todos. Donde no decidiste nada, escribe “no”. Agrega también el permiso que quitaste y por qué.',
   'bring': ('vc-s05-class-es#t1,t2,t4', 'Traer mi producto, mi matriz y el permiso que quité'),
   'label': 'Mi producto, sus roles, la matriz y el permiso que quité', 'rows': 14, 'ph': 'Mi producto: …\nRoles (de 2 a 4): …\n\n' + FILA + '\n\nQuité … al rol … porque …'},
  {'stage': 'Paso 2: escribe tu regla ABAC'},
  {'id': 't2', 'h3': 'Tu regla y el campo donde se lee', 'instr': 'Una oración: <b>un [rol] puede [acción] un [registro] solo si [condición]</b>. Al lado, anota en qué campo se lee la condición. Si el campo no existe, agrégalo o cambia la regla.',
   'bring': ('vc-s05-class-es#t3', 'Traer mi regla de la práctica en clase'),
   'label': 'Mi regla ABAC y su campo', 'rows': 4, 'ph': 'Un … puede … un … solo si …\nLa condición se lee en el campo: …'},
  {'stage': 'Paso 3: haz tres pruebas'},
  {'id': 't3', 'h3': 'Permitida, bloqueada por rol, bloqueada por la regla', 'instr': 'Haz tres pruebas en dos perfiles de navegador: <b>una acción permitida, una bloqueada por rol y una bloqueada por tu regla ABAC</b>. Si algo falla, pide un solo cambio y repite la misma prueba. Otra persona debería poder repetirlas solo con tu registro.',
   'table': [['Cuenta', 'Acción', 'Esperado', 'Real'], ['Solicitante A', 'Abrir su solicitud 104', 'Se ven los detalles', 'Se ven los detalles'], ['Solicitante B', 'Abrir el enlace de la 104', 'Sin acceso y sin datos', 'Mensaje “sin permiso”, sin datos'], ['Solicitante A', 'Editar la 104 con estado En curso', 'Bloqueado por la regla ABAC', 'Se guardó el cambio: falla. Corregido y probado otra vez, bloqueado']],
   'aid': 'La tabla es un ejemplo ficticio con la app de solicitudes. Si ninguna prueba falló, escríbelo y di cómo lo comprobaste. Nadie tiene que inventar una falla.',
   'bring': ('vc-s05-class-es#t5', 'Traer mis pruebas de la práctica en clase'),
   'prompts': [('Prompt para copiar: de la matriz a la app', P_MATRIZ), ('Prompt para copiar: auditoría de permisos (después de probar tú)', P_AUDITA)],
   'label': 'Mis tres pruebas', 'rows': 9, 'ph': 'Cuenta | Acción | Esperado | Real | Evidencia\nPermitida: … | … | … | … | …\nBloqueada por rol: … | … | … | … | …\nBloqueada por la regla ABAC: … | … | … | … | …\n¿Falló alguna? …'},
  {'stage': 'Paso 4: clasifica tus campos'},
  {'id': 't4', 'h3': 'Tu tabla de campos, completa', 'instr': 'Para cada campo: nivel, para qué lo pides, quién lo ve y <b>cuánto lo guardas</b>. Marca los de texto libre y elimina lo que no se usa en ninguna pantalla. Agrega quién borra, cómo, y tus proveedores.',
   'aid': 'Compara con tu matriz: quien aparece en “quién lo ve” tiene que tener ese permiso.',
   'bring': ('vc-s05-class2-es#t1,t2,t3,t4', 'Traer mis campos, plazos y proveedores de la práctica en clase'),
   'label': 'Campos, plazos, borrado y proveedores', 'rows': 13, 'ph': 'Campo | Nivel | Para qué | Quién lo ve | Cuánto tiempo | Texto libre (sí o no)\n… | … | … | … | … | …\n\nEliminé … porque …\nLo borra … Cómo: … Copias, planillas y adjuntos: …\nProveedores: …'},
  {'stage': 'Paso 5: termina tu aviso'},
  {'id': 't5', 'h3': 'Tu aviso, frase por frase', 'instr': 'Máximo 150 palabras y seis partes. Léelo frase por frase y pregunta: <b>¿mi app hace esto hoy?</b> Si la respuesta es no, cambia el texto o cambia la app.',
   'aid': 'El contacto va entre corchetes: [correo de contacto]. Antes de usar datos reales, el aviso lo revisa una persona especialista.',
   'bring': ('vc-s05-class2-es#t5', 'Traer mi aviso de la práctica en clase'),
   'prompts': [('Prompt para copiar: aviso de privacidad breve', P_AVISO), ('Plantilla: el aviso de la app de solicitudes', P_PLANTILLA)],
   'label': 'Mi aviso final (máximo 150 palabras)', 'rows': 11, 'ph': AVISO},
  {'stage': 'Paso 6: pide una lectura'},
  {'id': 't6', 'h3': 'Lo que entendió otra persona', 'instr': 'Dale el aviso a alguien que no conoce tu producto. Tiene que poder responder dos preguntas: <b>qué guardas y cómo se pide que lo borres</b>. Anota lo que respondió, sin su nombre.',
   'label': 'Lo que respondió la persona que lo leyó', 'rows': 4, 'ph': 'Qué guardo, según esa persona: …\nCómo se pide el borrado, según esa persona: …'},
  {'id': 't7', 'h3': 'Una pregunta para una persona especialista', 'instr': 'Escribe una pregunta que le harías a una persona especialista en privacidad sobre tu producto. Después revisa que todo lo que entregas esté en tu carpeta: dos páginas como máximo.',
   'checks': ['Matriz de permisos con alcance en cada celda', 'Una regla ABAC en una oración, con el campo donde se lee la condición', 'Tres pruebas anotadas: cuenta, acción, esperado y real', 'Tabla de campos: nivel, razón, quién lo ve y plazo', 'Aviso de privacidad de máximo 150 palabras', 'Una cuenta de Google de prueba lista para la próxima sesión, sin correos ni planillas personales'],
   'label': 'Mi pregunta', 'rows': 3, 'ph': '¿…?'},
  {'stage': 'Pregunta de reflexión'},
  {'id': 't8', 'h3': '“Elimina todos mis datos”', 'instr': 'Si mañana alguien pide que elimines todos sus datos, <b>¿en cuántos lugares buscas y cuánto tardas?</b> Responde en tres líneas.',
   'label': 'Mis tres líneas', 'rows': 4, 'ph': 'Buscaría en: …\nTardaría: …\nLo que más me costaría encontrar: …'},
 ],
 'offline': {
  'first_line': {'t1': 'la fila Ver, con lo que ve cada rol.', 't2': 'un rol, una acción y un registro.', 't3': 'la acción permitida que probaste y qué pasó.', 't4': 'un campo de tu app, con su nivel.', 't5': 'quién responde por la app y qué guarda.', 't6': 'qué cree esa persona que guarda tu app.', 't7': 'una duda sobre los datos de tu producto.', 't8': 'el primer lugar donde buscarías.'},
  'ok': {'t1': 'La matriz tiene sus seis filas y alcance en cada “sí”. Úsala para revisar quién ve cada campo.', 't2': 'La regla tiene condición y campo. La tercera prueba tiene que depender de esa condición.', 't3': 'Hay una prueba permitida y dos bloqueadas, con lo que pasó de verdad. Otra persona podría repetirlas.', 't4': 'La tabla tiene niveles, razones y plazos. Compara “quién lo ve” con tu matriz.', 't5': 'Están las partes y no hay promesas de más. ¿Cada frase tiene su fila en la tabla?', 't6': 'Si las dos respuestas coinciden con tu aviso, el aviso se entiende.', 't7': 'Buena pregunta para llevar a una persona especialista. Este coach no la puede responder.', 't8': 'Nombras lugares concretos y un tiempo. Lo que más cuesta encontrar es lo primero que conviene ordenar.'},
  'rules': {
   't1': R_MATRIZ, 't2': R_ABAC,
   't3': R_PRUEBAS + [{'any': [r'\b(abac|condici[oó]n|la regla|el estado|estado|no es suy[oa]|no (lo|la) cre[oó]|vencid[oa]|asignad[oa])' + Z], 'msg': 'Falta la tercera prueba: la que depende de tu condición y no del rol. ¿Qué pasa con el mismo rol cuando la condición no se cumple?', 'review': 'C4', 'path': 'Haz la prueba que depende de la condición de tu regla.'},
          {'any': [r'\b(fall[aoó]|fallaron|fallas?|ningun[oa]|corregid[oa]|correg[ií]|no fall[oó]|todas pasaron)' + Z], 'msg': '¿Falló alguna? Si ninguna falló, escríbelo y di cómo lo comprobaste.', 'review': 'C6', 'path': 'Escribe si alguna prueba falló o cómo comprobaste que no.'}],
   't4': R_CAMPOS + R_PLAZO + [{'any': [r'\b(proveedor(es)?|plataforma|servicios?)' + Z], 'msg': 'Faltan los proveedores: la plataforma y cada servicio conectado.', 'review': 'C9', 'path': 'Agrega los proveedores a tu tabla.'}],
   't5': R_AVISO,
   't6': [{'min_len': 60, 'msg': 'Anota las dos respuestas: qué guardas y cómo se pide que lo borres.', 'review': 'C9', 'path': 'Completa lo que entendió la persona que leyó tu aviso.'},
          {'any': [r'\bguard' + L, r'\b(nombre|correo|datos)' + Z], 'msg': '¿Qué cree esa persona que guarda tu app? Escribe su respuesta, no la tuya.', 'review': 'C9', 'path': 'Anota qué entendió que guardas.'},
          {'any': [r'\b(borr|elimin)' + L], 'msg': 'Falta la segunda respuesta: ¿cómo cree que se pide el borrado?', 'review': 'C9', 'path': 'Anota qué entendió sobre el borrado.'}],
   't7': [{'min_len': 35, 'msg': 'Escribe la pregunta completa, con el dato o la situación de tu producto que te hace dudar.', 'review': 'C11', 'path': 'Escribe tu pregunta para una persona especialista.'},
          {'any': [r'\?'], 'msg': 'Eso es un tema. ¿Cómo lo dirías en forma de pregunta?', 'review': 'C11', 'path': 'Convierte tu duda en una pregunta.'}],
   't8': [{'min_len': 70, 'msg': 'Faltan partes. Son dos preguntas: en cuántos lugares buscas y cuánto tardas.', 'review': 'C10', 'path': 'Completa las tres líneas de la reflexión.'},
          {'any': [r'\b(correos?|mensajes?|planillas?|capturas?|copias?|adjuntos?|archivos?|respaldos?|cuaderno|chats?|descargas?|carpetas?|celular)' + Z], 'msg': 'La base de datos es un solo lugar. ¿Dónde más quedaron esos datos?', 'review': 'C10', 'path': 'Nombra todos los lugares donde están los datos.'},
          {'any': [r'\b(minutos?|horas?|d[ií]as?|semanas?|mes(es)?|tardar[ií]a|tardo)' + Z], 'msg': '¿Cuánto tardarías? Escribe un tiempo aproximado.', 'review': 'C10', 'path': 'Estima cuánto tardarías en borrar todo.'}]},
  'all_pass': 'Tienes las cuatro piezas, las pruebas y la lectura de otra persona. Guárdalas en la carpeta de tu producto y ten lista la cuenta de Google de prueba para la próxima sesión.', 'all_pass_review': 'C11'},
 'grounding': '''# Material de referencia: Sesión 5, práctica en casa
La presentación de la sesión y la lección son la autoridad. El coach razona solo a partir de lo que está aquí.
El objetivo: completar las cuatro piezas de la carpeta del producto (matriz, regla ABAC, tabla de campos y aviso) y comprobar los permisos con dos cuentas. De 60 a 75 minutos, dos páginas como máximo (diapositiva 42).
''' + G_PERMISOS + '''
Las tres pruebas de la tarea: una permitida, una bloqueada por rol y una bloqueada por la regla ABAC. La tercera de verdad depende de la condición y no del rol: la misma persona, con el mismo rol, y el cambio se bloquea porque la condición no se cumple.
''' + G_DATOS + '''
## Coherencia entre las piezas
Quien aparece en “quién lo ve” tiene ese permiso en la matriz. El plazo del aviso es el de la tabla. Los proveedores del aviso son los de la lista.

## La lectura y la reflexión (diapositiva 31)
La persona que lee el aviso responde qué se guarda y cómo se pide el borrado. La reflexión nombra lugares concretos (la app, el correo, una planilla, una captura) y un tiempo, y no solo “la base de datos”.
''' + G_FUERA_LEGAL,
 'tests': {}},
]
_c, _d, _h = PAGES[0]['tests'], PAGES[1]['tests'], PAGES[2]['tests']
_h['t1'] = {'good': 'Mi producto: Una app para vecinos que registran préstamos.\nRoles: Vecino, Coordinador.\n\n' + _c['t2']['good'][0] + '\n\nQuité Exportar al rol Vecino porque nadie lo usa.', 'weak': [_c['t2']['weak'][1]]}
_h['t2'] = {'good': _c['t3']['good'], 'weak': _c['t3']['weak'][1:]}
_h['t3'] = {'good': ['Permitida: A abre su préstamo | Se ven los detalles | Se ven los detalles\nBloqueada por rol: B intenta eliminarlo | Bloqueado | Mensaje “sin permiso”\nBloqueada por la regla: A marca como devuelto un préstamo de otra herramienta | Bloqueado | Se guardó: falla. Corregido y probado otra vez, bloqueado', 'A | Abrir su préstamo | Se ve | Se ve\nB | Eliminar el préstamo de A | Bloqueado | Mensaje sin permiso\nA | Editar con estado Devuelto | Bloqueado por la condición | Mensaje sin permiso, sigue igual\nNinguna falló. Lo comprobé volviendo a abrir cada préstamo.'],
            'weak': [('A | Abrir su préstamo | Se ve | Se ve\nB | Abrir el préstamo de A | Bloqueado | Mensaje sin permiso\nB | Eliminar el préstamo de A | Bloqueado | Mensaje sin permiso, el préstamo sigue ahí', 'tercera prueba'), ('A | Abrir su préstamo | Se ve | Se ve\nB | Eliminar el préstamo de A | Bloqueado | Mensaje sin permiso\nA | Editar con estado Devuelto | Bloqueado por la condición | Mensaje sin permiso, sigue igual', 'Falló alguna')]}
_h['t4'] = {'good': 'Campo | Nivel | Para qué | Quién lo ve | Cuánto tiempo | Texto libre\nHerramienta | Interna | Saber qué se presta | Vecinos | 6 meses | no\nCorreo | Confidencial | Avisar un atraso | Coordinador | hasta que lo pida | no\nComentario | Confidencial | Anotar daños | Coordinador | 6 meses | sí\n\nEliminé el teléfono porque ninguna pantalla lo usa.\nLo borra el Coordinador, también en la planilla.\nProveedores: la plataforma.',
            'weak': [('Herramienta | Interna | Saber qué se presta | Vecinos | el tiempo necesario | no\nCorreo | Confidencial | Avisar un atraso | Coordinador | el tiempo necesario | no\nComentario | Confidencial | Anotar daños | Coordinador | el tiempo necesario | sí', 'no se puede comprobar'), ('Herramienta | Interna | Saber qué se presta | Vecinos | 6 meses | no\nCorreo | Confidencial | Avisar un atraso | Coordinador | 6 meses | no\nComentario | Confidencial | Anotar daños | Coordinador | 6 meses | sí', 'proveedores')]}
_h['t5'] = {'good': _d['t5']['good'], 'weak': _d['t5']['weak'][1:]}
_h['t6'] = {'good': 'Dijo que guardo su nombre, su correo y los préstamos. Para borrarlos, entendió que escribe al contacto del aviso.', 'weak': [('Dijo que guardo su nombre, su correo y los préstamos que registra en la app.', 'segunda respuesta'), ('Dijo que se entiende bien', 'dos respuestas')]}
_h['t7'] = {'good': 'Si un vecino escribe en el comentario un dato de salud, ¿qué tengo que hacer con ese registro?', 'weak': [('Los datos de salud que alguien escribe en un comentario', 'es un tema')]}
_h['t8'] = {'good': 'Buscaría en cuatro lugares: la app, mi correo, la planilla exportada y las capturas de la clase.\nTardaría unas dos horas.\nLo que más me costaría son las capturas.', 'weak': [('Buscaría en la base de datos de la app y lo borraría de ahí en unos pocos minutos.', 'un solo lugar')]}
