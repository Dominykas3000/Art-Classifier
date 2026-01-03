import Placeholder from "../assets/img/placeholder.png";
import Search from "../components/Search";

const GENRES = [
  "abstract_expressionism",
  "art_nouveau_modern",
  "baroque",
  "color_field_painting",
  "cubism",
  "early_renaissance",
  "expressionism",
  "fauvism",
  "high_renaissance",
  "impressionism",
  "mannerism_late_renaissance",
  "minimalism",
  "naive_art_primitivism",
  "northern_renaissance",
  "pop_art",
  "post_impressionism",
  "realism",
  "rococo",
  "romanticism",
  "symbolism",
  "ukiyo_e",
];

const prettyGenre = (key: string) =>
  key.replaceAll("_", " ").replace(/\b\w/g, (m) => m.toUpperCase());

const Home = () => {
  return (
    <>
      <section className="bordered-container !border-0">
        <div className="relative overflow-hidden rounded-2xl border border-base-black/10 bg-gradient-to-br from-base-creame via-white to-accent-olive/20 p-6 md:p-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent-rust/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-accent-slate/20 blur-3xl" />
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center">
            <div className="flex flex-col gap-4">
              <p className="text-xs uppercase tracking-[0.3em] text-base-black/60">
                Curated styles, smarter discovery
              </p>
              <h2 className="text-3xl md:text-4xl font-bold">
                Welcome to the art classifier
              </h2>
              <p className="text-base text-base-black/70 max-w-xl">
                Discover 21 iconic movements, compare top predictions, and save
                work with confidence. Start with a search or browse by style.
              </p>

              <div className="flex flex-wrap gap-3">
                <a href="/art" className="btn-primary">
                  Browse collection
                </a>
                <a
                  href="/art/new"
                  className="rounded-lg border border-base-black/20 px-4 py-2 text-sm font-semibold text-base-black hover:border-light-black transition-colors duration-200"
                >
                  Upload new
                </a>
              </div>

              <div className="max-w-[420px]">
                <Search />
              </div>
            </div>

            <div className="w-full flex justify-center">
              <img
                className="bg-base-grey w-full max-w-[420px] rounded-xl object-cover shadow-2xl"
                src={Placeholder}
                alt="featured artwork"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bordered-container">
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-semibold">Browse by style</h3>
            <p className="text-sm text-base-black/60">
              21 classes ready for filtering
            </p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {GENRES.map((genre) => (
              <a
                key={genre}
                href={`/art?genre=${genre}`}
                className="group flex items-center justify-between rounded-lg border border-base-black/20 bg-white px-3 py-2 text-sm font-semibold text-base-black transition-all duration-200 hover:border-light-black hover:shadow-sm"
              >
                <span>{prettyGenre(genre)}</span>
                <span className="text-xs text-base-black/50 group-hover:text-base-black/70">
                  View
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
