import type { Article } from "./api"

// These evergreen features also provide a small, searchable edition when NewsAPI is unavailable.
function feature(id: string, category: string, title: string, description: string, source: string, url: string, image = "/edition/" + id + ".jpg"): Article {
  return { id, category, title, description, source, url, image, date: "" }
}

export const features = [
  feature("earth", "science", "What Earth’s city lights reveal from space",
    "A river, a coastline or a highway can be traced in the lights of the towns along it. NASA’s Black Marble maps bring together satellite observations made after dark, giving researchers a way to follow how human settlements change over time.",
    "NASA Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/"),
  feature("wind", "business", "Where the next wave of renewable power will come from",
    "How much electricity will wind, solar and hydropower supply by 2031? The International Energy Agency looks at the projects, policies and markets shaping the next five years of renewable energy.",
    "IEA", "https://www.iea.org/reports/renewables-2026"),
  feature("track", "sports", "Inside the record books of the Paris Olympics",
    "In Paris, Armand Duplantis cleared 6.25 metres to claim pole vault gold. Explore the times, distances and final standings across the track and field events.",
    "World Athletics", "https://www.worldathletics.org/competitions/olympic-games/the-xxxiii-olympic-games-7153115"),
  feature("concert", "entertainment", "How Beyoncé’s Cowboy Carter made its mark at the Grammys",
    "Beyoncé took home both Album of the Year and Best Country Album for Cowboy Carter in 2025. The Recording Academy lists the record’s wins and nominations.",
    "Recording Academy", "https://www.grammy.com/albums/cowboy-carter/"),
  feature("chip", "technology", "Inside the M4 chip powering Apple’s redesigned iPad Pro",
    "The M4 brought a new display engine and graphics hardware to the iPad Pro. Apple explains how the chip fits into the tablet’s thinner design.",
    "Apple Newsroom", "https://www.apple.com/newsroom/2024/05/apple-introduces-m4-chip/"),
  feature("car", "business", "Electric cars move closer to a third of global sales",
    "The International Energy Agency estimates that 28% of cars sold worldwide in 2026 will be electric. The report compares growth across major markets.",
    "IEA", "https://www.iea.org/reports/global-ev-outlook-2026/executive-summary"),
  feature("run", "health", "How everyday movement counts toward physical activity",
    "The World Health Organization’s guide breaks down how the intensity and duration of physical activity fit into daily routines at different ages.",
    "WHO", "https://www.who.int/europe/publications/i/item/9789240014886"),
  feature("film", "entertainment", "Anora takes best picture at the 97th Academy Awards",
    "Anora won the top prize at the 2025 Oscars. The Academy’s archive brings together the winners, the nominees and highlights from the ceremony.",
    "The Academy", "https://www.oscars.org/oscars/ceremonies/2025", "/movie-cinema-entertainment.jpg"),
  feature("space", "science", "Artemis I and the long route back to the Moon",
    "The uncrewed Orion spacecraft flew beyond the Moon before heading back to Earth. NASA retraces the first integrated test of its deep space exploration systems.",
    "NASA", "https://www.nasa.gov/mission/artemis-I/"),
  feature("protein", "technology", "How AI is helping scientists map the shapes of proteins",
    "A protein’s shape helps determine its role in the body. DeepMind explains how AlphaFold predicts those structures and how its newer models study interactions between molecules.",
    "Google DeepMind", "https://deepmind.google/science/alphafold/", "/ai-technology-breakthrough.jpg"),
  feature("sleep", "health", "What happens in a single cycle of sleep?",
    "Most people move between REM and non-REM sleep several times each night. The National Heart, Lung, and Blood Institute explains how those phases differ.",
    "NIH", "https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep", "/health-sleep-wellness.jpg"),
]
