import { NextResponse,NextRequest } from 'next/server';
import connectdb from '../../lib/mongodb/connectDb';
import Manga from '../../models/Manga';

export async function POST(req: NextRequest) {
  try {
    await connectdb();
    const body = await req.json();

    console.log("📥 Received body:", body);

    const newManga = new Manga(body);
    const savedManga= await newManga.save();

    console.log("✅ Saved Manga to DB:", savedManga);

    return NextResponse.json({ success: true, data: savedManga });
  } catch (error: any) {
    console.error("API Error saving Manga:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectdb();
    const Mangas = await Manga.find(); // Get all Manga entries
    const formatted = Mangas.map((Manga: any) => ({
      id: Manga._id.toString(),
      title: Manga.title,
      type: Manga.type,
      imageUrl: Manga.imageUrl,
      chapters: Manga.chapters,
      rating: Manga.rating,
      description: Manga.description,
      readedchapters: Manga.readedchapters,
      userRating: Manga.userRating,
      userStatus: Manga.userStatus,
    }));
    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error('Fetch Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}