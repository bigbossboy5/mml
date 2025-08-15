import { NextRequest,NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import connectdb from '../../../lib/mongodb/connectDb';
import Anime from '../../../models/Anime';


export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    try {
      await connectdb();
      const body = await req.json();
      const { id } = params;
  
      const result = await Anime.findByIdAndUpdate(id, {
        watchedEpisodes: body.watchedEpisodes,
        userRating: body.userRating,
        userStatus: body.userStatus,
      });
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("PATCH error:", error);
      return NextResponse.json({ success: false, message: "Failed to update anime." }, { status: 500 });
    }
  }
  


export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectdb();

    const result = await Anime.deleteOne({ _id: new ObjectId(params.id) });

    if (result.deletedCount === 1) {
      return new Response(JSON.stringify({ success: true, message: "Anime deleted successfully." }), {
        status: 200,
      });
    } else {
      return new Response(JSON.stringify({ success: false, message: "Anime not found." }), {
        status: 404,
      });
    }
  } catch (error) {
    console.error("Delete error:", error);
    return new Response(JSON.stringify({ success: false, message: "Failed to delete anime." }), {
      status: 500,
    });
  }
}
