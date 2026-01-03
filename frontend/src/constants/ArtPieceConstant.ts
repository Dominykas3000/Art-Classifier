export interface ArtPieceListProps {
  id: number;
  filename: string;
  title?: string;
  artist: string;
  selected_genres: string[];
  phash: string;
  description: string;
  width: number;
  image: string | null;
  height: number;
  genre_count: number;
  subset: string;
}

export const ACCESS_TOKEN = "access";
export const REFRESH_TOKEN = "refresh";
