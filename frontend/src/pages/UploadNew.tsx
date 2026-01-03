import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import Toast from "../components/Toast";

const previewAltText = "Uploaded art preview";

const CLASSIFY_URL = "api/artpieces/classify/";
const UPLOAD_URL = "api/artpieces/upload/";

type Pred = { genre: string; prob: number };

type ClassifyResponse = {
  filename: string;
  width: number;
  height: number;
  predicted_genres: Pred[];
  allowed_genres?: string[];
  low_confidence?: boolean;
};

type SavedArtPiece = {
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
};

const prettyGenre = (key: string) =>
  key.replaceAll("_", " ").replace(/\b\w/g, (m) => m.toUpperCase());

const UploadNew = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    artist: "",
    description: "",
  });

  const [isClassifying, setIsClassifying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const [fieldErrors, setFieldErrors] = useState<{
    file?: string;
    title?: string;
    artist?: string;
    description?: string;
    classify?: string;
    selected?: string;
  }>({});

  const [classifyRes, setClassifyRes] = useState<ClassifyResponse | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [saved, setSaved] = useState<SavedArtPiece | null>(null);
  const [showAllGenres, setShowAllGenres] = useState(false);
  const isSaved = Boolean(saved);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const previewUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : ""),
    [selectedFile],
  );

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? [];
    if (file) {
      setSelectedFile(file);
      setFieldErrors((prev) => ({ ...prev, file: undefined }));
      setSaved(null);
      setClassifyRes(null);
      setSelectedGenres([]);
      setShowAllGenres(false);
    }
  };

  const handleStartNew = () => {
    setSelectedFile(null);
    setFormData({ title: "", artist: "", description: "" });
    setFieldErrors({});
    setClassifyRes(null);
    setSelectedGenres([]);
    setShowAllGenres(false);
    setSaved(null);
    setToast(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const toggleSelected = (genre: string) => {
    setSelectedGenres((prev) => {
      if (prev.includes(genre)) return prev.filter((g) => g !== genre);
      return [...prev, genre];
    });
  };

  const handleClassify = async () => {
    setToast(null);
    setSaved(null);
    setClassifyRes(null);
    setSelectedGenres([]);
    setShowAllGenres(false);

    if (!selectedFile) {
      setFieldErrors((prev) => ({ ...prev, file: "Please select an image." }));
      setToast({ type: "error", message: "Please select an image." });
      return;
    }

    try {
      setIsClassifying(true);

      const fd = new FormData();
      fd.append("image", selectedFile);

      const res = await api.post(CLASSIFY_URL, fd);
      const data: ClassifyResponse = res.data;
      setClassifyRes(data);
    } catch (e) {
      setToast({
        type: "error",
        message: e instanceof Error ? e.message : "Classification failed.",
      });
    } finally {
      setIsClassifying(false);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setToast(null);
    setSaved(null);

    const errors: typeof fieldErrors = {};
    if (!selectedFile) errors.file = "Please select an image.";
    if (!formData.title.trim()) errors.title = "Artwork name is required.";
    if (!formData.artist.trim()) errors.artist = "Artist name is required.";
    if (!formData.description.trim())
      errors.description = "Description is required.";
    if (!classifyRes) errors.classify = "Run classification first.";
    if (!classifyRes?.predicted_genres?.length)
      errors.classify = "Classification results are required.";
    const minSelections = 1;
    if (selectedGenres.length < minSelections)
      errors.selected = "Please select 1 style.";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setToast({
        type: "error",
        message: "Please fix the highlighted fields.",
      });
      return;
    }

    const file = selectedFile;
    if (!file) {
      setFieldErrors((prev) => ({ ...prev, file: "Please select an image." }));
      setToast({ type: "error", message: "Please select an image." });
      return;
    }

    try {
      setIsSaving(true);

      const token = localStorage.getItem(ACCESS_TOKEN);
      const refresh = localStorage.getItem(REFRESH_TOKEN);
      if (!token && !refresh) {
        setToast({
          type: "error",
          message: "Please log in to save new artwork.",
        });
        return;
      }

      const fd = new FormData();
      fd.append("image", file);
      fd.append("filename", file.name);

      if (formData.title.trim()) fd.append("title", formData.title.trim());
      if (formData.artist.trim()) fd.append("artist", formData.artist.trim());
      if (formData.description.trim())
        fd.append("description", formData.description.trim());

      fd.append("selected_genres", JSON.stringify(selectedGenres));
      if (classifyRes?.predicted_genres?.length) {
        fd.append(
          "predicted_genres",
          JSON.stringify(classifyRes.predicted_genres),
        );
      }

      const res = await api.post(UPLOAD_URL, fd);
      const data: SavedArtPiece = res.data;
      setSaved(data);
      setToast({ type: "success", message: "Artwork saved successfully." });
    } catch (e) {
      setToast({
        type: "error",
        message: e instanceof Error ? e.message : "Save failed.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const top5 = classifyRes?.predicted_genres ?? [];
  const top5ProbMap = useMemo(
    () => new Map(top5.map((item) => [item.genre, item.prob])),
    [top5],
  );
  const selectableGenres = useMemo(() => {
    if (showAllGenres && classifyRes?.allowed_genres?.length) {
      return classifyRes.allowed_genres;
    }
    return top5.map((item) => item.genre);
  }, [classifyRes?.allowed_genres, showAllGenres, top5]);

  return (
    <section className="bordered-container">
      {toast ? (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      ) : null}
      <div className="flex flex-col gap-6">
        <h2 className="w-fit">Upload new art</h2>

        <form
          className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
          onSubmit={handleSave}
        >
          <div className="flex flex-col gap-4">
            <div className="w-full flex justify-center">
              {previewUrl ? (
                <img
                  className="bg-base-grey w-full rounded-lg shadow-xl max-h-96 w-fit object-contain"
                  src={previewUrl}
                  alt={previewAltText}
                />
              ) : (
                <div className="bg-base-grey w-full max-w-md h-64 rounded-lg flex items-center justify-center text-base-black/50">
                  <p>No image selected</p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {fieldErrors.file ? (
                <p className="text-xs text-red-600">{fieldErrors.file}</p>
              ) : null}

              {selectedFile ? (
                <p className="text-xs text-base-black/60">
                  Selected: {selectedFile.name}
                </p>
              ) : null}

              <div className="flex flex-row gap-2">
                <label
                  className={`btn-primary w-fit ${isSaved ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                  aria-disabled={isSaved}
                >
                  Upload image
                  <input
                    className="hidden"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={isSaved}
                    ref={fileInputRef}
                  />
                </label>

                <button
                  type="button"
                  className="btn-primary w-fit disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={!selectedFile || isClassifying || isSaving || isSaved}
                  onClick={handleClassify}
                >
                  {isClassifying ? "Classifying…" : "Classify (Top-5)"}
                </button>
              </div>
            </div>

            {fieldErrors.classify ? (
              <p className="text-sm text-red-600">{fieldErrors.classify}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Artwork name
              <input
                name="title"
                type="text"
                placeholder="Artwork name"
                value={formData.title}
                onChange={handleChange}
                disabled={isSaved}
              />
              {fieldErrors.title ? (
                <p className="text-xs text-red-600">{fieldErrors.title}</p>
              ) : null}
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold">
              Artist name
              <input
                name="artist"
                type="text"
                placeholder="Artist name"
                value={formData.artist}
                onChange={handleChange}
                disabled={isSaved}
              />
              {fieldErrors.artist ? (
                <p className="text-xs text-red-600">{fieldErrors.artist}</p>
              ) : null}
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold">
              Description
              <textarea
                name="description"
                className="min-h-[120px] p-2 border border-base-black text-base-black rounded-lg outline-none focus:border-light-black transition-colors duration-200 focus:outline-none"
                placeholder="Short description"
                value={formData.description}
                onChange={handleChange}
                disabled={isSaved}
              />
              {fieldErrors.description ? (
                <p className="text-xs text-red-600">
                  {fieldErrors.description}
                </p>
              ) : null}
            </label>

            <button
              className="btn-primary w-fit disabled:opacity-60 disabled:cursor-not-allowed"
              type="submit"
              disabled={
                isSaving ||
                isClassifying ||
                !selectedFile ||
                !classifyRes ||
                !classifyRes?.predicted_genres?.length ||
                selectedGenres.length < 1 ||
                !formData.title.trim() ||
                !formData.artist.trim() ||
                !formData.description.trim() ||
                isSaved
              }
              title={
                !classifyRes || !classifyRes?.predicted_genres?.length
                  ? "Classify first"
                  : selectedGenres.length < 1
                  ? "Select at least 1 style"
                  : !formData.title.trim() ||
                    !formData.artist.trim() ||
                    !formData.description.trim()
                  ? "Artwork name, artist name, and description are required"
                  : ""
              }
            >
              {isSaving ? "Saving…" : "Save"}
            </button>
            {saved ? (
              <div className="rounded-lg border border-base-black/20 p-3">
                <p className="text-sm font-semibold mb-1">Saved</p>
                <p className="text-xs text-base-black/60">ID: {saved.id}</p>
                <p className="text-xs text-base-black/60">
                  Artwork: {saved.title || "Untitled artwork"}
                </p>
                <p className="text-xs text-base-black/60">
                  Artist: {saved.artist || "Unknown artist"}
                </p>

                <p className="text-xs mt-1">
                  <span className="font-semibold">Selected genres:</span>{" "}
                  {saved.selected_genres?.length
                    ? saved.selected_genres.map(prettyGenre).join(", ")
                    : "—"}
                </p>

                <div className="flex justify-end gap-2 mt-3">
                  <button
                    type="button"
                    className="justify-between rounded-lg border border-base-black/20 bg-white px-3 py-2 text-sm font-semibold text-base-black transition-all duration-200 hover:border-light-black hover:shadow-sm"
                    onClick={handleStartNew}
                  >
                    Upload another
                  </button>
                  <a href={`/art/${saved.id}/`} className="btn-primary">
                    View 
                  </a>
                </div>
              </div>
            ) : null}
            {classifyRes ? (
              <div className="rounded-lg border border-base-black/20 p-3">
                <p className="text-sm font-semibold mb-2">
                  Model suggestions (Top-5)
                </p>

                <label className="mb-2 flex items-center gap-2 text-xs text-base-black/70">
                  <input
                    type="checkbox"
                    checked={showAllGenres}
                    onChange={(event) => setShowAllGenres(event.target.checked)}
                    disabled={!classifyRes?.allowed_genres?.length || isSaved}
                  />
                  Show all styles
                </label>

                {classifyRes.low_confidence ? (
                  <p className="mb-2 text-xs text-red-600">
                    Model is not confident about this prediction.
                  </p>
                ) : null}

                <ul className="text-sm flex flex-col gap-2">
                  {selectableGenres.map((genre) => (
                    <li
                      key={genre}
                      className="flex items-center justify-between gap-3"
                    >
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedGenres.includes(genre)}
                          onChange={() => toggleSelected(genre)}
                          disabled={isSaved}
                        />
                        <span>{prettyGenre(genre)}</span>
                      </label>

                      {top5ProbMap.has(genre) ? (
                        <span className="text-xs text-base-black/60">
                          {((top5ProbMap.get(genre) ?? 0) * 100).toFixed(1)}%
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>

                <p className="mt-2 text-xs text-base-black/60">
                  Pick at least 1 style.
                </p>
                {fieldErrors.selected ? (
                  <p className="mt-2 text-xs text-red-600">
                    {fieldErrors.selected}
                  </p>
                ) : null}

                {selectedGenres.length ? (
                  <p className="mt-2 text-xs">
                    <span className="font-semibold">Selected:</span>{" "}
                    {selectedGenres.map(prettyGenre).join(", ")}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
};

export default UploadNew;
