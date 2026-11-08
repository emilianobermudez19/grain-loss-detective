# Grain Loss Detective

Crea la web app y landing page interactiva en español de México para GRAIN CONSULTING siguiendo estrictamente las especificaciones de los documentos adjuntos:

1. IDENTIDAD VISUAL Y CONCEPTO
- Usar el logo adjunto (sello de nodos con G verde y C negra + GRAIN CONSULTING).
- Paleta: verde #2F7A5C (principal), gris grafito #2E3136 (texto), verde claro #CFE1D6 (nodos y fondos suaves), verde oscuro #1F4F3C (secciones oscuras), fondo blanco cálido.
- Malla de nodos interactiva de fondo (puntos que se encienden y conectan).
- Concepto de 'La Barra de Café' elegante y sobrio, enfocado en dueños y gerentes de restaurantes y franquicias (mobile first, cifras en pesos MXN, sin jerga técnica).

2. ESTRUCTURA DE LA LANDING
- Hero con título "Directo al punto: cuánto dinero pierde tu negocio y dónde.", subtítulo, ticket de comanda animado con fugas de ejemplo ("Restaurante de ejemplo, datos ficticios") y CTAs.
- LA BARRA (interactiva): "¿Qué te duele hoy?" con tarjetas seleccionables (Se tira comida, Vendo mucho pero gano poco, Faltantes, Sucursal que rinde menos, Reseñas/quejas, Datos dispersos). Al seleccionar, muestra "Tu pedido" con resumen y botón que precarga el diagnóstico.
- Calculadora interactiva "¿Cuánto se te puede estar yendo?" con ventas, sucursales y % de merma/pérdida (fórmula basada en referencia Champions 12.3 aclarando que es estimación).
- Sección de datos con fuentes (EY, CANIRAC/Expansión, Champions 12.3).
- Proceso de 3 pasos (Semanas 1-2, 3-4, seguimiento semanal).
- La Carta: menú de servicios con diseño de carta de cafetería (Diagnóstico de fuga 30 días, Seguimiento semanal, Voz del cliente, Proyecto a la medida).
- "Trabajamos con lo que ya tienes" (libretas, Excel, POS, ERP, chats).
- Sección Demo con datos de ejemplo.
- Preguntas frecuentes en acordeón y página de Aviso de Privacidad (LFPDPPP México).
- Botón flotante de WhatsApp ("Hola, quiero mi diagnóstico de Grain") y barra de navegación fija.

3. FORMULARIO DE DIAGNÓSTICO, IA Y BASE DE DATOS
- Formulario en dos tiempos: (a) Preguntas operativas precargadas desde La Barra + recomendación inmediata; (b) Datos de contacto (nombre, negocio, correo, WhatsApp, aviso de privacidad).
- Tabla en base de datos para guardar cada diagnóstico (id, fecha, nombre, negocio, correo, whatsapp, giro, sucursales, registro_ventas, preocupaciones, detalle, prediagnostico_texto, estado="nuevo", notas).
- Generación de prediagnóstico con IA siguiendo el prompt de consultor senior de Grain Consulting especificado en el documento, cálido, profesional, de máximo 1 página sin inventar cifras.
- Generación y descarga/vista previa del PDF con plantilla de marca Grain (logo horizontal, fecha, estructura de prediagnóstico y firma del fundador).
- Envío de confirmación por correo y protección contra spam.

4. PANEL /admin PROTEGIDO
- Vista interna protegida con inicio de sesión para el equipo de Grain.
- Tabla y tarjetas de solicitudes con filtros por estado (nuevo, contactado, llamada agendada, piloto, cliente, descartado), visualización del prediagnóstico generado y campo para notas internas.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/09fbd695-6266-4090-9f9a-b54c3b77cf19).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
