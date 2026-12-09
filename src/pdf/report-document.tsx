import path from "node:path";
import { Circle, Document, Font, Page, Path, Rect, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { site } from "@/lib/config";
import { formatPlate } from "@/lib/plate";
import { allTickets, satTaxDebts, titleCase, type FullReportData } from "@/lib/report";
import { formatDate, type Validity } from "@/lib/vehicle-data";

// Mismas fuentes y colores que el sitio.
const fontDir = path.join(process.cwd(), "src/pdf/fonts");
Font.register({
  family: "Geist",
  fonts: [
    { src: path.join(fontDir, "geist-latin-500-normal.woff"), fontWeight: 500 },
    { src: path.join(fontDir, "geist-latin-600-normal.woff"), fontWeight: 600 },
  ],
});
Font.register({
  family: "Instrument",
  fonts: [
    { src: path.join(fontDir, "instrument-sans-latin-400-normal.woff"), fontWeight: 400 },
    { src: path.join(fontDir, "instrument-sans-latin-600-normal.woff"), fontWeight: 600 },
  ],
});
Font.register({ family: "Mono", src: path.join(fontDir, "jetbrains-mono-latin-400-normal.woff") });
Font.registerHyphenationCallback((word) => [word]); // no cortar palabras con guiones

const ACCENT = "#2457e6";

/** Logo: el mismo ícono del sitio (placa con lupa) y el nombre en Geist. */
function Logo() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Svg width={22} height={22} viewBox="0 0 32 32">
        <Rect x={0} y={0} width={32} height={32} rx={8.5} fill={ACCENT} />
        <Rect x={5} y={9} width={22} height={15} rx={3.2} fill="#ffffff" />
        <Path d="M8.2 9h15.6a3.2 3.2 0 0 1 3.2 3.2v.3H5v-.3A3.2 3.2 0 0 1 8.2 9z" fill="#0b0d12" />
        <Circle cx={15} cy={17.6} r={3.3} stroke={ACCENT} strokeWidth={1.9} fill="none" />
        <Path d="M17.5 20.1l2.6 2.4" stroke={ACCENT} strokeWidth={1.9} strokeLinecap="round" />
      </Svg>
      <Text style={{ fontFamily: "Geist", fontWeight: 600, fontSize: 15, letterSpacing: -0.6, marginLeft: 6 }}>{site.name}</Text>
    </View>
  );
}

const c = {
  ink: "#0b0d12",
  ink2: "#262c33",
  muted: "#5c6470",
  faint: "#8a9099",
  line: "#e5e6ea",
  paper: "#f3f4f7",
  card: "#ffffff",
  signal: "#ffc93c",
  ok: "#0d6e52",
  okSoft: "#dcefe6",
  warn: "#9a5f00",
  warnSoft: "#f8ead0",
  bad: "#ad3326",
  badSoft: "#f6dcd7",
};

const tone = {
  ok: { bg: c.okSoft, fg: c.ok },
  warn: { bg: c.warnSoft, fg: c.warn },
  bad: { bg: c.badSoft, fg: c.bad },
  neutral: { bg: c.paper, fg: c.muted },
};

