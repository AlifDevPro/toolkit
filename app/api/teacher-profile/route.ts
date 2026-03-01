import { NextResponse } from "next/server";

interface TeacherProfile {
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
}

/** Parse teacher profile HTML from faculty.daffodilvarsity.edu.bd/profile/... */
function parseProfileHtml(html: string): TeacherProfile | null {
  try {
    let name = "";
    let designation = "";
    let department = "";
    let email = "";
    let phone = "";

    // Extract from profile rows: <div class="profile-row-left">Label</div><div class="profile-row-right">Value</div>
    const rowRegex = /<div\s+class="profile-row-left">([^<]+)<\/div>\s*<div\s+class="profile-row-right">([^<]*(?:<[^>]+>[^<]*<\/[^>]+>)*[^<]*)<\/div>/gi;
    let match;
    while ((match = rowRegex.exec(html)) !== null) {
      const label = match[1].trim().replace(/\s*:\s*$/, "").toLowerCase();
      const value = match[2].replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
      
      if (label === "name" && !name) name = value;
      else if (label === "designation" && !designation) designation = value;
      else if (label === "department" && !department) department = value;
      else if (label === "e-mail" && !email) email = value;
      else if (label === "cell-phone" && !phone) phone = value;
    }

    // Also try profile-header for name and designation
    const headerMatch = html.match(/<div\s+class="profile-header">\s*<span[^>]*>([^<]+)<\/span>\s*&nbsp;\s*<span[^>]*>([^<]+)<\/span>/i);
    if (headerMatch) {
      if (!name) name = headerMatch[1].trim();
      if (!designation) designation = headerMatch[2].trim();
    }

    if (!name) return null;

    return {
      name,
      designation,
      department,
      email,
      phone,
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
  }

  // Security: only allow faculty.daffodilvarsity.edu.bd
  if (!url.includes("faculty.daffodilvarsity.edu.bd")) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch profile" }, { status: res.status });
    }

    const html = await res.text();
    const profile = parseProfileHtml(html);

    if (!profile) {
      return NextResponse.json({ error: "Failed to parse profile" }, { status: 500 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}
