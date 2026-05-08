const { addonBuilder, serveHTTP } = require("stremio-addon-sdk");

const TMDB_API_KEY = "YOUR_TMDB_API_KEY";

// -------------------------------------
// GET CONTENT RATING
// -------------------------------------

async function getContentRating(id, type = "movie") {

  try {

    let url;

    if (type === "movie") {

      url =
        `https://api.themoviedb.org/3/movie/${id}/release_dates?api_key=${TMDB_API_KEY}`;

    } else {

      url =
        `https://api.themoviedb.org/3/tv/${id}/content_ratings?api_key=${TMDB_API_KEY}`;
    }

    const response = await fetch(url);

    const data = await response.json();

    // MOVIES
    if (type === "movie") {

      const usRelease = data.results?.find(
        r => r.iso_3166_1 === "US"
      );

      const release = usRelease?.release_dates?.find(
        r => r.certification
      );

      return {
        rating: release?.certification || null,
        descriptors: []
      };
    }

    // TV
    const usRating = data.results?.find(
      r => r.iso_3166_1 === "US"
    );

    return {
      rating: usRating?.rating || null,
      descriptors: usRating?.descriptors || []
    };

  } catch (err) {

    console.error(err);

    return {
      rating: null,
      descriptors: []
    };
  }
}

// -------------------------------------
// STREMIO ADDON
// -------------------------------------

const builder = new addonBuilder({

  id: "org.example.tmdbaddon",

  version: "1.0.0",

  name: "TMDB Rating Addon",

  resources: ["meta"],

  types: ["movie", "series"],

  catalogs: []
});

// -------------------------------------
// META HANDLER
// -------------------------------------

builder.defineMetaHandler(async function(args) {

  let tmdbId;
  let tmdbType;

  if (args.type === "movie") {

    tmdbId = 550;

    tmdbType = "movie";

  } else {

    tmdbId = 1399;

    tmdbType = "tv";
  }

  const ratingData =
    await getContentRating(
      tmdbId,
      tmdbType
    );

  return {

    meta: {

      id: args.id,

      type: args.type,

      name: "Example Metadata",

      description:
        `Rating: ${ratingData.rating}\n` +
        `Descriptors: ${ratingData.descriptors.join(", ")}`
    }
  };
});

// -------------------------------------
// START SERVER
// -------------------------------------

serveHTTP(builder.getInterface(), {
  port: 3000
});

console.log("Addon running on port 3000");
