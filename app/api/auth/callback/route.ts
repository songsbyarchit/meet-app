import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.redirect(new URL("/discover", "http://localhost:3000"));
}
