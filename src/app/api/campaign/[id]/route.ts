import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { reportServerError } from "@/lib/newrelic";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, { params }: Params) {
  let campaignIdForError = "unknown";

  try {
    const { id } = await params;
    campaignIdForError = id;

    const campaign = await db.campaign.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    return NextResponse.json(campaign);
  } catch (err) {
    reportServerError(err, {
      route: "/api/campaign/[id]",
      method: "GET",
      stage: "campaign_fetch_by_id",
      campaignId: campaignIdForError,
    });
    return NextResponse.json({ error: "Failed to fetch campaign" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: Params
) {
  let campaignIdForError = "unknown";
  let userIdForError = "unknown";

  try {
    const { id } = await params;
    campaignIdForError = id;

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    userIdForError = session.user.id;

    const existingCampaign =
      await db.campaign.findUnique({
        where: { id },
      });

    if (
      !existingCampaign ||
      existingCampaign.userId !==
        session.user.id
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const updated = await db.campaign.update({
      where: { id },
      data: {
        ...(body.title && {
          title: body.title,
        }),
        ...(body.description && {
          description: body.description,
        }),
        ...(body.image && {
          image: body.image,
        }),
        ...(body.status && {
          status: body.status,
        }),
        ...(body.goal && {
          goal: Number(body.goal),
        }),
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    reportServerError(err, {
      route: "/api/campaign/[id]",
      method: "PATCH",
      stage: "campaign_update",
      campaignId: campaignIdForError,
      userId: userIdForError,
    });
    return NextResponse.json(
      { error: "Failed to update campaign" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: Params
) {
  let campaignIdForError = "unknown";
  let userIdForError = "unknown";

  try {
    const { id } = await params;
    campaignIdForError = id;

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    userIdForError = session.user.id;

    const existingCampaign =
      await db.campaign.findUnique({
        where: { id },
      });

    if (
      !existingCampaign ||
      existingCampaign.userId !==
        session.user.id
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    await db.campaign.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (err) {
    reportServerError(err, {
      route: "/api/campaign/[id]",
      method: "DELETE",
      stage: "campaign_delete",
      campaignId: campaignIdForError,
      userId: userIdForError,
    });
    return NextResponse.json(
      { error: "Failed to delete campaign" },
      { status: 500 }
    );
  }
}