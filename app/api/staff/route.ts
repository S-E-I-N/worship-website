import { z } from "zod";
import { interval, localDay, occurs } from "../../calendar";
import { siteIds, templeSchema } from "../../schema";
import { isStaff, readEdition, saveEdition } from "../../store";

const change = z.object({
  action: z.enum(["save", "publish", "discard"]),
  revision: z.number().int().nonnegative(),
  sites: z.array(templeSchema).length(siteIds.length).optional(),
});

function reply(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export function GET(request: Request) {
  if (!isStaff(request))
    return reply({ error: "Enter the local staff access key." }, 401);
  return reply(readEdition());
}

export async function POST(request: Request) {
  if (!isStaff(request))
    return reply({ error: "Sign in again to edit this schedule." }, 401);
  const body = await request.json().catch(() => null);
  const parsed = change.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return reply(
      { error: issue.path.join(" · ") + " — " + issue.message },
      400,
    );
  }
  const { revision, sites, action } = parsed.data;
  const edition = readEdition();
  if (edition.revision !== revision) {
    return reply(
      { error: "Another editor changed this schedule. Reload before editing." },
      409,
    );
  }
  if (action === "save") {
    if (!sites || sites.some((s, index) => s.id !== siteIds[index]))
      return reply({ error: "Check all three locations." }, 400);
    for (const site of sites) {
      for (const item of site.events) {
        if (!interval(localDay(item.date), item))
          return reply(
            {
              error:
                "Check the Pacific start and end times for " + item.name + ".",
            },
            400,
          );
      }
      for (const item of site.programs) {
        if (
          item.start === item.end ||
          item.skip.some((date) => !occurs(item, localDay(date)))
        ) {
          return reply(
            {
              error:
                "Check the times and cancellation dates for " + item.name + ".",
            },
            400,
          );
        }
      }
    }
    edition.draft = sites;
  } else {
    if (!edition.draft) return reply({ error: "Save a draft first." }, 400);
    if (action === "publish") edition.published = edition.draft;
    edition.draft = null;
  }
  edition.revision++;
  saveEdition(edition);
  return reply(edition);
}
