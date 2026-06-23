import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    network: "Hyperledger Fabric v2.5",
    mspId: "PlatformMSP",
    timestamp: new Date().toISOString()
  });
}
