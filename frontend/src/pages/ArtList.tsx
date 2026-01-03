import axios from "axios";
import { useEffect, useState } from "react";
import ArtPieceList from "../components/ArtPieceList";
import type { ArtPieceListProps } from "../constants/ArtPieceConstant";
import { GrLinkNext } from "react-icons/gr";
import { GrLinkPrevious } from "react-icons/gr";
import { useSearchParams } from "react-router-dom";

const ArtList = () => {
  const [searchParams] = useSearchParams();
  const genre = searchParams.get("genre");
  const [artPieces, setArtPieces] = useState<ArtPieceListProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [previousPage, setPreviousPage] = useState<string | null>(null);

  useEffect(() => {
    const fetchArtPieces = async () => {
      try {
        const genreQuery = genre ? `&genre=${encodeURIComponent(genre)}` : "";
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}api/artpieces/?size=20${genreQuery}`,
        );
        setArtPieces(response.data.results);
        setNextPage(response.data.next);
        setPreviousPage(response.data.previous);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching art pieces:", error);
      }
    };
    fetchArtPieces();
  }, [genre]);

  const PreviousPage = async () => {
    if (!previousPage) return;
    const response = await axios.get(previousPage);
    setArtPieces(response.data.results);
    setNextPage(response.data.next);
    setPreviousPage(response.data.previous);
    setLoading(false);
  };

  const NextPage = async () => {
    if (!nextPage) return;
    const response = await axios.get(nextPage);
    setArtPieces(response.data.results);
    setNextPage(response.data.next);
    setPreviousPage(response.data.previous);
    setLoading(false);
  };

  return (
    <>
      <section className="bordered-container !border-0">
        <div>
          <h1>Art List Page</h1>
          <p className="mx-auto w-fit my-4">
            This is where the list of art pieces are to be displayed.
          </p>
          <div className="flex flex-row justify-between items-center">
            <p>Total Art Pieces: {artPieces.length}</p>
            <div className="flex flex-row gap-4">
              <button
                className="btn-primary flex flex-row gap-2 items-center"
                disabled={previousPage == null}
                onClick={PreviousPage}
              >
                <GrLinkPrevious className="inline" />
                Previous
              </button>
              <button
                className="btn-primary flex flex-row gap-2 items-center"
                disabled={nextPage == null}
                onClick={NextPage}
              >
                Next <GrLinkNext className="inline" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {loading ? <p>Loading...</p> : <ArtPieceList artPieces={artPieces} />}
    </>
  );
};

export default ArtList;
