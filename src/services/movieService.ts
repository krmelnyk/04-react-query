import axios from 'axios';
import type { Movie } from '../types/movie';

interface MovieResponse {
  results: Movie[];
  total_pages: number;
}

export async function fetchMovies(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<MovieResponse> {
  const token = import.meta.env.VITE_TMDB_TOKEN;
  if (!token) throw new Error('Missing VITE_TMDB_TOKEN');

  const { data } = await axios.get<MovieResponse>(
    'https://api.themoviedb.org/3/search/movie',
    {
      params: { query, page },
      headers: { Authorization: `Bearer ${token}` },
      signal,
    },
  );
  return data;
}
