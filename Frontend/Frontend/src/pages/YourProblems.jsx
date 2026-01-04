import React, { useEffect, useState } from "react";
import api from "../api/axios";

const YourDoubts = () => {
  const [doubts, setDoubts] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const fetchDoubts = async () => {
    try {
      const res = await api.get("/doubts/user/me");
      setDoubts(res.data);
    } catch {
      alert("Failed to fetch doubts");
    }
  };

  useEffect(() => {
    fetchDoubts();
  }, []);

  const handlePostDoubt = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("difficulty", difficulty);
      if (image) formData.append("image", image);

      await api.post("/doubts", formData);

      setTitle("");
      setDescription("");
      setDifficulty("easy");
      setImage(null);
      setShowModal(false);
      fetchDoubts();
    } catch {
      alert("Failed to post doubt");
    } finally {
      setLoading(false);
    }
  };

  const difficultyColor = {
    easy: "bg-green-100 text-green-700",
    medium: "bg-green-500 text-white",
    hard: "bg-red-500 text-white",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-6">

      {/* Header */}
      <div className="flex justify-between items-center mb-10 max-w-6xl mx-auto">
        <h2 className="text-4xl font-extrabold text-gray-800">
          Your Doubts 💡
        </h2>

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg hover:bg-blue-700 transition"
        >
          + Create Doubt
        </button>
      </div>

      {/* Doubts Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doubts.length === 0 ? (
          <div className="col-span-full text-center bg-white rounded-2xl p-10 shadow">
            <p className="text-xl font-medium">
              You haven’t posted any doubts yet 🚀
            </p>
          </div>
        ) : (
          doubts.map((doubt) => (
            <div
              key={doubt.id}
              className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition overflow-hidden"
            >
              {/* ✅ Image shown on normal page */}
              {doubt.image_url && (
                <img
                  src={doubt.image_url}
                  alt="Doubt"
                  className="w-full h-48 object-cover cursor-pointer"
                  onClick={() => setPreviewImage(doubt.image_url)}
                />
              )}

              <div className="p-5">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xl font-semibold text-gray-800">
                    {doubt.title}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${difficultyColor[doubt.difficulty]}`}
                  >
                    {doubt.difficulty.toUpperCase()}
                  </span>
                </div>

                <p className="text-gray-700 mb-4 line-clamp-3">
                  {doubt.description}
                </p>

                <p className="text-sm text-gray-500">
                  {new Date(doubt.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Doubt Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-8 relative">

            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200"
            >
              ✕
            </button>

            <h3 className="text-3xl font-extrabold text-center mb-6">
              Create a New Doubt
            </h3>

            <form onSubmit={handlePostDoubt} className="space-y-6">

              <input
                type="text"
                placeholder="Doubt Title"
                className="w-full px-5 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <textarea
                rows={4}
                placeholder="Describe your problem..."
                className="w-full px-5 py-3 rounded-xl border resize-none focus:ring-2 focus:ring-blue-500"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              {/* Difficulty */}
              <div className="flex gap-3">
                {["easy", "medium", "hard"].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`px-5 py-2 rounded-full font-semibold capitalize
                      ${
                        difficulty === level
                          ? level === "easy"
                            ? "bg-green-100 text-green-700"
                            : level === "medium"
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                  >
                    {level}
                  </button>
                ))}
              </div>

              {/* Image Upload + 👁️ Eye icon */}
              <div className="flex items-center gap-3">
                <label className="flex-1 flex items-center justify-center h-32 border-2 border-dashed rounded-xl cursor-pointer hover:border-blue-400 transition">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setImage(e.target.files[0])}
                  />
                  <span className="text-gray-500">
                    {image ? "Image selected" : "Upload image"}
                  </span>
                </label>

                {image && (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewImage(URL.createObjectURL(image))
                    }
                    className="h-12 w-12 rounded-full bg-blue-600 text-white text-xl flex items-center justify-center hover:bg-blue-700"
                    title="Preview image"
                  >
                    👁️
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl text-white text-lg font-semibold bg-blue-600 hover:bg-blue-700"
              >
                {loading ? "Posting..." : "Post Doubt 🚀"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Image Preview Modal (used by BOTH card & eye icon) */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Preview"
            className="max-h-[80vh] rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

export default YourDoubts;
