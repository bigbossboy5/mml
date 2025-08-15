import { NextResponse,NextRequest } from 'next/server';
import connectdb from '../../lib/mongodb/connectDb';
import Anime from '../../models/Anime';
import { NextApiRequest, NextApiResponse } from 'next';
import mongoose from 'mongoose';



export async function POST(req: NextRequest) {
  try {
    await connectdb();
    const body = await req.json();

    console.log("📥 Received body:", body);

    const newAnime = new Anime(body);
    const savedAnime= await newAnime.save();

    console.log("✅ Saved Anime to DB:", savedAnime);

    return NextResponse.json({ success: true, data: savedAnime });
  } catch (error: any) {
    console.error("API Error saving Anime:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}


export async function GET() {
  try {
    await connectdb();
    const animes = await Anime.find(); // Get all anime entries
    const formatted = animes.map((anime: any) => ({
      id: anime._id.toString(),
      title: anime.title,
      type: anime.type,
      imageUrl: anime.imageUrl,
      episodes: anime.episodes,
      rating: anime.rating,
      description: anime.description,
      watchedEpisodes: anime.watchedEpisodes,
      userRating: anime.userRating,
      userStatus: anime.userStatus,
    }));
    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error('Fetch Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}