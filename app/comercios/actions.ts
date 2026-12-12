"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ActionResult, toActionError } from "@/lib/actions";

import type { Review } from "@/lib/comercios";

export async function createReviewAction(
  retailId: string,
  score: number,
  commentary: string,
): Promise<ActionResult<Review>> {
  try {
    const dto = await apiFetch<ReviewDto>("/api/reviews", {
      method: "POST",
      json: { retailId, score, commentary: commentary.trim() || null },
    });
    revalidatePath(`/comercios/${retailId}`);
    revalidatePath("/mapa");
    return {
      ok: true,
      data: {
        id: dto.id,
        retailId: dto.retailId,
        userName: dto.userName?.trim() || "Vos",
        score: Number(dto.score),
        commentary: dto.commentary ?? undefined,
        createdAt: dto.createdAt,
      },
    };
  } catch (error) {
    return toActionError(error) as ActionResult<Review>;
  }
}

export async function createReportAction(
  priceId: string,
  newValue: number,
  description?: string,
): Promise<ActionResult<void>> {
  try {
    await apiFetch("/api/reports", {
      method: "POST",
      json: {
        priceId,
        newValue,
        description: description?.trim() || null,
      },
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return toActionError(error);
  }
}

type ReviewDto = {
  id: string;
  score: number;
  commentary?: string | null;
  userId: string;
  userName?: string | null;
  retailId: string;
  createdAt: string;
};
