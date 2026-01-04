import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  Search,
  HelpCircle,
  ArrowRight,
  Users,
} from "lucide-react";

function HomePage() {
  const [allDoubts, setAllDoubts] = useState([]);
  const [doubts, setDoubts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  const fetchDoubts = async () => {
    try {
      const res = await api.get("/doubts");
      setAllDoubts(res.data);
      setDoubts(res.data);
    } catch (err) {
      console.error("Error fetching doubts:", err);
    }
  };

  useEffect(() => {
    fetchDoubts();
  }, []);

  useEffect(() => {
    let filtered = allDoubts;

    if (search.trim()) {
      filtered = filtered.filter((d) =>
        d.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (filter !== "all") {
      filtered = filtered.filter(
        (d) => d.difficulty?.toLowerCase() === filter
      );
    }

    setDoubts(filtered);
  }, [search, filter, allDoubts]);

  const handleSolve = (id) => navigate(`/solve/${id}`);

  const difficultyColors = {
    easy: "bg-green-100 text-green-700",
    medium: "bg-yellow-100 text-yellow-700",
    hard: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 to-blue-300 py-16">
      <div className="max-w-7xl mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800">
            Doubt Solving Platform
          </h1>
          <p className="text-gray-600 mt-3 text-lg">
            Search doubts and help learners grow 🚀
          </p>
        </div>

        {/* Difficulty Filter Chips */}
        <div className="flex justify-center gap-4 mb-8 flex-wrap">
          {["all", "easy", "medium", "hard"].map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-5 py-2 rounded-full font-medium text-sm transition ${
                filter === level
                  ? "bg-purple-600 text-white shadow-md shadow-purple-300"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {level === "all" ? "All" : level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex justify-center mb-12">
          <div className="flex w-full max-w-2xl gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doubts..."
                className="w-full pl-10 pr-4 py-3 rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>
            <button className="flex items-center gap-2 bg-purple-600 text-white px-6 rounded-lg hover:bg-purple-700 transition shadow-md">
              <Search size={18} />
              Search
            </button>
          </div>
        </div>

        {/* Cards */}
        {doubts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {doubts.map((doubt) => (
              <div
                key={doubt.id}
                className="bg-white rounded-2xl shadow-lg hover:-translate-y-2 transition transform flex flex-col overflow-hidden"
              >
                {/* Image */}
                <img
                  src={
                    doubt.image_url ||
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3"
                  }
                  alt="Doubt"
                  className="h-44 w-full object-cover"
                />

                {/* Content */}
                <div className="flex-1 p-5">
                  <div className="flex justify-between items-center mb-3">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${difficultyColors[doubt.difficulty?.toLowerCase()] || "bg-gray-100 text-gray-700"}`}>
                      {doubt.difficulty?.toUpperCase() || "EASY"}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(doubt.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-800 truncate">
                    {doubt.title}
                  </h3>

                  <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                    {doubt.description}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center px-5 pb-5 mt-auto">
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{doubt.answers.length} answers</span>
                    <span className="flex items-center gap-1">
                      <Users size={14} /> {doubt.views || 0} views
                    </span>
                  </div>

                  <button
                    onClick={() => handleSolve(doubt.id)}
                    className="flex items-center gap-1 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition shadow-md"
                  >
                    Solve
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center mt-24">
            <HelpCircle size={80} className="mx-auto text-gray-400" />
            <h2 className="text-2xl font-bold mt-4">No doubts found</h2>
            <p className="text-gray-600 mt-2">
              Try a different keyword 😊
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
