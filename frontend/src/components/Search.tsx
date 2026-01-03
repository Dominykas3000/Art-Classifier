import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Search = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${query}`);
    }
  };

  return (
    <form
      className="flex flex-row items-center gap-3 rounded-lg border border-base-black/20 bg-white p-2 shadow-sm"
      onSubmit={handleSubmit}
    >
      <input
        placeholder="Search.."
        className="w-full border-0 bg-transparent font-semibold text-base-black"
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <button disabled={!query} className="btn-primary" type="submit">
        Search
      </button>
    </form>
  );
};

export default Search;