const s = StyleSheet.create({
  page: { fontFamily: "Instrument", fontSize: 9.5, color: c.ink, paddingTop: 36, paddingBottom: 64, paddingHorizontal: 40 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 14, marginBottom: 18, borderBottomWidth: 1, borderBottomColor: c.line },
  headerRight: { alignItems: "flex-end" },
  eyebrow: { fontFamily: "Mono", fontSize: 7, letterSpacing: 1.2, color: c.faint, textTransform: "uppercase" },
  hero: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 4, marginBottom: 18 },
  title: { fontFamily: "Geist", fontWeight: 600, fontSize: 26, letterSpacing: -0.6, marginTop: 4 },
  subtitle: { color: c.muted, fontSize: 10, marginTop: 3 },
  plate: { borderWidth: 2, borderColor: c.ink, borderRadius: 6, width: 132, overflow: "hidden", backgroundColor: "#ffffff" },
  plateBand: { backgroundColor: c.ink, color: "#ffffff", fontSize: 5.5, letterSpacing: 3, textAlign: "center", paddingVertical: 1.5, fontWeight: 600 },
  plateText: { fontFamily: "Geist", fontWeight: 600, fontSize: 22, letterSpacing: 2.5, textAlign: "center", paddingVertical: 5 },
  alert: { borderRadius: 8, padding: 10, marginBottom: 14, borderWidth: 1 },
  alertTitle: { fontWeight: 600, fontSize: 10, marginBottom: 3 },
  section: { borderWidth: 1, borderColor: c.line, borderRadius: 10, backgroundColor: c.card, marginBottom: 12 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: c.line },
  sectionTitle: { fontFamily: "Geist", fontWeight: 600, fontSize: 12.5, marginTop: 2 },
  rows: { paddingHorizontal: 14, paddingVertical: 2 },
  row: { flexDirection: "row", paddingVertical: 6.5, borderBottomWidth: 0.75, borderBottomColor: c.line, borderBottomStyle: "dashed" },
  rowLast: { borderBottomWidth: 0 },
  label: { width: "38%", color: c.muted },
  hint: { fontSize: 7.5, color: c.faint, marginTop: 1 },
  value: { width: "62%", fontWeight: 600 },
  mono: { fontFamily: "Mono", fontWeight: 400, letterSpacing: 0.3 },
  pill: { flexDirection: "row", alignItems: "center", borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  pillDot: { width: 4, height: 4, borderRadius: 2, marginRight: 4 },
  pillText: { fontSize: 8, fontWeight: 600 },
  empty: { color: c.muted, paddingVertical: 9 },
  historyBox: { backgroundColor: c.paper, borderRadius: 6, padding: 9, marginHorizontal: 14, marginBottom: 10 },
  historyRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 2.5, fontSize: 8.5 },
  checklist: { borderWidth: 1, borderColor: c.ink, borderRadius: 10, padding: 12, marginTop: 2 },
  checkItem: { flexDirection: "row", marginTop: 5 },
  checkBox: { width: 8, height: 8, borderWidth: 1, borderColor: c.ink, borderRadius: 2, marginRight: 7, marginTop: 1.5 },
  footer: { position: "absolute", bottom: 24, left: 40, right: 40, borderTopWidth: 1, borderTopColor: c.line, paddingTop: 8, flexDirection: "row", justifyContent: "space-between", gap: 20 },
  footerText: { fontSize: 6.8, color: c.faint, lineHeight: 1.45, flex: 1 },
  pageNum: { fontSize: 7, color: c.faint },
});

function Pill({ v }: { v: Pick<Validity, "tone" | "label"> }) {
  const t = tone[v.tone];
  return (
    <View style={[s.pill, { backgroundColor: t.bg }]}>
      <View style={[s.pillDot, { backgroundColor: t.fg }]} />
      <Text style={[s.pillText, { color: t.fg }]}>{v.label}</Text>
    </View>
  );
}

function Section({
  eyebrow,
  title,
  pill,
  wrap = false,
  children,
}: {
  eyebrow: string;
  title: string;
  pill?: Pick<Validity, "tone" | "label"> | null;
  wrap?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={s.section} wrap={wrap}>
      <View style={s.sectionHead}>
        <View>
          <Text style={s.eyebrow}>{eyebrow}</Text>
          <Text style={s.sectionTitle}>{title}</Text>
        </View>
        {pill && <Pill v={pill} />}
      </View>
      {children}
    </View>
  );
}

type RowData = { label: string; value: string; mono?: boolean; hint?: string };

function Rows({ rows }: { rows: RowData[] }) {
  return (
    <View style={s.rows}>
      {rows.map((r, i) => (
        <View key={r.label} style={[s.row, i === rows.length - 1 ? s.rowLast : {}]}>
          <View style={s.label}>
            <Text>{r.label}</Text>
            {r.hint && <Text style={s.hint}>{r.hint}</Text>}
          </View>
          <Text style={[s.value, r.mono ? s.mono : {}]}>{r.value || "—"}</Text>
        </View>
      ))}
    </View>
  );
}

