// Lo que trae el reporte completo. Se usa en la portada y en la página de pago.
export const reportIncludes = [
  { title: "Marca, modelo, color y año", group: "Vehículo" },
  { title: "N° de serie, VIN y motor", group: "Vehículo" },
  { title: "Estado registral en SUNARP", group: "Vehículo" },
  { title: "Alerta de robo (SUNARP)", group: "Robo y deudas" },
  { title: "Orden de captura (SAT Lima)", group: "Robo y deudas" },
  { title: "Papeletas SAT Lima, SUTRAN y Callao", group: "Robo y deudas" },
  { title: "Impuesto vehicular y deudas SAT", group: "Robo y deudas" },
  { title: "SOAT vigente, aseguradora y vencimiento", group: "Seguros" },
  { title: "Siniestros de los últimos 5 años (SBS)", group: "Seguros" },
  { title: "Historial de SOAT y seguro vehicular", group: "Seguros" },
  { title: "Última revisión técnica e historial", group: "Revisión técnica" },
  { title: "Alertas y puntos a revisar", group: "Extras" },
  { title: "Reporte en PDF", group: "Extras" },
] as const;
