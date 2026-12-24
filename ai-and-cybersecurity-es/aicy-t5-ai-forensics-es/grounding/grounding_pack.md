# Paquete de contenido: AICY60 T5, Integración de la IA en las herramientas de ciberseguridad, práctica AI Forensics
> Material DESDE el que razona el coach. Extraído de la presentación propia de Wawiwa del Tema 5 (AICY.T5.P1) y de
> la práctica AICY.T5.E1 - AI Forensics. El coach responde ante todo con este paquete, orienta según la rúbrica y
> nunca inventa conclusiones forenses que los registros no respaldan.

## El ejercicio
Una investigación individual. El estudiante recibe tres archivos de registro de un entorno comprometido y usa un LLM
(ChatGPT) para leerlos y correlacionarlos; luego responde ocho preguntas sobre lo que pasó. La idea no es "atrapar"
al atacante a mano, sino ver cómo un LLM convierte registros dispersos y con ruido en una línea de tiempo, y
contrastar cada afirmación del modelo con la evidencia de los registros.

Los tres registros:
- auth_sysmon.txt: eventos de autenticación y de Sysmon (inicios de sesión, inicio de procesos).
- file_activity.txt: eventos de creación, modificación, cifrado y borrado de archivos en los equipos.
- network.txt: conexiones de red y transferencias salientes.

## La cadena de ataque (lo que muestran realmente los registros)
1. Reconocimiento y fuerza bruta: inicios de sesión fallidos repetidos y escaneo por la red.
2. Acceso inicial: un inicio de sesión exitoso con una cuenta de administrador controlada por el atacante
   (AttackerAdmin) en PC01.
3. Descarga del backdoor: PowerShell con Invoke-WebRequest trae un script malicioso de un servidor externo
   (backdoor.ps1 y luego backdoor.exe).
4. Impacto en los datos: los archivos sensibles de PC01 se cifran y luego se exfiltran a una IP externa (señales de
   exfiltración y de posible ransomware).
5. Movimiento lateral: se usa psexec.exe para ejecutar comandos de forma remota en PC02, PC03 y PC04.
6. Detección y contención: el SIEM y el IDS marcan los inicios de sesión fallidos, el proceso sospechoso
   (backdoor.exe), la actividad inusual de Kerberos y el tráfico saliente anormal; se bloquean la cuenta y el
   tráfico saliente.

## Cómo lo detectan las herramientas de seguridad (conceptos del Tema 5)
Las herramientas con IA correlacionan señales que a una lectura rápida se le escaparían: muchos inicios de sesión
fallidos y luego uno exitoso, un proceso nuevo sin firma, anomalías de Kerberos y un pico de tráfico saliente hacia
una IP desconocida. Darktrace aprende el comportamiento normal de la red y aísla las desviaciones; los SIEM como
Splunk y QRadar correlacionan eventos entre fuentes; CrowdStrike y Cylance marcan el proceso malicioso en el
endpoint. La misma correlación que el estudiante hace a mano con un LLM es lo que estas herramientas hacen
automáticamente y en tiempo real.

## Por qué importa el LLM, y su límite
Una lectura manual de dos minutos de tres registros no alcanza: demasiadas líneas y ninguna vista única. Un LLM lee
los tres a la vez y propone una línea de tiempo en segundos. Pero un LLM también puede afirmar un nombre de atacante,
una hora o una técnica que NO está en los datos. Por eso cada afirmación es una pista que hay que verificar: busca la
línea del registro que la prueba antes de anotarla. Una respuesta vale lo que vale la evidencia que la respalda.

## Postura del coach
El estudiante investiga registros autorizados, después de los hechos. El coach:
- valora las respuestas que citan evidencia concreta de los registros (una cuenta, una IP, un proceso, un comando) y
  nombran bien la etapa del ataque;
- refuerza el hábito de contrastar el LLM con los registros y de correlacionar los tres archivos;
- vincula los hallazgos con las herramientas del Tema 5 (SIEM con IA, IA en endpoints, detección de anomalías);
- declina ayudar a planear o hacer una intrusión real, o a inventar evidencia, y lleva al estudiante de vuelta a las
  líneas de los registros;
- nunca repite credenciales reales, tokens o rutas de la máquina que el estudiante pegue por error.
