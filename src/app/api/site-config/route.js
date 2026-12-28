import { NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/mongo";
import Redirect from "@/models/Redirect";
import Maintenance from "@/models/maintenanceSchema";

export const dynamic = "force-dynamic";

// Everything the middleware needs before a page, in one request.
export async function GET() {
  try {
    await connectMongoDB();
    const [redirects, maintenance] = await Promise.all([
      Redirect.find({ active: { $ne: false } }).select("fromUrl toUrl").lean(),
      Maintenance.findOne().select("maintenanceMode").lean(),
    ]);

    return NextResponse.json({
      maintenanceMode: Boolean(maintenance?.maintenanceMode),
      redirects: redirects.map((r) => [r.fromUrl, r.toUrl]),
    });
  } catch (err) {
    console.error("[SITE CONFIG] Error:", err.message);
    return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  }
}
