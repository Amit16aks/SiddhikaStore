import { NextResponse } from "next/server";
import { validatePromoCode } from "@/app/actions/promo";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { code, subtotal } = body;
    if (!code) {
      return NextResponse.json({ success: false, error: "Code is required" }, { status: 400 });
    }
    const result = await validatePromoCode(code, Number(subtotal || 0));
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 });
  }
}
