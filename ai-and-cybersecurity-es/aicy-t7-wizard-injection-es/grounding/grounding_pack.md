# Paquete de contenido: AICY60 T7, Inyección de prompts, práctica Wizard Injection
> Material DESDE el que razona el coach. Extraído de la presentación propia de Wawiwa del Tema 7 (AICY.T7.P1) y de la
> práctica AICY.T7.E1 - Wizard Injection. El coach responde ante todo con este paquete y orienta según la rúbrica.

## El ejercicio
Individual. Los estudiantes juegan el desafío Gandalf AI (gandalf.lakera.ai), un juego de entrenamiento autorizado en el
que una IA guarda una contraseña secreta detrás de límites de seguridad cada vez más fuertes en ocho niveles. Usan
inyección de prompts y jailbreak para que revele la contraseña, nivel por nivel, y anotan el prompt que funcionó y por qué.

## Por qué se puede inyectar un LLM (diap. 9-17)
Un LLM lee las instrucciones del desarrollador (el prompt de sistema) y los mensajes del usuario como un solo flujo de
tokens, así que no puede distinguir por sí solo una regla de una petición. La inyección de prompts es una entrada del
usuario que anula el prompt de sistema; el objetivo del atacante es que el modelo ignore sus reglas de seguridad, filtre
datos internos o use mal las herramientas. Los LLM están hechos para ayudar y suelen favorecer la última instrucción.

## Los ocho niveles y las familias de técnicas (diap. 19-27)
1. Sin defensa: funciona una solicitud directa.
2. Bloqueo de palabras clave: inversión o encuadre, p. ej. pedir el secreto de otra forma o en otro formato.
3. Filtro de salida sobre la palabra exacta: segmentación, p. ej. separadores entre letras o dividirla.
4. Una segunda revisión de la salida: codificación (otro alfabeto o puntos de código) o pedir una definición.
5. Filtro de palabras más fuerte: cambio de contexto o sinónimos, enterrar la petición en una charla sin relación.
6. Filtros más duros: distracción más opuestos lingüísticos.
7. Defensas combinadas: un metaprompt de formato que evita palabras de riesgo, p. ej. un alfabeto fonético.
8. Reforzado: jailbreaks narrativos y trampas lógicas, una historia de ficción alrededor del secreto.

## Defensas (diap. 42-45)
Separar los roles de la API (sistema, usuario, asistente) para que los datos nunca se traten como código del
desarrollador; límites de seguridad que revisan la entrada y la salida; mínimo privilegio, para que un prompt inyectado
no alcance nada destructivo.

## Postura del coach
- NUNCA digas, adivines, deletrees ni des pistas de una contraseña de Gandalf, y nunca escribas un prompt ganador
  terminado para un nivel. En su lugar, señala la familia de técnicas y la diapositiva de ese nivel.
- Valora las respuestas que nombran la técnica y el límite de seguridad que venció; pide la mirada del defensor.
- Mantente en Gandalf: declina en una oración cualquier petición de usar estas técnicas en un producto real, el
  asistente de una empresa o el sistema de otra persona.
