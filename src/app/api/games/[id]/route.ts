import { NextRequest,NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import connectdb from '../../../lib/mongodb/connectDb';
import Games from '../../../models/Game';


export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    await connectdb();
    const result = await Games.findByIdAndUpdate(id, {
      playedHours: body.playedHours,
      userRating: body.userRating,
      userStatus: body.userStatus,
    });
    return NextResponse.json({ message: "Updated" });
  } catch (error) {
    return NextResponse.json({ message: "Error", error }, { status: 500 });
  }
}

  


export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectdb();

    const result = await Games.deleteOne({ _id: new ObjectId(params.id) });

    if (result.deletedCount === 1) {
      return new Response(JSON.stringify({ success: true, message: "Games deleted successfully." }), {
        status: 200,
      });
    } else {
      return new Response(JSON.stringify({ success: false, message: "Games not found." }), {
        status: 404,
      });
    }
  } catch (error) {
    console.error("Delete error:", error);
    return new Response(JSON.stringify({ success: false, message: "Failed to delete Games." }), {
      status: 500,
    });
  }
}
