
import { NextRequest, NextResponse } from 'next/server';
import connectdb from '../../lib/mongodb/connectDb';
import Game from '../../models/Game';


export async function POST(req: NextRequest) {
  try {
    await connectdb();
    const body = await req.json();

    console.log("📥 Received body:", body);

    const newGame = new Game(body);
    const savedGame= await newGame.save();

    console.log("✅ Saved Game to DB:", savedGame);

    return NextResponse.json({ success: true, data: savedGame });
  } catch (error: any) {
    console.error("API Error saving Game:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}



export async function GET() {
  try {
    await connectdb();
    const games = await Game.find(); // get all games

    const formatted = games.map((game: any) => ({
      id: game._id.toString(),
      name: game.name,
      imageUrl: game.imageUrl,
      rating: game.rating,
      playedHours: game.playedHours,
      userRating: game.userRating,
      userStatus: game.userStatus,
      genres: game.genres,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error('Fetch Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}