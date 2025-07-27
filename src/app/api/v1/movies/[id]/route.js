import { applyMovieRateLimit } from "@/lib/rate-limit";

export async function GET(request, { params }) {
  const rateLimitResult = await applyMovieRateLimit(request);
  if (!rateLimitResult.success) {
    return Response.json(
      {
        error: rateLimitResult.error,
        type: "RATE_LIMIT_EXCEEDED",
        retryAfter: rateLimitResult.retryAfter,
      },
      {
        status: 429,
        headers: {
          "Retry-After": rateLimitResult.retryAfter.toString(),
          "X-RateLimit-Limit": "15",
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const { id } = await params;

    const res = await fetch(
      `https://api.watchmode.com/v1/title/${id}/details?apiKey=${process.env.WATCH_MODE_API}`
    );
    const data = await res.json();
    console.log("Raw API data:", data);

    let castCrew = null;
    try {
      const castCrewRes = await fetch(
        `https://api.watchmode.com/v1/title/${id}/cast-crew/?apiKey=${process.env.WATCH_MODE_API}`
      );
      castCrew = await castCrewRes.json();
      console.log("Cast/Crew data:", castCrew);
    } catch (castCrewError) {
      console.error("Error fetching cast/crew data:", castCrewError);
    }

    const transformedData = {
      id: data.id || data.tmdb_id,
      title: data.title || data.name,
      original_title: data.original_title || data.original_name,
      plot_overview: data.plot_overview || data.overview,
      user_rating: data.user_rating || data.vote_average,
      critic_score: data.critic_score || data.rt_score,
      year:
        data.year ||
        (data.release_date ? new Date(data.release_date).getFullYear() : null),
      end_year: data.end_year,
      runtime_minutes: data.runtime_minutes || data.runtime,
      type: data.type || (data.first_air_date ? "tv_series" : "movie"),
      genre_names:
        data.genre_names || (data.genres ? data.genres.map((g) => g.name) : []),
      network_names:
        data.network_names ||
        (data.networks ? data.networks.map((n) => n.name) : []),
      original_language: data.original_language,
      release_date: data.release_date || data.first_air_date,
      imdb_id: data.imdb_id,
      poster: data.poster || data.poster_path,
      posterLarge: data.poster_400 || data.poster_path,
      backdrop: data.backdrop || data.backdrop_path,
      trailer: data.trailer || data.trailer_web,
      cast: castCrew
        ? castCrew
            .filter((person) => person.type === "Cast")
            .map((person) => ({
              name: person.full_name,
              character: person.role,
              headshot:
                person.headshot_url &&
                person.headshot_url !==
                  "https://cdn.watchmode.com/profiles/empty_headshot.jpg"
                  ? person.headshot_url
                  : null,
              order: person.order,
            }))
        : [],
      crew: castCrew
        ? castCrew
            .filter((person) => person.type === "Crew")
            .map((person) => ({
              name: person.full_name,
              job: person.role,
              headshot:
                person.headshot_url &&
                person.headshot_url !==
                  "https://cdn.watchmode.com/profiles/empty_headshot.jpg"
                  ? person.headshot_url
                  : null,
              order: person.order,
            }))
        : [],
    };

    return Response.json(transformedData);
  } catch (error) {
    console.error("Error fetching movie details:", error);
    return Response.json(
      { error: "Failed to fetch movie details" },
      { status: 500 }
    );
  }
}
