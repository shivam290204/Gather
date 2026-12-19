import { useCallback, useRef, useState } from "react";
import api from "../api/client.js";

const PAGE_SIZE = 10;

export default function useInfinitePosts() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const requestInFlight = useRef(false);

  const loadMore = useCallback(async () => {
    if (requestInFlight.current || !hasMore) return;
    requestInFlight.current = true;
    setIsLoading(true);
    setError("");
    try {
      const { data } = await api.get("/posts", { params: { page, limit: PAGE_SIZE } });
      setPosts((current) => [...current, ...data.posts]);
      setPage(data.page + 1);
      setHasMore(data.hasMore);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load posts.");
    } finally {
      requestInFlight.current = false;
      setIsLoading(false);
    }
  }, [hasMore, page]);

  const addPost = useCallback((post) => {
    setPosts((current) => [post, ...current]);
  }, []);

  const updatePost = useCallback((postId, changes) => {
    setPosts((current) => current.map((post) => (
      post._id === postId ? { ...post, ...changes } : post
    )));
  }, []);

  return { posts, hasMore, isLoading, error, loadMore, addPost, updatePost };
}
