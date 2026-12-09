// TEMPORAL: verificación de las fuentes de Croma con una sola placa fija. Se elimina después de probar.
import { connection } from "next/server";
import { getCallao, getCaptureOrders, getSatLima, getSbs, getSunarpVehicle, getSutran } from "@/lib/croma";

const PLACA = "F3H792";

export async function GET() {
  await connection();
  const names = ["sunarp", "sat_lima", "capturas", "sutran", "callao", "sbs"];
  const r = await Promise.allSettled([
    getSunarpVehicle(PLACA),
    getSatLima(PLACA),
    getCaptureOrders(PLACA),
    getSutran(PLACA),
    getCallao(PLACA),
    getSbs(PLACA),
  ]);
  return Response.json(
    Object.fromEntries(r.map((x, i) => [names[i], x.status === "fulfilled" ? x.value : { error: String(x.reason) }])),
  );
}
