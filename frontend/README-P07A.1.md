# Paquete 07A.1 — Tutorías libres
Extraer sobre 07A con servidor detenido y copia de seguridad. Ejecutar prisma validate, db push y generate con --config prisma7.config.ts, luego npm run typecheck y npm run dev. No aceptar pérdida de datos. No requiere dependencias ni secretos nuevos.
Los cuatro campos nuevos son opcionales (topics tiene valor por defecto vacío). Se conserva subjectId para registros previos. La búsqueda textual es insensible a mayúsculas excepto coincidencia exacta de etiquetas topics. Los filtros de modalidad son exactos. No incluye reservas ni pagos.
Pruebas: publicar sin clasificación, publicar con clasificación, buscar por carrera o temática, filtrar por área/modalidad/precio, pausar/reactivar, agregar y retirar horarios. Comprobar servicios previos.
