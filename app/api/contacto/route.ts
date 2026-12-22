import { NextResponse } from "next/server";

/**
 * Recepción de solicitudes de cotización.
 *
 * Valida la solicitud y la entrega por correo a la casilla comercial.
 *
 * El transporte es Resend, por su API HTTP: no agrega dependencias ni
 * requiere un servidor SMTP propio. Se configura con dos variables de
 * entorno (ver .env.example):
 *
 *   RESEND_API_KEY   Clave de la cuenta de Resend
 *   LEAD_TO_EMAIL    Casilla que recibe los leads
 *   LEAD_FROM_EMAIL  Remitente verificado en el dominio (opcional)
 *
 * Sin esas variables el handler NO finge haber enviado nada: en producción
 * responde con error para que el visitante vea el aviso con el teléfono, en
 * lugar de recibir un "solicitud enviada" por un correo que nunca salió.
 * Durante una campaña pagada, un lead perdido en silencio es dinero perdido
 * sin rastro. En desarrollo registra la solicitud en consola y responde bien,
 * para poder probar el formulario sin credenciales.
 */

const MAX_FILE_BYTES = 8 * 1024 * 1024;

interface Submission {
  receivedAt: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  service: string | null;
  message: string;
}

export async function POST(request: Request) {
  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Formato de solicitud inválido." }, { status: 400 });
  }

  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  if (name.length < 2 || message.length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Datos incompletos o inválidos." }, { status: 422 });
  }

  const file = form.get("file");
  if (file instanceof File && file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "El archivo supera los 8 MB." }, { status: 413 });
  }

  const submission: Submission = {
    receivedAt: new Date().toISOString(),
    name,
    email,
    company: String(form.get("company") ?? "").trim() || null,
    phone: String(form.get("phone") ?? "").trim() || null,
    service: String(form.get("service") ?? "").trim() || null,
    message,
  };

  const attachment =
    file instanceof File && file.size > 0 ? file : null;

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;

  if (!apiKey || !to) {
    console.error(
      "[astcorp] Sin transporte de correo configurado (RESEND_API_KEY / LEAD_TO_EMAIL). Solicitud NO entregada:",
      submission,
    );

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "El canal de contacto no está disponible." },
        { status: 503 },
      );
    }

    return NextResponse.json({ ok: true, delivered: false }, { status: 200 });
  }

  try {
    await sendLead({ apiKey, to, submission, attachment });
  } catch (error) {
    console.error("[astcorp] No se pudo entregar la solicitud:", error, submission);
    return NextResponse.json({ error: "No se pudo enviar la solicitud." }, { status: 502 });
  }

  return NextResponse.json({ ok: true, delivered: true }, { status: 200 });
}

/* ------------------------------ Transporte ------------------------------ */

async function sendLead({
  apiKey,
  to,
  submission,
  attachment,
}: {
  apiKey: string;
  to: string;
  submission: Submission;
  attachment: File | null;
}): Promise<void> {
  const from = process.env.LEAD_FROM_EMAIL ?? "ASTCORP Web <onboarding@resend.dev>";

  const payload: Record<string, unknown> = {
    from,
    to: to.split(",").map((address) => address.trim()),
    /* El asesor responde directo al visitante desde su cliente de correo. */
    reply_to: submission.email,
    subject: `Cotización web — ${submission.name}${
      submission.company ? ` (${submission.company})` : ""
    }`,
    text: plainText(submission, attachment),
  };

  if (attachment) {
    const bytes = Buffer.from(await attachment.arrayBuffer());
    payload.attachments = [
      { filename: attachment.name, content: bytes.toString("base64") },
    ];
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Resend respondió ${response.status}: ${await response.text()}`);
  }
}

function plainText(submission: Submission, attachment: File | null): string {
  return [
    "Nueva solicitud de cotización desde el sitio web.",
    "",
    `Nombre:   ${submission.name}`,
    `Email:    ${submission.email}`,
    `Teléfono: ${submission.phone ?? "—"}`,
    `Empresa:  ${submission.company ?? "—"}`,
    `Servicio: ${submission.service ?? "—"}`,
    `Recibida: ${submission.receivedAt}`,
    "",
    "Mensaje:",
    submission.message,
    "",
    attachment ? `Adjunto: ${attachment.name}` : "Sin adjunto.",
  ].join("\n");
}
