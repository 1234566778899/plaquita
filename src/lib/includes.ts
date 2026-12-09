// Lo que trae el reporte completo. Se usa en la portada y en la página de pago.
export const reportIncludes = [
  { title: "Marca, modelo y color", group: "Vehículo" },
  { title: "N° de serie y VIN", group: "Vehículo" },
  { title: "N° de motor", group: "Vehículo" },
  { title: "SOAT vigente o vencido", group: "SOAT" },
  { title: "Aseguradora y póliza", group: "SOAT" },
  { title: "Fecha de vencimiento del SOAT", group: "SOAT" },
  { title: "Última revisión técnica", group: "Revisión técnica" },
  { title: "Resultado y centro de inspección", group: "Revisión técnica" },
  { title: "Historial de revisiones", group: "Revisión técnica" },
  { title: "Alertas y puntos a revisar", group: "Extras" },
  { title: "Reporte en PDF", group: "Extras" },
] as const;