export function ReportDocument({
  placa,
  orderId,
  report,
  example = false,
}: {
  placa: string;
  orderId: string;
  report: FullReportData;
  example?: boolean;
}) {
  const { vehicle, sunarp, soat, sbs, inspections, latest, soatV, rtV, alerts, generated, capture, satLima } = report;
  const plate = formatPlate(placa);
  const hasAlerts = alerts.length > 0;
  const hasBad = alerts.some((a) => a.tone === "bad");
  const alertTone = hasBad ? tone.bad : hasAlerts ? tone.warn : tone.ok;
  const tickets = allTickets(report);
  const taxes = satTaxDebts(report);
  const down = "La fuente no respondió al generar este documento.";
  const theftBad = Boolean(sunarp?.theftAlert) || Boolean(capture?.hasOrder);

  return (
    <Document
      title={`Reporte vehicular ${plate} · ${site.name}`}
      author={site.name}
      subject={`${titleCase(`${vehicle.marca} ${vehicle.modelo}`)} · ${plate}`}
      creator={site.name}
      producer={site.name}
      language="es-PE"
    >
      <Page size="A4" style={s.page}>
        <View style={s.header} fixed>
          <Logo />
          <View style={s.headerRight}>
            <Text style={s.eyebrow}>{example ? "Reporte de ejemplo · datos ficticios" : "Reporte vehicular completo"}</Text>
            <Text style={{ fontSize: 8, color: c.muted, marginTop: 2 }}>plaquita.site</Text>
          </View>
        </View>

        <View style={s.hero}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={s.eyebrow}>Consultado el {generated}</Text>
            <Text style={s.title}>{titleCase(`${vehicle.marca} ${vehicle.modelo}`)}</Text>
            <Text style={s.subtitle}>{titleCase(vehicle.color)}</Text>
          </View>
          <View style={s.plate}>
            <Text style={s.plateBand}>PERÚ</Text>
            <Text style={s.plateText}>{plate}</Text>
          </View>
        </View>

        <View style={[s.alert, { backgroundColor: alertTone.bg, borderColor: alertTone.fg }]} wrap={false}>
          <Text style={[s.alertTitle, { color: alertTone.fg }]}>
            {hasAlerts ? "Puntos a revisar" : "Sin alertas en los registros consultados"}
          </Text>
          {hasAlerts ? (
            alerts.map((a) => (
              <Text key={a.text} style={{ color: a.tone === "bad" ? c.bad : c.ink2, marginTop: 2 }}>
                •  {a.text}
              </Text>
            ))
          ) : (
            <Text style={{ color: c.ink2 }}>
              Sin papeletas, deudas, alertas de robo ni orden de captura; SOAT y revisión técnica en regla. Aun así, compara
              los datos con el vehículo y sus documentos.
            </Text>
          )}
        </View>

        <Section eyebrow="Registro vehicular" title="Identidad del vehículo">
          <Rows
            rows={[
              { label: "Placa", value: formatPlate(vehicle.placa || placa), mono: true },
              { label: "Marca", value: vehicle.marca },
              { label: "Modelo", value: vehicle.modelo },
              { label: "Color", value: vehicle.color },
              ...(sunarp?.modelYear ? [{ label: "Año del modelo", value: sunarp.modelYear }] : []),
              ...(sunarp?.status ? [{ label: "Estado registral", value: titleCase(sunarp.status) }] : []),
              ...(sunarp?.registryOffice ? [{ label: "Oficina registral", value: titleCase(sunarp.registryOffice) }] : []),
              ...(sunarp?.previousPlate ? [{ label: "Placa anterior", value: sunarp.previousPlate, mono: true }] : []),
              { label: "N° de serie", value: vehicle.serie, mono: true, hint: "Tarjeta de propiedad" },
              { label: "VIN", value: vehicle.vin, mono: true, hint: "Parabrisas y chasis" },
              { label: "N° de motor", value: vehicle.motor, mono: true, hint: "Bloque del motor" },
            ]}
          />
        </Section>

        <Section
          eyebrow="SUNARP · SAT Lima"
          title="Robo y orden de captura"
          pill={sunarp === undefined && capture === undefined ? null : theftBad ? { tone: "bad", label: "Con alerta" } : { tone: "ok", label: "Sin alertas" }}
        >
          <Rows
            rows={[
              { label: "Alerta de robo", hint: "SUNARP", value: sunarp === undefined ? "La fuente no respondió" : sunarp?.theftAlert || "Sin alerta de robo registrada" },
              {
                label: "Orden de captura",
                hint: "Provincia de Lima",
                value: capture === undefined ? "La fuente no respondió" : capture.hasOrder ? capture.message || "Tiene orden de captura" : "Sin orden de captura",
              },
              ...(sunarp?.annotations ? [{ label: "Anotaciones registrales", value: sunarp.annotations }] : []),
            ]}
          />
        </Section>

        <Section
          eyebrow="SAT Lima · SUTRAN · Callao"
          title="Papeletas e infracciones"
          wrap={tickets.length > 8}
          pill={tickets.length > 0 ? { tone: "bad", label: `${tickets.length} registrada${tickets.length === 1 ? "" : "s"}` } : { tone: "ok", label: "Sin papeletas" }}
        >
          {tickets.length === 0 ? (
            <View style={s.rows}>
              <Text style={s.empty}>No encontramos papeletas ni infracciones pendientes en las fuentes consultadas.</Text>
            </View>
          ) : (
            <Rows
              rows={tickets.map((t) => ({
                label: `${t.source}${t.code ? ` · ${t.code}` : ""}`,
                hint: [t.number ? `N° ${t.number}` : "", t.date ? formatDate(t.date) : ""].filter(Boolean).join(" · "),
                value: `${t.detail || "Infracción"}${t.amount ? `  ·  S/ ${t.amount.toFixed(2)}` : ""}`,
              }))}
            />
          )}
        </Section>

        <Section
          eyebrow="SAT Lima"
          title="Impuesto vehicular y otras deudas"
          pill={satLima === undefined ? null : taxes.length > 0 ? { tone: "bad", label: "Con deuda" } : { tone: "ok", label: "Sin deuda" }}
        >
          {satLima === undefined ? (
            <View style={s.rows}><Text style={s.empty}>{down}</Text></View>
          ) : taxes.length === 0 ? (
            <View style={s.rows}>
              <Text style={s.empty}>Sin deudas de impuesto vehicular ni otras deudas pendientes en el SAT de Lima.</Text>
            </View>
          ) : (
            <Rows rows={taxes.map((d) => ({ label: `${d.group || "Deuda"}${d.year ? ` ${d.year}` : ""}`, value: `S/ ${d.amount.toFixed(2)}`, hint: d.dueDate ? `Vence ${formatDate(d.dueDate)}` : undefined }))} />
          )}
        </Section>

        <Section eyebrow="Seguro obligatorio" title="SOAT" pill={soatV}>
          {soat === undefined ? (
            <View style={s.rows}>
              <Text style={s.empty}>La fuente no respondió al generar este documento.</Text>
            </View>
          ) : soat === null ? (
            <View style={s.rows}>
              <Text style={s.empty}>No se encontró un SOAT registrado para esta placa.</Text>
            </View>
          ) : (
            <Rows
              rows={[
                { label: "Estado", value: soatV?.detail ? `${soatV.label} · ${soatV.detail}` : soat.estado },
                { label: "Aseguradora", value: soat.compania },
                { label: "N° de póliza", value: soat.poliza, mono: true },
                { label: "Vigencia", value: `${formatDate(soat.inicio)}  –  ${formatDate(soat.fin)}` },
              ]}
            />
          )}
        </Section>

        <Section
          eyebrow="SBS"
          title="Siniestros y seguros"
          pill={sbs ? (sbs.accidentCount > 0 ? { tone: "warn", label: `${sbs.accidentCount} siniestro${sbs.accidentCount === 1 ? "" : "s"}` } : { tone: "ok", label: "Sin siniestros" }) : null}
        >
          {sbs === undefined ? (
            <View style={s.rows}><Text style={s.empty}>{down}</Text></View>
          ) : sbs === null ? (
            <View style={s.rows}><Text style={s.empty}>La SBS no tiene registros de seguros para esta placa.</Text></View>
          ) : (
            <>
              <Rows
                rows={[
                  { label: "Siniestros cubiertos por SOAT", hint: "Últimos 5 años", value: String(sbs.accidentCount) },
                  {
                    label: "Seguro vehicular",
                    value: sbs.vehicleInsurance.length === 0 ? "Sin pólizas registradas" : sbs.vehicleInsurance.map((p) => `${titleCase(p.company)} (${p.status.toLowerCase()})`).join(", "),
                  },
                ]}
              />
              {sbs.soat.length > 0 && (
                <View style={s.historyBox}>
                  <Text style={[s.eyebrow, { marginBottom: 4 }]}>Historial de SOAT</Text>
                  {sbs.soat.map((p, i) => (
                    <View key={`${p.number}-${i}`} style={s.historyRow}>
                      <Text>{titleCase(p.company)}</Text>
                      <Text style={{ color: c.muted }}>
                        {formatDate(p.start)} – {formatDate(p.end)} · {p.status.toLowerCase()}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </Section>

        <Section eyebrow="Inspección técnica" title="Revisión técnica" pill={rtV}>
          {inspections === undefined ? (
            <View style={s.rows}>
              <Text style={s.empty}>La fuente no respondió al generar este documento.</Text>
            </View>
          ) : !latest ? (
            <View style={s.rows}>
              <Text style={s.empty}>
                No hay revisiones técnicas registradas. Los vehículos particulares la pasan a partir de su cuarto año.
              </Text>
            </View>
          ) : (
            <>
              <Rows
                rows={[
                  { label: "Último certificado", value: latest.certificado, mono: true },
                  { label: "Resultado", value: latest.resultado },
                  { label: "Vigencia", value: `${formatDate(latest.desde)}  –  ${formatDate(latest.hasta)}` },
                  { label: "Centro de inspección", value: latest.empresa },
                  ...(latest.observaciones ? [{ label: "Observaciones", value: latest.observaciones }] : []),
                ]}
              />
              {inspections.length > 1 && (
                <View style={s.historyBox}>
                  <Text style={[s.eyebrow, { marginBottom: 4 }]}>Historial</Text>
                  {inspections.slice(1).map((i) => (
                    <View key={i.certificado + i.hasta} style={s.historyRow}>
                      <Text style={s.mono}>{i.certificado}</Text>
                      <Text style={{ color: c.muted }}>
                        {formatDate(i.desde)} – {formatDate(i.hasta)} · {i.resultado}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </Section>

        <View style={s.checklist} wrap={false}>
          <Text style={{ fontFamily: "Geist", fontWeight: 600, fontSize: 11.5 }}>En persona, comprueba que:</Text>
          {[
            "El VIN del parabrisas y del chasis sea igual al de este reporte.",
            "El N° de motor coincida con el grabado en el bloque.",
            "El color sea el registrado (o que el cambio de color esté inscrito).",
            "El vendedor tenga la tarjeta de propiedad original a su nombre.",
            "Nunca adelantes dinero antes de ver el vehículo y sus documentos originales.",
          ].map((t) => (
            <View key={t} style={s.checkItem}>
              <View style={s.checkBox} />
              <Text style={{ flex: 1, color: c.ink2 }}>{t}</Text>
            </View>
          ))}
        </View>

        <View style={s.footer} fixed>
          <Text style={s.footerText}>
            Información obtenida de registros públicos el {generated} · {site.name} es un servicio independiente: no
            está afiliado a SUNARP, al MTC, a la SBS, al SAT ni a SUTRAN. Los datos pueden tener retrasos respecto a la fuente original;
            verifica los documentos originales antes de comprar.{" "}
            {example ? "Documento de ejemplo con datos ficticios." : `Operación N° ${orderId}.`}
          </Text>
          <Text style={s.pageNum} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
