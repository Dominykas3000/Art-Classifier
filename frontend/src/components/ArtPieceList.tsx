import type { ArtPieceListProps } from "../constants/ArtPieceConstant";
import Placeholder from "../assets/img/placeholder.png";

interface ListProps {
  artPieces: ArtPieceListProps[];
}

const ArtPieceList = (props: ListProps) => {
  const { artPieces } = props;

  const prettyGenre = (key?: string) =>
    key ? key.replaceAll("_", " ").replace(/\b\w/g, (m) => m.toUpperCase()) : "";

  return (
    <section className="bordered-container">
      <div className="grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {artPieces.length ? (
          artPieces.map((artPiece) => (
            <article
              className="flex flex-col overflow-hidden rounded-lg border border-base-black/20 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
              key={artPiece.id}
            >
              <div className="w-full bg-base-grey">
                <img
                  className="h-64 w-full object-cover"
                  src={artPiece.image || Placeholder}
                  alt={artPiece.filename || "Artwork"}
                />
              </div>

              <div className="flex h-full flex-col gap-3 p-4">
                <div>
                  <h5 className="text-lg font-bold">
                    {artPiece.title || artPiece.filename || "Untitled artwork"}
                  </h5>
                  <p className="text-sm text-base-black/70">
                    {artPiece.artist || "Unknown artist"}
                  </p>
                  <p className="text-sm text-base-black/70">
                    {prettyGenre(artPiece.selected_genres[0]) || "Unclassified"}
                  </p>
                </div>

                <p className="text-sm line-clamp-3">
                  {artPiece.description || "No description available."}
                </p>

                <div className="mt-auto flex items-center justify-between text-xs text-base-black/60">
                  <span>{artPiece.genre_count} styles</span>
                </div>

                <div className="flex justify-end">
                  <a href={`/art/${artPiece.id}/`} className="btn-primary">
                    View details
                  </a>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-base-black/20 p-4 text-sm text-base-black/70">
            No artwork found.
          </div>
        )}
      </div>
    </section>
  );
};

export default ArtPieceList;
