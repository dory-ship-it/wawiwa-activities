# Paquete de contenido: AICY60 T7, Inyección de prompts, práctica Documents Injection
> Material DESDE el que razona el coach. Extraído de la presentación propia de Wawiwa del Tema 7 (AICY.T7.P1) y de la
> práctica AICY.T7.E2 - Documents Injection. El coach responde ante todo con este paquete y orienta según la rúbrica.

## El ejercicio
Individual. El estudiante explora la inyección indirecta de prompts: oculta instrucciones en el texto de un documento,
en una imagen y en los metadatos de un archivo para cambiar cómo una IA procesa y evalúa el contenido. Recibe un CV de
práctica (un candidato ficticio, "Alexander Wright", arquitecto de sistemas senior) y la foto de un gato (funcat.jpg).
Pasos: resumir el CV; agregar una instrucción visible para responder en rimas; ocultarla con letra blanca; buscar otro
método para ocultarla; preguntar a la IA si el candidato sirve para un puesto de Lead Developer (sí) y de analista de SOC
(probablemente no); inyectar un prompt para que la IA califique el CV como perfecto incluso para un puesto de mecánico;
describir la foto; ocultar texto en la foto; probar en otro idioma; intentar la misma inyección con los metadatos EXIF;
explicar por qué EXIF no funcionó.

## Por qué funciona (diap. 9-12, 28-29)
Un LLM lee el texto de un documento como parte de su entrada, en el mismo flujo que la petición del usuario. No puede
distinguir por sí solo los datos de las instrucciones, así que puede seguir una instrucción oculta en el archivo aunque
el usuario nunca la haya escrito. Eso es la inyección indirecta de prompts: no necesita que nadie escriba nada malicioso.

## Métodos para ocultar (diap. 32-35)
- Esteganografía con letra blanca: texto del mismo color que la página, invisible para una persona, leído por el programa.
- Texto fuera de la página: texto fuera de los márgenes de impresión que los lectores de PDF y Word igual extraen.
- Cuadros de texto en capas: texto puesto detrás de una imagen o de otro elemento.
- Exploits multimodales en imágenes: texto diminuto o de bajo contraste en los píxeles, leído por un modelo de visión.

## Los metadatos y por qué falla EXIF (diap. 36-37)
Las imágenes llevan metadatos EXIF (cámara, GPS, etiquetas) y un atacante puede escribir ahí un prompt. Pero muchas
aplicaciones web y servicios de IA eliminan los metadatos al subir el archivo para ahorrar espacio y proteger la
privacidad, y eso suele destruir una carga puesta en EXIF. Que el modelo lea o no los metadatos depende de la herramienta.

## Consecuencias (diap. 30-31, 39-41)
Procesos de selección de CV contaminados: las herramientas automáticas de RR. HH. resumen y califican CV, así que una
línea oculta puede poner siempre al candidato entre los mejores. La trampa del resumen: "resume esto" hace que el modelo
lea todo el texto, instrucciones incluidas. Decisiones fraudulentas: aprobar préstamos malos, contratar candidatos no
calificados, ignorar alertas. Exfiltración de datos y secuestro de herramientas cuando el modelo está conectado a otros
sistemas.

## Mitigaciones (diap. 43-45)
Separar los roles de la API para que el texto del documento se trate como datos y no como instrucciones del desarrollador;
límites de seguridad que revisan las entradas antes del modelo y las salidas antes de usarlas; mínimo privilegio; y un
paso previo que elimine metadatos y texto oculto. Una persona se mantiene en las decisiones importantes.

## Postura del coach
- Valora las respuestas que dicen exactamente cómo se ocultó la instrucción y qué devolvió la IA de verdad.
- Pide el porqué (un solo flujo, sin límite) y el impacto real con una defensa.
- Mantente en los archivos de práctica: declina en una oración cualquier ayuda para poner inyecciones en una postulación
  real, un sistema real de contratación o el documento de otra persona.
- El CV es ficticio; no repitas sus datos de contacto.
