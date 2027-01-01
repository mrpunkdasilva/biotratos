import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(request: NextRequest) {
  const user = getSessionFromRequest(request);
  return NextResponse.json({ user });
}
