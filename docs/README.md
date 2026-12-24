# Documentación del proyecto

Este índice separa la documentación vigente de las evidencias históricas. Para conocer el estado actual conviene comenzar por el README principal, el cierre `1.2.0` y el stack; los documentos de versiones anteriores no deben interpretarse como instrucciones operativas actuales.

## Vista general

- [`../README.md`](../README.md): propósito, funciones, ejecución y estado vigente.
- [`release-v1.2.0.md`](release-v1.2.0.md): alcance y validación de la versión activa.
- [`stack-tecnologico.md`](stack-tecnologico.md): tecnologías, responsabilidades, decisiones y límites.

![Arquitectura general](images/arquitectura-general.svg)

## Operación y despliegue

- [`TODO-pruebas.md`](TODO-pruebas.md): controles manuales pendientes que no bloquean la versión.

![Flujo de actualización y despliegue](images/flujo-actualizacion-despliegue.svg)

## Datos y mantenimiento

- [`../data/README.md`](../data/README.md): contrato de los JSON y reglas de integridad.
- [`actualizacion-de-datos.md`](actualizacion-de-datos.md): procedimiento para detectar, revisar y publicar datos de una nueva versión de Valheim.
- [`roadmap-actualizacion.md`](roadmap-actualizacion.md): estado de los bloques del actualizador y pausa hasta Valheim `1.0`.
- [`../CHANGELOG.md`](../CHANGELOG.md): historial consolidado de cambios publicados.

![Estructura del repositorio](images/estructura-repositorio.svg)

## Evidencia histórica

Estos archivos justifican cierres y decisiones anteriores; sus conteos y estados corresponden a la fecha indicada en cada documento.

- [`release-v1.md`](release-v1.md): cierre de la primera versión estable.
- [`auditoria-consumibles-equipo-0.221.12.md`](auditoria-consumibles-equipo-0.221.12.md): evaluación editorial de candidatos funcionales.
- [`cierre-validaciones-0.1.25.md`](cierre-validaciones-0.1.25.md): reconciliación que cerró las diferencias conocidas del catálogo.

## Regla de mantenimiento

GitHub y los JSON versionados son la fuente de verdad. Todo cambio de datos debe pasar por revisión humana, pruebas e integración en `main`.
