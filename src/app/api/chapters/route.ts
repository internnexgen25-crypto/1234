import { NextRequest, NextResponse } from "next/server";
import { getChapters } from "@/data/chapters";
import { UI_STRINGS } from "@/data/ui-strings";
import { FREE_KATHA_LIMIT } from "@/lib/constants";
import { getCurrentStoredUser } from "@/lib/server/auth";
import { ChapterPreview, LanguageCode } from "@/types/katha";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const langParam = req.nextUrl.searchParams.get("lang") || "en";
  const lang: LanguageCode =
    langParam in UI_STRINGS ? (langParam as LanguageCode) : "en";

  const user = await getCurrentStoredUser();
  const hasFullAccess = Boolean(user && (user.unlocked || user.role === "admin"));
  const chapters = getChapters(lang);

  const previews: ChapterPreview[] = chapters.map((c) => {
    const isFree = c.id <= FREE_KATHA_LIMIT;
    const unlocked = isFree || hasFullAccess;
    return {
      id: c.id,
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      summary: c.summary,
      durationMinutes: c.durationMinutes,
      image: c.media.image,
      sanskritMantra: c.mantra.sanskrit,
      isFree,
      unlocked,
    };
  });

  return NextResponse.json({ chapters: previews, hasFullAccess });
}

