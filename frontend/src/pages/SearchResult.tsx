import axios from "axios";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ArtPieceList from "../components/ArtPieceList";
import type { ArtPieceListProps } from "../constants/ArtPieceConstant";
import { GrLinkNext, GrLinkPrevious } from "react-icons/gr";
import Search from "../components/Search";

const SearchResult = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q");
  const [results, setResults] = useState<ArtPieceListProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [previousPage, setPreviousPage] = useState<string | null>(null);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!searchQuery) return;
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}api/artpieces/?search=${searchQuery}`,
        );
        setResults(response.data.results);
        setNextPage(response.data.next);
        setPreviousPage(response.data.previous);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    };
    fetchSearchResults();
  }, []);

  const PreviousPage = async () => {
    if (!previousPage) return;
    const response = await axios.get(previousPage);
    setResults(response.data.results);
    setNextPage(response.data.next);
    setPreviousPage(response.data.previous);
    setLoading(false);
  };

  const NextPage = async () => {
    if (!nextPage) return;
    const response = await axios.get(nextPage);
    setResults(response.data.results);
    setNextPage(response.data.next);
    setPreviousPage(response.data.previous);
    setLoading(false);
  };

  return (
    <>
      <section className="bordered-container !border-0">
        <div>
          <h1>Search Results for "{searchQuery}"</h1>
          <p className="mx-auto w-fit my-4">
            Matches for your current search.
          </p>
          <div className="my-4 max-w-2xl mx-auto">
            <Search />
          </div>
          <div className="flex flex-row justify-between items-center">
            <p>Total Results: {results.length}</p>
            <div className="flex flex-row gap-4">
              <button
                className="btn-primary flex flex-row gap-2 items-center"
                onClick={PreviousPage}
                disabled={!previousPage}
              >
                <GrLinkPrevious />
                Previous
              </button>
              <button
                className="btn-primary flex flex-row gap-2 items-center"
                onClick={NextPage}
                disabled={!nextPage}
              >
                Next
                <GrLinkNext />
              </button>
            </div>
          </div>
        </div>
      </section>

      {results.length === 0 && !loading ? (
        <p className="px-4">No results found.</p>
      ) : loading ? (
        <p className="px-4">Loading...</p>
      ) : (
        <ArtPieceList artPieces={results} />
      )}
    </>
  );
};

export default SearchResult;
