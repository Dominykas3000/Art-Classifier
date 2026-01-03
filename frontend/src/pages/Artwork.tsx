import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import Placeholder from "../assets/img/placeholder.png";

type Pred = { genre: string; prob: number };

type ArtPiece = {
  id: number;
  filename: string;
  title?: string;
  artist: string;
  description: string;
  selected_genres: string[];
  predicted_genres?: Pred[];
  low_confidence?: boolean;
  width: number;
  height: number;
  image: string | null;
  genre_count: number;
  phash?: string;
};

const prettyGenre = (key: string) =>
  key.replaceAll("_", " ").replace(/\b\w/g, (m) => m.toUpperCase());

const Artwork = () => {
  const { id } = useParams();
  const [artPiece, setArtPiece] = useState<ArtPiece | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArtPiece = async () => {
      try {
        if (!id) {
          setError("Missing artwork id.");
          setLoading(false);
          return;
        }
        setLoading(true);
        const response = await api.get(`api/artpieces/${id}/`);
        setArtPiece(response.data);
        setError(null);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Error fetching art piece.",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchArtPiece();
  }, [id]);

  const title = useMemo(() => {
    if (!artPiece) return "";
    return artPiece.title || artPiece.filename || "Untitled artwork";
  }, [artPiece]);

  const predicted = artPiece?.predicted_genres ?? [];

  return (
    <section className="bordered-container">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="w-fit">Artwork</h2>
          <a className="btn-primary" href="/art">
            Back to list
          </a>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : artPiece ? (
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="w-full flex justify-center">
              <img
                className="bg-base-grey w-full rounded-lg shadow-xl max-h-[520px] w-fit object-contain"
                src={artPiece.image || Placeholder}
                alt={title || "Artwork"}
              />
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <h2>{title}</h2>
                <p className="text-sm text-base-black/70">
                  {artPiece.artist || "Unknown artist"}
                </p>
                <p className="text-sm text-base-black/70">ID: {artPiece.id}</p>
              </div>

              <div className="rounded-lg border border-base-black/20 p-3">
                <p className="text-sm font-semibold mb-1">Description</p>
                <p className="text-sm text-base-black/80">
                  {artPiece.description || "No description available."}
                </p>
              </div>

              <div className="rounded-lg border border-base-black/20 p-3">
                <p className="text-sm font-semibold mb-1">Selected styles</p>
                <p className="text-sm">
                  {artPiece.selected_genres?.length
                    ? artPiece.selected_genres.map(prettyGenre).join(", ")
                    : "No selections."}
                </p>
                <p className="text-xs text-base-black/60 mt-1">
                  Count: {artPiece.genre_count}
                </p>
              </div>

              <div className="rounded-lg border border-base-black/20 p-3">
                <p className="text-sm font-semibold mb-2">Predicted styles</p>
                {predicted.length ? (
                  <div className="grid gap-2">
                    {predicted.map((pred) => (
                      <div
                        key={`${pred.genre}-${pred.prob}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <span>{prettyGenre(pred.genre)}</span>
                        <span className="text-base-black/70">
                          {(pred.prob * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                    {artPiece.low_confidence ? (
                      <p className="mt-2 text-xs text-red-600">
                        Model was not confident about this prediction.
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm">No predictions available.</p>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default Artwork;
