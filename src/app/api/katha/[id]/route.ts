import { NextRequest, NextResponse } from "next/server";
import { getChapterById } from "@/data/chapters";
import { UI_STRINGS } from "@/data/ui-strings";
import { FREE_KATHA_LIMIT } from "@/lib/constants";
import { getCurrentStoredUser } from "@/lib/server/auth";
import { ChapterPreview, LanguageCode } from "@/types/katha";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const rawId = Number(context.params?.id || 1);
  if (!Number.isInteger(rawId) || rawId < 1 || rawId > 20) {
    return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
  }

  const langParam = req.nextUrl.searchParams.get("lang") || "en";
  const lang: LanguageCode =
    langParam in UI_STRINGS ? (langParam as LanguageCode) : "en";

  const chapter = getChapterById(lang, rawId);
  if (!chapter) {
    return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
  }

  const isFree = chapter.id <= FREE_KATHA_LIMIT;
  const user = await getCurrentStoredUser();
  const hasFullAccess = Boolean(user && (user.unlocked || user.role === "admin"));
  const unlocked = isFree || hasFullAccess;

  const preview: ChapterPreview = {
    id: chapter.id,
    slug: chapter.slug,
    title: chapter.title,
    subtitle: chapter.subtitle,
    summary: chapter.summary,
    durationMinutes: chapter.durationMinutes,
    image: chapter.media.image,
    sanskritMantra: chapter.mantra.sanskrit,
    isFree,
    unlocked,
  };

  if (!unlocked) {
    // Strictly omit story sections, Aunty narration text, mantra meanings, and lessons
    return NextResponse.json({
      unlocked: false,
      isFree: false,
      preview,
      chapter: null,
    });
  }

  return NextResponse.json({
    unlocked: true,
    isFree,
    preview,
    chapter,
  });
}
